import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ChallengeAttemptInput,
  computeDecisionQuality,
  getLearningStatus,
  getRecommendedModuleIds,
  getRetentionQueue,
  loadProgress,
  migrateProgress,
  recordChallengeAttempt,
  recordKnowledgeCheck,
  recordLessonCompleted,
  recordLessonOpened,
  recordReview,
  recordUnderstanding,
  saveProgress,
} from './storage';
import { StructuredFeedback } from '../types/domain';

const feedback: StructuredFeedback = {
  yourDecision: 'A conditional answer',
  outcome: 'viable',
  identifiedCorrectly: ['Identified the map condition.'],
  overlooked: ['The enemy response is still uncertain.'],
  whyItMatters: 'Reasoning is assessed in context.',
  alternativeDecisions: ['Another valid answer can be evaluated with the same rubric.'],
  generalLesson: 'Keep the condition explicit.',
};

function baseProgress() {
  return migrateProgress({});
}

function attemptInput(overrides: Partial<ChallengeAttemptInput> = {}): ChallengeAttemptInput {
  return {
    challengeId: 'ch-pick-1',
    challengeType: 'pick-best',
    difficulty: 'beginner',
    topics: ['map-interpretation', 'draft-order'],
    outcome: 'viable',
    correctness: 'viable',
    selectedAnswer: 'opt-piper',
    selectedAnswerLabel: 'Piper',
    explanation: feedback,
    explanationShown: feedback.generalLesson,
    attemptKey: 'attempt-one',
    stage: 1,
    summary: 'ch-pick-1: Piper',
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('progress migration and challenge persistence', () => {
  it('preserves legacy progress while marking unavailable evidence as unknown', () => {
    const savedDraft = {
      id: 'draft-old', name: 'Old draft', createdAt: '2026-01-01T00:00:00.000Z',
      modeId: 'bounty', mapId: 'shooting-star', formatId: 'ranked-snake',
      bansBlue: [], bansRed: [], bluePicks: ['piper'], redPicks: ['bull'],
    };
    const migrated = migrateProgress({
      version: 1,
      preferredDifficulty: 'intermediate',
      completedModuleIds: ['mod-1'],
      moduleQuizScores: { 'mod-1': { 'm1-q1': 'strong' } },
      attempts: [{
        id: 'old-attempt', challengeId: 'ch-pick-1', challengeType: 'pick-best',
        difficulty: 'beginner', topics: ['map-interpretation'], outcome: 'viable',
        timestamp: '2026-01-02T00:00:00.000Z', summary: 'Legacy answer',
      }],
      savedDrafts: [savedDraft],
    });

    expect(migrated.version).toBe(2);
    expect(migrated.preferredDifficulty).toBe('intermediate');
    expect(migrated.completedModuleIds).toEqual(['mod-1']);
    expect(migrated.savedDrafts).toEqual([savedDraft]);
    expect(migrated.attempts).toHaveLength(1);
    expect(migrated.attempts[0]).toMatchObject({
      selectedAnswer: null, selectedAnswerLabel: null, explanation: null,
      explanationShown: null, legacy: true, correctness: 'viable',
    });
    expect(migrated.knowledgeChecks).toHaveLength(1);
    expect(migrated.knowledgeChecks[0]).toMatchObject({ selectedAnswer: null, explanation: null, legacy: true, topics: ['composition-balance'] });
    expect(migrated.lessonProgress['mod-1'].legacyCompleted).toBe(true);
  });

  it('deduplicates repeated submit events but allows an intentional retry', () => {
    const initial = baseProgress();
    const first = recordChallengeAttempt(initial, attemptInput());
    expect(first.attempts).toHaveLength(1);
    expect(first.attempts[0]).toMatchObject({
      selectedAnswer: 'opt-piper', selectedAnswerLabel: 'Piper',
      explanation: feedback, explanationShown: feedback.generalLesson,
      attemptKey: 'attempt-one', correctness: 'viable',
    });
    expect(first.attempts[0].timestamp).toBeTypeOf('string');

    const duplicate = recordChallengeAttempt(first, attemptInput());
    expect(duplicate).toBe(first);
    expect(duplicate.attempts).toHaveLength(1);

    const retry = recordChallengeAttempt(first, attemptInput({ attemptKey: 'attempt-retry', outcome: 'strong', correctness: 'correct' }));
    expect(retry.attempts).toHaveLength(2);
    expect(retry.attempts.map((attempt) => attempt.attemptKey)).toEqual(['attempt-retry', 'attempt-one']);
  });

  it('keeps knowledge checks separate from understanding and mastery', () => {
    const t0 = '2026-01-01T00:00:00.000Z';
    const t1 = '2026-01-01T00:10:00.000Z';
    const t2 = '2026-01-01T00:20:00.000Z';
    const t3 = '2026-01-01T00:30:00.000Z';
    let progress = recordLessonOpened(baseProgress(), 'mod-1', t0);
    expect(getLearningStatus(progress, 'mod-1')).toMatchObject({ opened: true, completed: false, knowledgeCheckCompleted: false, understandingDemonstrated: false, mastered: false });
    progress = recordLessonCompleted(progress, 'mod-1', t1);
    progress = recordKnowledgeCheck(progress, {
      moduleId: 'mod-1', questionId: 'm1-q1', topics: ['map-interpretation'],
      selectedAnswer: 'a', selectedAnswerLabel: 'Read the map', outcome: 'strong',
      explanation: feedback, explanationShown: feedback.generalLesson,
      attemptKey: 'quiz-one', timestamp: t2,
    });
    expect(getLearningStatus(progress, 'mod-1')).toMatchObject({ completed: true, knowledgeCheckCompleted: true, understandingDemonstrated: false, mastered: false });
    progress = recordUnderstanding(progress, { moduleId: 'mod-1', topicId: 'map-interpretation', score: 90, timestamp: t3 });
    expect(getLearningStatus(progress, 'mod-1')).toMatchObject({ understandingDemonstrated: true, mastered: false });
    expect(progress.lessonProgress['mod-1'].reviewDueAt).toBe('2026-01-02T00:30:00.000Z');

    progress = recordReview(progress, { moduleId: 'mod-1', topicId: 'map-interpretation', score: 90, outcome: 'strong', attemptedAt: '2026-01-01T01:30:00.000Z' });
    expect(getLearningStatus(progress, 'mod-1').mastered).toBe(false);
    progress = recordReview(progress, { moduleId: 'mod-1', topicId: 'map-interpretation', score: 90, outcome: 'strong', attemptedAt: '2026-01-02T01:30:00.000Z' });
    expect(getLearningStatus(progress, 'mod-1').mastered).toBe(true);
    expect(progress.reviewHistory).toHaveLength(2);
    expect(progress.history.some((event) => event.type === 'mastery-earned')).toBe(true);
  });

  it('counts each decision once in the overall quality metric', () => {
    let progress = recordChallengeAttempt(baseProgress(), attemptInput({ outcome: 'strong', correctness: 'correct' }));
    progress = recordKnowledgeCheck(progress, {
      moduleId: 'mod-1', questionId: 'm1-q1', topics: ['map-interpretation'],
      selectedAnswer: 'a', selectedAnswerLabel: 'Map first', outcome: 'viable',
      explanation: feedback, explanationShown: feedback.generalLesson,
      attemptKey: 'quiz-quality', timestamp: '2026-01-01T00:00:00.000Z',
    });
    expect(computeDecisionQuality(progress)).toMatchObject({ attempts: 2, strongCount: 1, viableCount: 1, weightedAccuracy: 90 });
  });

  it('schedules retention only after a successful understanding demonstration', () => {
    let progress = recordUnderstanding(baseProgress(), { moduleId: 'mod-1', topicId: 'map-interpretation', score: 60 });
    expect(getRetentionQueue(progress, new Date('2026-01-03T00:00:00.000Z'))).toHaveLength(0);
    progress = recordUnderstanding(progress, { moduleId: 'mod-1', topicId: 'map-interpretation', score: 90, timestamp: '2026-01-01T00:00:00.000Z' });
    expect(getRetentionQueue(progress, new Date('2026-01-01T23:00:00.000Z'))).toHaveLength(0);
    expect(getRetentionQueue(progress, new Date('2026-01-02T01:00:00.000Z'))).toHaveLength(1);
  });

  it('does not recommend skipping difficulty bands before earlier modules', () => {
    const completed = ['mod-1', 'mod-2', 'mod-3', 'mod-4', 'mod-5', 'mod-6'];
    const beginner = migrateProgress({ completedModuleIds: completed, preferredDifficulty: 'beginner' });
    expect(getRecommendedModuleIds(beginner)).toEqual([]);
    const intermediate = migrateProgress({ completedModuleIds: completed, preferredDifficulty: 'intermediate' });
    expect(getRecommendedModuleIds(intermediate).some((recommendation) => recommendation.moduleId === 'mod-7')).toBe(true);
  });

  it('recovers a damaged v2 value from the old localStorage key without deleting its backup', () => {
    const values = new Map<string, string>();
    const localStorage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, value); },
      removeItem: (key: string) => { values.delete(key); },
      clear: () => values.clear(),
      key: (index: number) => [...values.keys()][index] ?? null,
      get length() { return values.size; },
    } as Storage;
    vi.stubGlobal('window', { localStorage });
    const legacy = JSON.stringify({ version: 1, completedModuleIds: ['mod-2'], attempts: [], savedDrafts: [] });
    values.set('bs_drafting_academy_progress_v1', legacy);
    values.set('bs_drafting_academy_progress_v2', '{damaged');

    const loaded = loadProgress();
    expect(loaded.completedModuleIds).toEqual(['mod-2']);
    expect(values.get('bs_drafting_academy_progress_v1')).toBe(legacy);
    expect(values.has('bs_drafting_academy_progress_v2')).toBe(true);
    saveProgress(loaded);
    expect(loadProgress().completedModuleIds).toEqual(['mod-2']);
  });
});
