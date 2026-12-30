import { TOPIC_LABELS } from '../data/taxonomy';
import { LEARNING_MODULES } from '../data/modules';
import {
  ChallengeAttempt,
  DifficultyLevel,
  KnowledgeCheckRecord,
  LessonProgress,
  Milestone,
  PlayerProgress,
  ProgressHistoryEntry,
  ReviewHistoryEntry,
  SavedDraft,
  StructuredFeedback,
  TopicId,
} from '../types/domain';

const STORAGE_KEY = 'bs_drafting_academy_progress_v2';
const LEGACY_STORAGE_KEY = 'bs_drafting_academy_progress_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export const DEFAULT_PROGRESS: PlayerProgress = {
  version: 2,
  preferredDifficulty: 'beginner',
  completedModuleIds: [],
  moduleQuizScores: {},
  lessonProgress: {},
  knowledgeChecks: [],
  attempts: [],
  savedDrafts: [],
  reviewHistory: [],
  milestones: [],
  history: [],
  lastVisitedView: 'home',
};

function freshProgress(): PlayerProgress {
  return {
    ...DEFAULT_PROGRESS,
    completedModuleIds: [],
    moduleQuizScores: {},
    lessonProgress: {},
    knowledgeChecks: [],
    attempts: [],
    savedDrafts: [],
    reviewHistory: [],
    milestones: [],
    history: [],
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function outcome(value: unknown): 'strong' | 'viable' | 'weak' {
  return value === 'strong' || value === 'viable' ? value : 'weak';
}

function correctness(value: unknown, result: 'strong' | 'viable' | 'weak') {
  if (value === 'correct' || value === 'viable' || value === 'incorrect') return value;
  return result === 'strong' ? 'correct' : result === 'viable' ? 'viable' : 'incorrect';
}

function nullableString(value: unknown): string | null {
  return typeof value === 'string' && value.length ? value : null;
}

function topicsForQuestion(moduleId: string, questionId: string): TopicId[] {
  const module = LEARNING_MODULES.find((item) => item.id === moduleId);
  const question = module?.knowledgeChecks.find((item) => item.id === questionId);
  return question ? [question.topic] : [];
}

function emptyLesson(): LessonProgress {
  return {
    openedAt: null,
    lastOpenedAt: null,
    completedAt: null,
    knowledgeCheckCompletedAt: null,
    understandingDemonstratedAt: null,
    masteredAt: null,
    lastReviewedAt: null,
    reviewDueAt: null,
  };
}

function normalizeLesson(value: unknown): LessonProgress {
  const lesson = isObject(value) ? value : {};
  return {
    ...emptyLesson(),
    openedAt: nullableString(lesson.openedAt),
    lastOpenedAt: nullableString(lesson.lastOpenedAt),
    completedAt: nullableString(lesson.completedAt),
    knowledgeCheckCompletedAt: nullableString(lesson.knowledgeCheckCompletedAt),
    understandingDemonstratedAt: nullableString(lesson.understandingDemonstratedAt),
    masteredAt: nullableString(lesson.masteredAt),
    lastReviewedAt: nullableString(lesson.lastReviewedAt),
    reviewDueAt: nullableString(lesson.reviewDueAt),
    ...(lesson.legacyCompleted === true ? { legacyCompleted: true } : {}),
  };
}

function normalizeAttempt(value: unknown, index: number): ChallengeAttempt | null {
  if (!isObject(value) || typeof value.challengeId !== 'string' || typeof value.outcome !== 'string') return null;
  const result = outcome(value.outcome);
  const id = nullableString(value.id) ?? `att-legacy-${index}`;
  return {
    id,
    challengeId: value.challengeId,
    challengeType: (value.challengeType ?? 'pick-best') as ChallengeAttempt['challengeType'],
    difficulty: (value.difficulty ?? 'beginner') as DifficultyLevel,
    topics: stringArray(value.topics) as TopicId[],
    outcome: result,
    correctness: correctness(value.correctness, result),
    selectedAnswer: nullableString(value.selectedAnswer),
    selectedAnswerLabel: nullableString(value.selectedAnswerLabel),
    explanation: isObject(value.explanation) ? (value.explanation as unknown as StructuredFeedback) : null,
    explanationShown: nullableString(value.explanationShown),
    attemptKey: nullableString(value.attemptKey) ?? `legacy-attempt-${id}`,
    stage: value.stage === 2 ? 2 : 1,
    mistakeTag: nullableString(value.mistakeTag) ?? undefined,
    timestamp: nullableString(value.timestamp),
    summary: nullableString(value.summary) ?? `${value.challengeId}: legacy attempt`,
    ...(value.legacy === true || !value.attemptKey ? { legacy: true } : {}),
  };
}

function normalizeKnowledgeCheck(value: unknown, index: number): KnowledgeCheckRecord | null {
  if (!isObject(value) || typeof value.moduleId !== 'string' || typeof value.questionId !== 'string') return null;
  const id = nullableString(value.id) ?? `quiz-legacy-${index}`;
  return {
    id,
    moduleId: value.moduleId,
    questionId: value.questionId,
    topics: stringArray(value.topics) as TopicId[],
    selectedAnswer: nullableString(value.selectedAnswer),
    selectedAnswerLabel: nullableString(value.selectedAnswerLabel),
    outcome: outcome(value.outcome),
    explanation: isObject(value.explanation) ? (value.explanation as unknown as StructuredFeedback) : null,
    explanationShown: nullableString(value.explanationShown),
    attemptKey: nullableString(value.attemptKey) ?? `legacy-quiz-${id}`,
    timestamp: nullableString(value.timestamp),
    ...(value.legacy === true || !value.attemptKey ? { legacy: true } : {}),
  };
}

function uniqueByKey<T extends { attemptKey: string }>(records: T[]): T[] {
  const seen = new Set<string>();
  return records.filter((record) => {
    if (seen.has(record.attemptKey)) return false;
    seen.add(record.attemptKey);
    return true;
  });
}

/** Migrate old local data without inventing missing answers or timestamps. */
export function migrateProgress(input: unknown): PlayerProgress {
  const parsed = isObject(input) ? input : {};
  const completedModuleIds = stringArray(parsed.completedModuleIds);
  const lessonProgress: Record<string, LessonProgress> = {};
  if (isObject(parsed.lessonProgress)) {
    for (const [moduleId, value] of Object.entries(parsed.lessonProgress)) {
      lessonProgress[moduleId] = normalizeLesson(value);
    }
  }
  for (const moduleId of completedModuleIds) {
    lessonProgress[moduleId] = {
      ...emptyLesson(),
      ...(lessonProgress[moduleId] ?? {}),
      legacyCompleted: lessonProgress[moduleId]?.completedAt ? undefined : true,
    };
  }

  const attempts = uniqueByKey(
    (Array.isArray(parsed.attempts) ? parsed.attempts : [])
      .map(normalizeAttempt)
      .filter((attempt): attempt is ChallengeAttempt => Boolean(attempt))
  );
  const knowledgeChecks = uniqueByKey(
    (Array.isArray(parsed.knowledgeChecks) ? parsed.knowledgeChecks : [])
      .map(normalizeKnowledgeCheck)
      .filter((check): check is KnowledgeCheckRecord => Boolean(check))
  );

  // Version 1 stored only the latest outcome per question. Keep those outcomes,
  // but mark their missing answer/explanation fields as unknown.
  if (isObject(parsed.moduleQuizScores)) {
    for (const [moduleId, questions] of Object.entries(parsed.moduleQuizScores)) {
      if (!isObject(questions)) continue;
      for (const [questionId, result] of Object.entries(questions)) {
        if (knowledgeChecks.some((check) => check.moduleId === moduleId && check.questionId === questionId)) continue;
        const id = `legacy-quiz-${moduleId}-${questionId}`;
        knowledgeChecks.push({
          id,
          moduleId,
          questionId,
          topics: topicsForQuestion(moduleId, questionId),
          selectedAnswer: null,
          selectedAnswerLabel: null,
          outcome: outcome(result),
          explanation: null,
          explanationShown: null,
          attemptKey: `legacy-${id}`,
          timestamp: null,
          legacy: true,
        });
      }
    }
  }

  const moduleQuizScores: PlayerProgress['moduleQuizScores'] = {};
  if (isObject(parsed.moduleQuizScores)) {
    for (const [moduleId, questions] of Object.entries(parsed.moduleQuizScores)) {
      if (!isObject(questions)) continue;
      moduleQuizScores[moduleId] = {};
      for (const [questionId, result] of Object.entries(questions)) {
        moduleQuizScores[moduleId][questionId] = outcome(result);
      }
    }
  }

  const reviewHistory = (Array.isArray(parsed.reviewHistory) ? parsed.reviewHistory : []) as ReviewHistoryEntry[];
  const milestones = (Array.isArray(parsed.milestones) ? parsed.milestones : []) as Milestone[];
  const history = (Array.isArray(parsed.history) ? parsed.history : []) as ProgressHistoryEntry[];

  return {
    ...freshProgress(),
    preferredDifficulty: (parsed.preferredDifficulty ?? 'beginner') as DifficultyLevel,
    completedModuleIds,
    moduleQuizScores,
    lessonProgress,
    knowledgeChecks,
    attempts,
    savedDrafts: (Array.isArray(parsed.savedDrafts) ? parsed.savedDrafts : []) as SavedDraft[],
    reviewHistory,
    milestones,
    history,
    lastVisitedView: nullableString(parsed.lastVisitedView) ?? 'home',
  };
}

function getStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function loadProgress(): PlayerProgress {
  const storage = getStorage();
  if (!storage) return freshProgress();
  try {
    const current = storage.getItem(STORAGE_KEY);
    if (current) {
      try {
        return migrateProgress(JSON.parse(current));
      } catch {
        // A damaged v2 value must not hide a recoverable v1 backup.
      }
    }
    const legacy = storage.getItem(LEGACY_STORAGE_KEY);
    if (legacy) {
      try {
        const migrated = migrateProgress(JSON.parse(legacy));
        // Leave the v1 value untouched as a backup and write only the new key.
        saveProgress(migrated);
        return migrated;
      } catch {
        return freshProgress();
      }
    }
  } catch {
    return freshProgress();
  }
  return freshProgress();
}

export function saveProgress(progress: PlayerProgress): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress.version >= 2 ? progress : migrateProgress(progress)));
  } catch {
    // Storage can be unavailable in private browsing; in-memory progress still works.
  }
}

function makeId(prefix: string): string {
  const random = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${prefix}-${random}`;
}

function nowIso(): string {
  return new Date().toISOString();
}

function addHistory(
  progress: PlayerProgress,
  entry: Omit<ProgressHistoryEntry, 'id'>,
  timestamp?: string
): PlayerProgress {
  const at = timestamp ?? nowIso();
  const next = {
    ...progress,
    history: [...progress.history, { ...entry, id: makeId('history'), timestamp: at }].slice(-200),
  };
  saveProgress(next);
  return next;
}

function addMilestone(
  progress: PlayerProgress,
  id: string,
  label: string,
  timestamp: string
): PlayerProgress {
  if (progress.milestones.some((milestone) => milestone.id === id)) return progress;
  const next = {
    ...progress,
    milestones: [...progress.milestones, { id, label, earnedAt: timestamp }],
  };
  saveProgress(next);
  return next;
}

export function recordLessonOpened(progress: PlayerProgress, moduleId: string, timestamp = nowIso()): PlayerProgress {
  const previous = progress.lessonProgress[moduleId] ?? emptyLesson();
  let next: PlayerProgress = {
    ...progress,
    lessonProgress: {
      ...progress.lessonProgress,
      [moduleId]: { ...previous, openedAt: previous.openedAt ?? timestamp, lastOpenedAt: timestamp },
    },
  };
  next = addHistory(next, {
    type: 'lesson-opened',
    moduleId,
    timestamp,
    detail: 'Opened a lesson; this is not lesson completion or mastery.',
  }, timestamp);
  next = addMilestone(next, 'first-lesson-opened', 'Opened a lesson', timestamp);
  saveProgress(next);
  return next;
}

export function recordLessonCompleted(progress: PlayerProgress, moduleId: string, timestamp = nowIso()): PlayerProgress {
  const previous = progress.lessonProgress[moduleId] ?? emptyLesson();
  if (previous.completedAt || previous.legacyCompleted || progress.completedModuleIds.includes(moduleId)) return progress;
  let next: PlayerProgress = {
    ...progress,
    completedModuleIds: [...progress.completedModuleIds, moduleId],
    lessonProgress: {
      ...progress.lessonProgress,
      [moduleId]: { ...previous, completedAt: timestamp },
    },
  };
  next = addHistory(next, {
    type: 'lesson-completed',
    moduleId,
    timestamp,
    detail: 'Marked the lesson complete; knowledge and understanding remain separate.',
  }, timestamp);
  next = addMilestone(next, 'first-lesson-completed', 'Completed a lesson', timestamp);
  saveProgress(next);
  return next;
}

export type KnowledgeCheckInput = Omit<KnowledgeCheckRecord, 'id' | 'timestamp'> & { timestamp?: string };

export function recordKnowledgeCheck(progress: PlayerProgress, input: KnowledgeCheckInput): PlayerProgress {
  const attemptKey = input.attemptKey || makeId('quiz-attempt');
  if (progress.knowledgeChecks.some((check) => check.attemptKey === attemptKey)) return progress;
  const timestamp = input.timestamp ?? nowIso();
  const record: KnowledgeCheckRecord = { ...input, attemptKey, id: makeId('quiz'), timestamp };
  let next: PlayerProgress = {
    ...progress,
    knowledgeChecks: [...progress.knowledgeChecks, record].slice(-250),
    moduleQuizScores: {
      ...progress.moduleQuizScores,
      [record.moduleId]: {
        ...(progress.moduleQuizScores[record.moduleId] ?? {}),
        [record.questionId]: record.outcome,
      },
    },
  };
  const previous = progress.lessonProgress[record.moduleId] ?? emptyLesson();
  next = {
    ...next,
    lessonProgress: {
      ...next.lessonProgress,
      [record.moduleId]: { ...previous, knowledgeCheckCompletedAt: previous.knowledgeCheckCompletedAt ?? timestamp },
    },
  };
  next = addHistory(next, {
    type: 'knowledge-check',
    moduleId: record.moduleId,
    topicId: record.topics[0],
    timestamp,
    detail: `Knowledge check recorded: ${record.outcome}.`,
  }, timestamp);
  next = addMilestone(next, 'first-knowledge-check', 'Completed a knowledge check', timestamp);
  saveProgress(next);
  return next;
}

/** Kept for callers of the original API; new UI supplies full answer evidence. */
export function recordModuleQuiz(
  progress: PlayerProgress,
  moduleId: string,
  questionId: string,
  result: 'strong' | 'viable' | 'weak'
): PlayerProgress {
  return recordKnowledgeCheck(progress, {
    moduleId,
    questionId,
    topics: topicsForQuestion(moduleId, questionId),
    selectedAnswer: null,
    selectedAnswerLabel: null,
    outcome: result,
    explanation: null,
    explanationShown: null,
    attemptKey: `legacy-quiz-${moduleId}-${questionId}-${result}`,
  });
}

export type ChallengeAttemptInput = Omit<ChallengeAttempt, 'id' | 'timestamp'> & { timestamp?: string };

export function recordChallengeAttempt(
  progress: PlayerProgress,
  attempt: ChallengeAttemptInput
): PlayerProgress {
  // The key makes repeated submit events idempotent. Intentional retries use a
  // fresh key and therefore remain real, separate learning attempts.
  const attemptKey = attempt.attemptKey || makeId('attempt');
  if (progress.attempts.some((existing) => existing.attemptKey === attemptKey)) return progress;
  const timestamp = attempt.timestamp ?? nowIso();
  const full: ChallengeAttempt = {
    ...attempt,
    attemptKey,
    id: makeId('att'),
    timestamp,
    correctness: correctness(attempt.correctness, attempt.outcome),
  };
  const next: PlayerProgress = {
    ...progress,
    attempts: [full, ...progress.attempts].slice(0, 250),
  };
  saveProgress(next);
  return next;
}

export function recordUnderstanding(
  progress: PlayerProgress,
  input: { moduleId: string; topicId: TopicId; score: number; timestamp?: string }
): PlayerProgress {
  const timestamp = input.timestamp ?? nowIso();
  const score = Math.max(0, Math.min(100, Math.round(input.score)));
  if (score < 80) return progress;
  const previous = progress.lessonProgress[input.moduleId] ?? emptyLesson();
  const demonstratedAt = previous.understandingDemonstratedAt ?? timestamp;
  let next: PlayerProgress = {
    ...progress,
    lessonProgress: {
      ...progress.lessonProgress,
      [input.moduleId]: {
        ...previous,
        understandingDemonstratedAt: demonstratedAt,
        reviewDueAt: previous.reviewDueAt ?? new Date(new Date(demonstratedAt).getTime() + DAY_MS).toISOString(),
      },
    },
  };
  if (!previous.understandingDemonstratedAt) {
    next = addHistory(next, {
      type: 'understanding-demonstrated',
      moduleId: input.moduleId,
      topicId: input.topicId,
      timestamp,
      detail: `Strategic reasoning demonstration scored ${score}%.`,
    }, timestamp);
    next = addMilestone(next, 'understanding-demonstrated', 'Demonstrated strategic understanding', timestamp);
  }
  saveProgress(next);
  return next;
}

export function recordReview(
  progress: PlayerProgress,
  input: { moduleId: string; topicId: TopicId; score: number; outcome: 'strong' | 'viable' | 'weak'; attemptedAt?: string; nextReviewAt?: string }
): PlayerProgress {
  const attemptedAt = input.attemptedAt ?? nowIso();
  const score = Math.max(0, Math.min(100, Math.round(input.score)));
  const interval = input.outcome === 'strong' ? 7 * DAY_MS : input.outcome === 'viable' ? 3 * DAY_MS : DAY_MS;
  const nextReviewAt = input.nextReviewAt ?? new Date(new Date(attemptedAt).getTime() + interval).toISOString();
  const review: ReviewHistoryEntry = {
    id: makeId('review'),
    moduleId: input.moduleId,
    topicId: input.topicId,
    score,
    outcome: input.outcome,
    attemptedAt,
    nextReviewAt,
  };
  const previous = progress.lessonProgress[input.moduleId] ?? emptyLesson();
  let next: PlayerProgress = {
    ...progress,
    reviewHistory: [...progress.reviewHistory, review].slice(-250),
    lessonProgress: {
      ...progress.lessonProgress,
      [input.moduleId]: {
        ...previous,
        lastReviewedAt: attemptedAt,
        reviewDueAt: nextReviewAt,
      },
    },
  };
  next = addHistory(next, {
    type: 'review-completed',
    moduleId: input.moduleId,
    topicId: input.topicId,
    timestamp: attemptedAt,
    detail: `Retention review scored ${score}%. Next review: ${nextReviewAt}.`,
  }, attemptedAt);
  next = addMilestone(next, 'first-retention-review', 'Completed a retention review', attemptedAt);

  const understoodAt = previous.understandingDemonstratedAt;
  const retained = Boolean(
    understoodAt &&
    score >= 80 &&
    new Date(attemptedAt).getTime() - new Date(understoodAt).getTime() >= DAY_MS
  );
  if (retained && !previous.masteredAt) {
    next = {
      ...next,
      lessonProgress: {
        ...next.lessonProgress,
        [input.moduleId]: { ...next.lessonProgress[input.moduleId], masteredAt: attemptedAt },
      },
    };
    next = addHistory(next, {
      type: 'mastery-earned',
      moduleId: input.moduleId,
      topicId: input.topicId,
      timestamp: attemptedAt,
      detail: 'Mastery requires demonstrated understanding followed by a successful retention review after 24 hours.',
    }, attemptedAt);
    next = addMilestone(next, `mastery-${input.moduleId}`, `Mastered ${input.moduleId}`, attemptedAt);
  }
  saveProgress(next);
  return next;
}

export function isLessonCompleted(progress: PlayerProgress, moduleId: string): boolean {
  const lesson = progress.lessonProgress[moduleId];
  return Boolean(lesson?.completedAt || lesson?.legacyCompleted || progress.completedModuleIds.includes(moduleId));
}

export function getLearningStatus(progress: PlayerProgress, moduleId: string) {
  const lesson = progress.lessonProgress[moduleId] ?? emptyLesson();
  return {
    opened: Boolean(lesson.openedAt),
    completed: isLessonCompleted(progress, moduleId),
    knowledgeCheckCompleted: Boolean(lesson.knowledgeCheckCompletedAt),
    understandingDemonstrated: Boolean(lesson.understandingDemonstratedAt),
    mastered: Boolean(lesson.masteredAt),
    reviewDueAt: lesson.reviewDueAt,
  };
}

export function saveDraftRecord(
  progress: PlayerProgress,
  draft: Omit<SavedDraft, 'id' | 'createdAt'>
): PlayerProgress {
  const full: SavedDraft = {
    ...draft,
    id: makeId('draft'),
    createdAt: nowIso(),
  };
  const next: PlayerProgress = {
    ...progress,
    savedDrafts: [full, ...progress.savedDrafts].slice(0, 25),
  };
  saveProgress(next);
  return next;
}

export function deleteSavedDraft(progress: PlayerProgress, draftId: string): PlayerProgress {
  const next = { ...progress, savedDrafts: progress.savedDrafts.filter((draft) => draft.id !== draftId) };
  saveProgress(next);
  return next;
}

export function setPreferredDifficulty(progress: PlayerProgress, difficulty: DifficultyLevel): PlayerProgress {
  const next = { ...progress, preferredDifficulty: difficulty };
  saveProgress(next);
  return next;
}

export function resetAllProgress(): PlayerProgress {
  const fresh = freshProgress();
  saveProgress(fresh);
  return fresh;
}

export interface TopicDiagnostic {
  topic: TopicId;
  label: string;
  attempts: number;
  strongCount: number;
  viableCount: number;
  weakCount: number;
  weightedAccuracy: number;
}

function diagnosticRecords(progress: PlayerProgress): { topics: TopicId[]; outcome: 'strong' | 'viable' | 'weak' }[] {
  return [
    ...progress.attempts.map((attempt) => ({ topics: attempt.topics, outcome: attempt.outcome })),
    ...progress.knowledgeChecks.map((check) => ({ topics: check.topics, outcome: check.outcome })),
  ];
}

export function computeDecisionQuality(progress: PlayerProgress): {
  attempts: number;
  strongCount: number;
  viableCount: number;
  weakCount: number;
  weightedAccuracy: number | null;
} {
  const records = diagnosticRecords(progress);
  const strongCount = records.filter((record) => record.outcome === 'strong').length;
  const viableCount = records.filter((record) => record.outcome === 'viable').length;
  const weakCount = records.filter((record) => record.outcome === 'weak').length;
  return {
    attempts: records.length,
    strongCount,
    viableCount,
    weakCount,
    weightedAccuracy: records.length
      ? Math.round(((strongCount + viableCount * 0.8) / records.length) * 100)
      : null,
  };
}

export function computeTopicDiagnostics(progress: PlayerProgress): TopicDiagnostic[] {
  const records = diagnosticRecords(progress);
  const topics = Object.keys(TOPIC_LABELS) as TopicId[];
  return topics.map((topic) => {
    const matching = records.filter((record) => record.topics.includes(topic));
    const strongCount = matching.filter((record) => record.outcome === 'strong').length;
    const viableCount = matching.filter((record) => record.outcome === 'viable').length;
    const weakCount = matching.filter((record) => record.outcome === 'weak').length;
    const weighted = matching.length
      ? Math.round(((strongCount + viableCount * 0.8) / matching.length) * 100)
      : 0;
    return { topic, label: TOPIC_LABELS[topic].label, attempts: matching.length, strongCount, viableCount, weakCount, weightedAccuracy: weighted };
  });
}

export function getRecurringMistakes(progress: PlayerProgress): { tag: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const attempt of progress.attempts) {
    if (attempt.outcome === 'weak' && attempt.mistakeTag) counts[attempt.mistakeTag] = (counts[attempt.mistakeTag] ?? 0) + 1;
  }
  return Object.entries(counts).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count).slice(0, 5);
}

export function getRecommendedModuleIds(progress: PlayerProgress): { moduleId: string; reason: string }[] {
  const diagnostics = computeTopicDiagnostics(progress);
  const weakTopics = diagnostics
    .filter((diagnostic) => diagnostic.attempts > 0 && diagnostic.weightedAccuracy < 75)
    .sort((a, b) => a.weightedAccuracy - b.weightedAccuracy);
  const recommendations: { moduleId: string; reason: string }[] = [];
  const used = new Set<string>();
  for (const weak of weakTopics) {
    for (const moduleId of TOPIC_LABELS[weak.topic].recommendedModules) {
      if (!used.has(moduleId) && LEARNING_MODULES.some((module) => module.id === moduleId)) {
        used.add(moduleId);
        recommendations.push({ moduleId, reason: `Weak-topic revision: ${weak.label} (${weak.weightedAccuracy}% across ${weak.attempts} recorded decisions).` });
      }
    }
  }
  const ordered = [...LEARNING_MODULES].sort((a, b) => a.number - b.number);
  const difficultyOrder: DifficultyLevel[] = ['beginner', 'intermediate', 'advanced', 'expert', 'competitive'];
  const targetIndex = difficultyOrder.indexOf(progress.preferredDifficulty);
  for (const module of ordered) {
    if (recommendations.length >= 3) break;
    if (used.has(module.id) || isLessonCompleted(progress, module.id)) continue;
    // Do not jump several difficulty bands before earlier material is complete.
    if (difficultyOrder.indexOf(module.difficulty) > targetIndex + 1) continue;
    used.add(module.id);
    recommendations.push({ moduleId: module.id, reason: `Progressive next step toward ${progress.preferredDifficulty} difficulty.` });
  }
  return recommendations.slice(0, 3);
}

export function getRetentionQueue(progress: PlayerProgress, now = new Date()): { moduleId: string; topicId: TopicId; reviewDueAt: string }[] {
  const nowMs = now.getTime();
  const moduleTopics = new Map<string, TopicId[]>();
  for (const module of LEARNING_MODULES) moduleTopics.set(module.id, module.topics);
  return Object.entries(progress.lessonProgress)
    .filter(([, lesson]) => lesson.reviewDueAt && lesson.understandingDemonstratedAt && new Date(lesson.reviewDueAt).getTime() <= nowMs)
    .map(([moduleId, lesson]) => ({
      moduleId,
      topicId: moduleTopics.get(moduleId)?.[0] ?? 'composition-balance',
      reviewDueAt: lesson.reviewDueAt!,
    }))
    .sort((a, b) => a.reviewDueAt.localeCompare(b.reviewDueAt));
}
