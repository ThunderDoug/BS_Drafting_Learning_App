import React, { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, RotateCcw, Target } from 'lucide-react';
import { REASONING_EXERCISES } from '../data/reasoningExercises';
import { GAME_MODES } from '../data/taxonomy';
import { LEARNING_MODULES } from '../data/modules';
import {
  ChallengeAttemptInput,
  getLearningStatus,
} from '../engine/storage';
import {
  ChallengeOption,
  PlayerProgress,
  StructuredFeedback,
  TopicId,
} from '../types/domain';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { TacticalMapCanvas } from '../components/TacticalMapCanvas';

interface ReasoningLabViewProps {
  progress: PlayerProgress;
  initialModuleId?: string | null;
  initialReviewMode?: boolean;
  onRecordAttempt: (attempt: ChallengeAttemptInput) => void;
  onRecordUnderstanding: (input: { moduleId: string; topicId: TopicId; score: number; timestamp?: string }) => void;
  onRecordReview: (input: { moduleId: string; topicId: TopicId; score: number; outcome: 'strong' | 'viable' | 'weak'; attemptedAt?: string }) => void;
  onClose?: () => void;
}

interface AssessmentResult {
  score: number;
  outcome: 'strong' | 'viable' | 'weak';
  feedback: StructuredFeedback;
  criteria: { id: string; label: string; awarded: number; weight: number; description: string }[];
}

function newKey(exerciseId: string, answerId: string): string {
  const random = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `reasoning:${exerciseId}:${answerId}:${random}`;
}

export const ReasoningLabView: React.FC<ReasoningLabViewProps> = ({
  progress,
  initialModuleId,
  initialReviewMode = false,
  onRecordAttempt,
  onRecordUnderstanding,
  onRecordReview,
  onClose,
}) => {
  const initialExercise = REASONING_EXERCISES.find((exercise) => exercise.moduleId === initialModuleId) ?? REASONING_EXERCISES[0];
  const [exerciseId, setExerciseId] = useState(initialExercise.id);
  const [selected, setSelected] = useState<ChallengeOption | null>(null);
  const [reviewMode, setReviewMode] = useState(initialReviewMode);
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const lock = useRef(false);
  const exercise = REASONING_EXERCISES.find((item) => item.id === exerciseId) ?? REASONING_EXERCISES[0];
  const module = LEARNING_MODULES.find((item) => item.id === exercise.moduleId);
  const status = getLearningStatus(progress, exercise.moduleId);

  const chooseExercise = (id: string) => {
    lock.current = false;
    setExerciseId(id);
    setSelected(null);
    setResult(null);
  };

  const resetAnswer = () => {
    lock.current = false;
    setSelected(null);
    setResult(null);
  };

  const submit = () => {
    if (!selected || result || lock.current) return;
    lock.current = true;
    const timestamp = new Date().toISOString();
    const criteria = exercise.rubric.map((criterion) => ({
      id: criterion.id,
      label: criterion.label,
      description: criterion.description,
      weight: criterion.weight,
      awarded: Math.max(0, Math.min(criterion.weight, Math.round(selected.rubricScores?.[criterion.id] ?? 0))),
    }));
    const score = criteria.reduce((total, criterion) => total + criterion.awarded, 0);
    const outcome: AssessmentResult['outcome'] = score >= 85 ? 'strong' : score >= 60 ? 'viable' : 'weak';
    const feedback: StructuredFeedback = {
      ...selected.feedback,
      outcome,
      yourDecision: `${selected.label} — rubric assessment ${score}/100.`,
      whyItMatters: `The score is a transparent assessment of the stated reasoning criteria, not a win probability. ${selected.assessmentNote ?? ''}`,
      generalLesson: selected.feedback.generalLesson,
    };
    setResult({ score, outcome, feedback, criteria });
    onRecordAttempt({
      challengeId: exercise.id,
      challengeType: 'reasoning-exercise',
      difficulty: exercise.difficulty,
      topics: exercise.topics,
      outcome,
      correctness: outcome === 'strong' ? 'correct' : outcome === 'viable' ? 'viable' : 'incorrect',
      selectedAnswer: selected.id,
      selectedAnswerLabel: selected.label,
      explanation: feedback,
      explanationShown: criteria.map((criterion) => `${criterion.label}: ${criterion.awarded}/${criterion.weight}`).join('; '),
      attemptKey: newKey(exercise.id, selected.id),
      stage: 1,
      timestamp,
      summary: `${exercise.title}: ${score}/100 (${outcome})`,
    });
    if (reviewMode) {
      onRecordReview({ moduleId: exercise.moduleId, topicId: exercise.topics[0], score, outcome, attemptedAt: timestamp });
    } else {
      onRecordUnderstanding({ moduleId: exercise.moduleId, topicId: exercise.topics[0], score, timestamp });
    }
  };

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onClose ? (
          <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-sm text-[#93A4BD] hover:text-[#E6ECF5] cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
        ) : <span />}
        <div className="text-xs text-[#93A4BD]">Transparent strategic-reasoning assessment · qualitative, not a win guarantee</div>
      </div>

      <header className="space-y-2 border-b border-[#233044] pb-5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">Reasoning Lab</h1>
        <p className="text-sm text-[#93A4BD] max-w-[75ch]">
          Choose an answer, inspect the rubric, then submit once. Practice can demonstrate understanding; retention review is recorded separately and mastery requires a later successful review after 24 hours.
        </p>
      </header>

      <div className="flex flex-wrap gap-2" aria-label="Reasoning exercises">
        {REASONING_EXERCISES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => chooseExercise(item.id)}
            className={`px-3 py-2 rounded-lg border text-xs cursor-pointer ${item.id === exercise.id ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#FCD34D]' : 'bg-[#111826] border-[#233044] text-[#C7D2E3] hover:border-[#496188]'}`}
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-4">
          <TacticalMapCanvas mapId={exercise.mapId} compact />
          <div className="rounded-xl bg-[#111826] border border-[#233044] p-4 space-y-2 text-xs">
            <div className="font-semibold text-[#E6ECF5]">{module?.title ?? exercise.moduleId}</div>
            <div className="text-[#93A4BD]">Lesson status: {status.opened ? 'opened' : 'not opened'} · {status.completed ? 'completed' : 'not completed'} · {status.knowledgeCheckCompleted ? 'knowledge check recorded' : 'no knowledge check'} · {status.understandingDemonstrated ? 'understanding demonstrated' : 'understanding not yet demonstrated'} · {status.mastered ? 'mastered' : 'not mastered'}</div>
            {status.reviewDueAt && <div className="text-amber-300 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Next review: {new Date(status.reviewDueAt).toLocaleString()}</div>}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-3">
            <div className="text-xs text-[#E5A93C]">{GAME_MODES[exercise.modeId].name} · {exercise.difficulty}</div>
            <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">{exercise.title}</h2>
            <p className="text-sm text-[#C7D2E3]">{exercise.prompt}</p>
            <p className="text-xs text-[#93A4BD] leading-relaxed">{exercise.context}</p>
          </div>

          <div className="rounded-xl bg-[#0D1320] border border-[#233044] p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#E6ECF5]"><Target className="w-4 h-4 text-[#E5A93C]" /> Assessment rubric</div>
            {exercise.rubric.map((criterion) => (
              <div key={criterion.id} className="text-xs border-b border-[#233044] last:border-0 pb-2 last:pb-0">
                <div className="flex justify-between gap-2"><span className="text-[#E6ECF5]">{criterion.label}</span><span className="font-mono text-[#E5A93C]">{criterion.weight} pts</span></div>
                <div className="text-[#93A4BD] mt-1">{criterion.description}</div>
              </div>
            ))}
          </div>

          <div className="space-y-2">
            {exercise.options.map((option) => (
              <button
                key={option.id}
                type="button"
                disabled={Boolean(result)}
                onClick={() => { if (!result) setSelected(option); }}
                className={`w-full text-left p-3.5 rounded-xl border text-sm cursor-pointer disabled:cursor-not-allowed ${selected?.id === option.id ? 'bg-[#E5A93C]/12 border-[#E5A93C] text-[#F8FAFC]' : 'bg-[#111826] border-[#233044] text-[#D5DFEC] hover:border-[#496188]'}`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#C7D2E3] cursor-pointer">
            <input type="checkbox" checked={reviewMode} onChange={(event) => setReviewMode(event.target.checked)} disabled={Boolean(result)} className="mt-0.5 accent-[#E5A93C]" />
            <span><strong>Retention review mode.</strong> Record this as a spaced review instead of a new understanding demonstration. Mastery still requires a prior demonstration and at least 24 hours between events.</span>
          </label>

          {selected && !result && (
            <button type="button" onClick={submit} className="w-full px-5 py-3 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-sm font-semibold cursor-pointer">
              Submit {reviewMode ? 'Retention Review' : 'Reasoning Assessment'}
            </button>
          )}
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">Rubric result</h2>
              <span className="font-mono text-2xl text-[#E5A93C]">{result.score}/100</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              {result.criteria.map((criterion) => (
                <div key={criterion.id} className="p-3 rounded-lg bg-[#0D1320] border border-[#233044]">
                  <div className="flex justify-between gap-2 font-semibold text-[#E6ECF5]"><span>{criterion.label}</span><span className="font-mono text-[#E5A93C]">{criterion.awarded}/{criterion.weight}</span></div>
                  <div className="text-[#93A4BD] mt-1">{criterion.description}</div>
                </div>
              ))}
            </div>
            <div className="text-xs text-[#93A4BD]">Strong ≥85 · Viable 60–84 · Weak below 60. These thresholds describe exercise performance only.</div>
          </div>
          <FeedbackPanel feedback={result.feedback} title={reviewMode ? 'Retention Review Debrief' : 'Reasoning Debrief'} />
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" onClick={resetAnswer} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#192438] border border-[#2E4266] text-[#E6ECF5] text-xs font-semibold cursor-pointer"><RotateCcw className="w-3.5 h-3.5" /> Try another answer</button>
            {result.score >= 80 && !reviewMode && <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-950/30 border border-emerald-500/35 text-emerald-300 text-xs"><CheckCircle2 className="w-3.5 h-3.5" /> Understanding recorded; review scheduled</div>}
          </div>
        </div>
      )}
    </div>
  );
};
