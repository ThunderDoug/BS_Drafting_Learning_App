import { TOPIC_LABELS } from '../data/taxonomy';
import {
  ChallengeAttempt,
  DifficultyLevel,
  PlayerProgress,
  SavedDraft,
  TopicId,
} from '../types/domain';

const STORAGE_KEY = 'bs_drafting_academy_progress_v1';

export const DEFAULT_PROGRESS: PlayerProgress = {
  version: 1,
  preferredDifficulty: 'beginner',
  completedModuleIds: [],
  moduleQuizScores: {},
  attempts: [],
  savedDrafts: [],
  lastVisitedView: 'home',
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_PROGRESS };
    return {
      version: 1,
      preferredDifficulty: parsed.preferredDifficulty ?? 'beginner',
      completedModuleIds: Array.isArray(parsed.completedModuleIds) ? parsed.completedModuleIds : [],
      moduleQuizScores:
        parsed.moduleQuizScores && typeof parsed.moduleQuizScores === 'object'
          ? parsed.moduleQuizScores
          : {},
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      savedDrafts: Array.isArray(parsed.savedDrafts) ? parsed.savedDrafts : [],
      lastVisitedView: parsed.lastVisitedView ?? 'home',
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function recordModuleComplete(progress: PlayerProgress, moduleId: string): PlayerProgress {
  if (progress.completedModuleIds.includes(moduleId)) return progress;
  const next = {
    ...progress,
    completedModuleIds: [...progress.completedModuleIds, moduleId],
  };
  saveProgress(next);
  return next;
}

export function recordModuleQuiz(
  progress: PlayerProgress,
  moduleId: string,
  questionId: string,
  outcome: 'strong' | 'viable' | 'weak'
): PlayerProgress {
  const prevMod = progress.moduleQuizScores[moduleId] ?? {};
  const next: PlayerProgress = {
    ...progress,
    moduleQuizScores: {
      ...progress.moduleQuizScores,
      [moduleId]: { ...prevMod, [questionId]: outcome },
    },
  };
  saveProgress(next);
  return next;
}

export function recordChallengeAttempt(
  progress: PlayerProgress,
  attempt: Omit<ChallengeAttempt, 'id' | 'timestamp'>
): PlayerProgress {
  const full: ChallengeAttempt = {
    ...attempt,
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
  };
  const next: PlayerProgress = {
    ...progress,
    attempts: [full, ...progress.attempts].slice(0, 120),
  };
  saveProgress(next);
  return next;
}

export function saveDraftRecord(
  progress: PlayerProgress,
  draft: Omit<SavedDraft, 'id' | 'createdAt'>
): PlayerProgress {
  const full: SavedDraft = {
    ...draft,
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    createdAt: new Date().toISOString(),
  };
  const next: PlayerProgress = {
    ...progress,
    savedDrafts: [full, ...progress.savedDrafts].slice(0, 25),
  };
  saveProgress(next);
  return next;
}

export function deleteSavedDraft(progress: PlayerProgress, draftId: string): PlayerProgress {
  const next: PlayerProgress = {
    ...progress,
    savedDrafts: progress.savedDrafts.filter((d) => d.id !== draftId),
  };
  saveProgress(next);
  return next;
}

export function setPreferredDifficulty(
  progress: PlayerProgress,
  difficulty: DifficultyLevel
): PlayerProgress {
  const next = { ...progress, preferredDifficulty: difficulty };
  saveProgress(next);
  return next;
}

export function resetAllProgress(): PlayerProgress {
  const fresh = { ...DEFAULT_PROGRESS };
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
  weightedAccuracy: number; // Strong = 100%, Viable = 80%, Weak = 0%
}

export function computeTopicDiagnostics(progress: PlayerProgress): TopicDiagnostic[] {
  const topics = Object.keys(TOPIC_LABELS) as TopicId[];
  return topics.map((topic) => {
    const matching = progress.attempts.filter((a) => a.topics.includes(topic));
    const strongCount = matching.filter((a) => a.outcome === 'strong').length;
    const viableCount = matching.filter((a) => a.outcome === 'viable').length;
    const weakCount = matching.filter((a) => a.outcome === 'weak').length;
    const weighted = matching.length
      ? Math.round(((strongCount * 1 + viableCount * 0.8) / matching.length) * 100)
      : 0;
    return {
      topic,
      label: TOPIC_LABELS[topic].label,
      attempts: matching.length,
      strongCount,
      viableCount,
      weakCount,
      weightedAccuracy: weighted,
    };
  });
}

export function getRecurringMistakes(progress: PlayerProgress): { tag: string; count: number }[] {
  const map: Record<string, number> = {};
  for (const att of progress.attempts) {
    if (att.outcome === 'weak' && att.mistakeTag) {
      map[att.mistakeTag] = (map[att.mistakeTag] ?? 0) + 1;
    }
  }
  return Object.entries(map)
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
}

export function getRecommendedModuleIds(progress: PlayerProgress): { moduleId: string; reason: string }[] {
  const diagnostics = computeTopicDiagnostics(progress);
  const weakTopics = diagnostics
    .filter((d) => d.attempts > 0 && d.weightedAccuracy < 75)
    .sort((a, b) => a.weightedAccuracy - b.weightedAccuracy);

  const recs: { moduleId: string; reason: string }[] = [];
  const used = new Set<string>();

  for (const wt of weakTopics) {
    for (const modId of TOPIC_LABELS[wt.topic].recommendedModules) {
      if (!used.has(modId)) {
        used.add(modId);
        recs.push({
          moduleId: modId,
          reason: `Reinforces ${wt.label} (${wt.weightedAccuracy}% decision quality across ${wt.attempts} attempts).`,
        });
      }
    }
  }

  // Fill with next uncompleted modules in progression order
  const ordered = Array.from({ length: 10 }, (_, i) => `mod-${i + 1}`);
  for (const modId of ordered) {
    if (recs.length >= 3) break;
    if (!progress.completedModuleIds.includes(modId) && !used.has(modId)) {
      used.add(modId);
      recs.push({
        moduleId: modId,
        reason: 'Next progressive module in your Drafting Academy curriculum.',
      });
    }
  }

  return recs.slice(0, 3);
}
