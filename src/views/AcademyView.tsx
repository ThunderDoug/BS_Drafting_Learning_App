import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, ChevronRight, ArrowLeft, BookOpen, Clock } from 'lucide-react';
import { LEARNING_MODULES } from '../data/modules';
import { DIFFICULTY_META, GAME_MODES, TOPIC_LABELS } from '../data/taxonomy';
import { DifficultyLevel, PlayerProgress, StructuredFeedback } from '../types/domain';
import { BrawlerPortrait } from '../components/BrawlerPortrait';
import { TacticalMapCanvas } from '../components/TacticalMapCanvas';
import { ModuleDiagram } from '../components/ModuleDiagram';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { KnowledgeCheckInput, getLearningStatus, isLessonCompleted } from '../engine/storage';

interface AcademyViewProps {
  progress: PlayerProgress;
  initialModuleId?: string | null;
  onOpenModule: (moduleId: string) => void;
  onCompleteModule: (moduleId: string) => void;
  onRecordKnowledgeCheck: (input: KnowledgeCheckInput) => void;
  onOpenReasoningLab: (moduleId: string) => void;
}

function makeQuizAttemptKey(moduleId: string, questionId: string, answerId: string): string {
  const random = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${moduleId}:${questionId}:${answerId}:${random}`;
}

export const AcademyView: React.FC<AcademyViewProps> = ({
  progress,
  initialModuleId,
  onOpenModule,
  onCompleteModule,
  onRecordKnowledgeCheck,
  onOpenReasoningLab,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(initialModuleId ?? null);
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [quizFeedback, setQuizFeedback] = useState<Record<string, StructuredFeedback | undefined>>({});
  const [quizSubmitted, setQuizSubmitted] = useState<Record<string, boolean>>({});
  const quizLocks = useRef<Record<string, boolean>>({});
  const [selectedOption, setSelectedOption] = useState<Record<string, string>>({});
  const [revealScenario, setRevealScenario] = useState<Record<string, boolean>>({});

  const activeModule = useMemo(
    () => LEARNING_MODULES.find((m) => m.id === selectedId) ?? null,
    [selectedId]
  );

  useEffect(() => {
    if (activeModule) onOpenModule(activeModule.id);
    // Opening is an event; the callback identity is intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeModule?.id]);

  const visibleModules = useMemo(() => {
    if (difficultyFilter === 'all') return LEARNING_MODULES;
    return LEARNING_MODULES.filter((m) => m.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const completedCount = LEARNING_MODULES.filter((module) => isLessonCompleted(progress, module.id)).length;

  if (activeModule) {
    const learningStatus = getLearningStatus(progress, activeModule.id);
    const isCompleted = learningStatus.completed;
    const nextModule = LEARNING_MODULES.find((m) => m.number === activeModule.number + 1);
    const scenarioMode = GAME_MODES[activeModule.realisticScenario.modeId];

    return (
      <div className="space-y-8 pb-12 max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedId(null)}
            className="inline-flex items-center gap-1.5 text-sm text-[#93A4BD] hover:text-[#E6ECF5] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>All 10 Modules</span>
          </button>
          <div className="text-xs text-[#93A4BD]">
            Module {activeModule.number} of {LEARNING_MODULES.length} ·{' '}
            <span className="capitalize">{activeModule.difficulty}</span> · {activeModule.estimatedMinutes} min
          </div>
        </div>

        {/* Module Header */}
        <header className="space-y-3 border-b border-[#233044] pb-6">
          <div className="text-xs text-[#E5A93C] font-medium">
            {activeModule.topics.map((t) => TOPIC_LABELS[t].label).join(' · ')}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC] leading-tight">
            {activeModule.number}. {activeModule.title}
          </h1>
          <p className="text-base text-[#C7D2E3] max-w-[65ch]">{activeModule.subtitle}</p>
          <div className="rounded-xl bg-[#111826] border border-[#E5A93C]/35 p-4 text-sm text-[#F3F6FA]">
            <span className="font-semibold text-[#FCD34D]">Core principle: </span>
            {activeModule.corePrinciple}
          </div>
        </header>

        <section className="rounded-xl bg-[#111826] border border-[#233044] p-4" aria-label="Learning progress stages">
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs">
            <span className={learningStatus.opened ? 'text-emerald-300' : 'text-[#93A4BD]'}>Opened: {learningStatus.opened ? 'yes' : 'no'}</span>
            <span className={learningStatus.completed ? 'text-emerald-300' : 'text-[#93A4BD]'}>Lesson completed: {learningStatus.completed ? 'yes' : 'no'}</span>
            <span className={learningStatus.knowledgeCheckCompleted ? 'text-sky-300' : 'text-[#93A4BD]'}>Knowledge check: {learningStatus.knowledgeCheckCompleted ? 'recorded' : 'not recorded'}</span>
            <span className={learningStatus.understandingDemonstrated ? 'text-emerald-300' : 'text-[#93A4BD]'}>Understanding: {learningStatus.understandingDemonstrated ? 'demonstrated' : 'not yet'}</span>
            <span className={learningStatus.mastered ? 'text-emerald-300' : 'text-[#93A4BD]'}>Mastery: {learningStatus.mastered ? 'earned' : 'not yet'}</span>
          </div>
          <p className="text-[11px] text-[#7588A3] mt-2">These stages are independent. Opening or completing a lesson does not prove understanding or mastery.</p>
        </section>

        {/* Lesson sections */}
        <div className="space-y-6">
          {activeModule.sections.map((section, idx) => (
            <section key={idx} className="space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">{section.title}</h2>
              <p className="text-[15px] text-[#C7D2E3] leading-relaxed max-w-[70ch]">{section.body}</p>
              {section.bullets && (
                <ul className="space-y-2 pl-1">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex gap-2.5 text-sm text-[#D5DFEC] leading-relaxed">
                      <span className="text-[#E5A93C] shrink-0 font-bold">·</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.example && (
                <div className="rounded-xl bg-[#111826] border border-[#233044] p-4 space-y-1.5">
                  <div className="text-xs text-[#93A4BD]">
                    Practical example · {section.example.mapOrMode}
                  </div>
                  <div className="text-sm font-semibold text-[#E6ECF5]">{section.example.title}</div>
                  <p className="text-xs text-[#C7D2E3] leading-relaxed">{section.example.explanation}</p>
                </div>
              )}
            </section>
          ))}
        </div>

        {/* Interactive Visual Illustration */}
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">Interactive Concept Explorer</h2>
          <ModuleDiagram kind={activeModule.diagramKind} caption={activeModule.diagramCaption} />
        </section>

        {/* Realistic Drafting Situation */}
        <section className="rounded-xl bg-[#111826] border border-[#233044] p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-xs text-[#93A4BD]">
              Realistic drafting situation · {scenarioMode.name}
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">
              {activeModule.realisticScenario.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
            <TacticalMapCanvas mapId={activeModule.realisticScenario.mapId} compact />
            <div className="space-y-4">
              <p className="text-sm text-[#C7D2E3] leading-relaxed">
                {activeModule.realisticScenario.context}
              </p>
              {(activeModule.realisticScenario.bluePicks.length > 0 ||
                activeModule.realisticScenario.redPicks.length > 0) && (
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-lg bg-[#0D1320] border border-[#3B82F6]/35 space-y-2">
                    <div className="font-semibold text-[#93C5FD]">Blue Team</div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeModule.realisticScenario.bluePicks.length ? (
                        activeModule.realisticScenario.bluePicks.map((id) => (
                          <BrawlerPortrait key={id} brawlerId={id} size="xs" />
                        ))
                      ) : (
                        <span className="text-[#6B7D99]">No picks yet</span>
                      )}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0D1320] border border-[#EF4444]/35 space-y-2">
                    <div className="font-semibold text-[#FCA5A5]">Red Team</div>
                    <div className="flex flex-wrap gap-1.5">
                      {activeModule.realisticScenario.redPicks.length ? (
                        activeModule.realisticScenario.redPicks.map((id) => (
                          <BrawlerPortrait key={id} brawlerId={id} size="xs" />
                        ))
                      ) : (
                        <span className="text-[#6B7D99]">No picks yet</span>
                      )}
                    </div>
                  </div>
                </div>
              )}
              <div className="text-sm font-medium text-[#E6ECF5]">
                {activeModule.realisticScenario.question}
              </div>
              {revealScenario[activeModule.id] ? (
                <div className="p-3.5 rounded-lg bg-emerald-950/20 border border-emerald-500/35 text-xs text-[#D5DFEC] leading-relaxed">
                  {activeModule.realisticScenario.insight}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    setRevealScenario((prev) => ({ ...prev, [activeModule.id]: true }))
                  }
                  className="px-4 py-2 rounded-lg bg-[#192438] hover:bg-[#22314C] border border-[#2C3E5C] text-xs font-medium text-[#E6ECF5] cursor-pointer transition-colors"
                >
                  Reveal Coach Breakdown
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-[#E5A93C]/30 bg-[#E5A93C]/5 p-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">Demonstrate Strategic Understanding</h2>
            <p className="text-xs text-[#93A4BD] mt-1">Complete a rubric-based reasoning exercise. A knowledge check alone does not establish mastery.</p>
          </div>
          <button type="button" onClick={() => onOpenReasoningLab(activeModule.id)} className="px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-xs font-semibold cursor-pointer">
            Open Reasoning Lab
          </button>
        </section>

        {/* Knowledge Checks */}
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">Knowledge Check</h2>
          {activeModule.knowledgeChecks.map((q) => {
            const picked = selectedOption[q.id];
            const fb = quizFeedback[q.id];
            const submitted = Boolean(quizSubmitted[q.id]);
            const submitQuiz = () => {
              const option = q.options.find((item) => item.id === picked);
              if (!option || submitted || quizLocks.current[q.id]) return;
              quizLocks.current[q.id] = true;
              onRecordKnowledgeCheck({
                moduleId: activeModule.id,
                questionId: q.id,
                topics: [q.topic],
                selectedAnswer: option.id,
                selectedAnswerLabel: option.label,
                outcome: option.outcome,
                explanation: option.feedback,
                explanationShown: option.feedback.generalLesson,
                attemptKey: makeQuizAttemptKey(activeModule.id, q.id, option.id),
              });
              setQuizFeedback((prev) => ({ ...prev, [q.id]: option.feedback }));
              setQuizSubmitted((prev) => ({ ...prev, [q.id]: true }));
            };
            return (
              <div key={q.id} className="rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-4">
                <p className="text-sm font-medium text-[#E6ECF5] leading-relaxed">{q.prompt}</p>
                <div className="space-y-2">
                  {q.options.map((opt) => {
                    const active = picked === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={submitted}
                        onClick={() => {
                          if (!submitted) setSelectedOption((prev) => ({ ...prev, [q.id]: opt.id }));
                        }}
                        className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-80 ${
                          active
                            ? 'bg-[#E5A93C]/12 border-[#E5A93C] text-[#F8FAFC]'
                            : 'bg-[#0D1320] border-[#233044] text-[#C7D2E3] hover:border-[#415678] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                {picked && !submitted && (
                  <button type="button" onClick={submitQuiz} className="px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-xs font-semibold cursor-pointer">
                    Submit Knowledge Check
                  </button>
                )}
                {submitted && fb && <FeedbackPanel feedback={fb} title="Knowledge Check Debrief" />}
                {submitted && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOption((prev) => ({ ...prev, [q.id]: '' }));
                      setQuizFeedback((prev) => ({ ...prev, [q.id]: undefined }));
                      setQuizSubmitted((prev) => ({ ...prev, [q.id]: false }));
                      quizLocks.current[q.id] = false;
                    }}
                    className="text-xs text-[#93A4BD] hover:text-[#E6ECF5] cursor-pointer"
                  >
                    Retry knowledge check (new attempt)
                  </button>
                )}
              </div>
            );
          })}
        </section>

        {/* Completion Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#233044]">
          <button
            type="button"
            onClick={() => onCompleteModule(activeModule.id)}
            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isCompleted
                ? 'bg-emerald-950/35 border border-emerald-500/45 text-emerald-300'
                : 'bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{isCompleted ? 'Lesson Completed (not mastery)' : 'Mark Lesson Complete (not mastery)'}</span>
          </button>

          {nextModule && (
            <button
              type="button"
              onClick={() => {
                setSelectedId(nextModule.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#161F31] hover:bg-[#1E2B44] border border-[#2B3D5B] text-sm font-medium text-[#E6ECF5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Next: {nextModule.title}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#233044] pb-5">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Drafting Academy
          </h1>
          <p className="text-sm text-[#93A4BD] max-w-[60ch]">
            A progressive ten-module curriculum building transferable decision-making across modes, maps, matchups, and draft order.
          </p>
        </div>
        <div className="text-sm text-[#C7D2E3] tabular-nums shrink-0">
          {completedCount} / {LEARNING_MODULES.length} completed
        </div>
      </div>

      {/* Progress Track Bar */}
      <div className="h-2 w-full rounded-full bg-[#161F31] overflow-hidden border border-[#233044]">
        <div
          className="h-full bg-[#E5A93C] transition-all duration-300"
          style={{
            width: `${Math.round((completedCount / LEARNING_MODULES.length) * 100)}%`,
          }}
        />
      </div>

      {/* Difficulty Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        {(['all', 'beginner', 'intermediate', 'advanced', 'expert', 'competitive'] as const).map((lvl) => (
          <button
            key={lvl}
            type="button"
            onClick={() => setDifficultyFilter(lvl)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border capitalize transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              difficultyFilter === lvl
                ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#FCD34D]'
                : 'bg-[#111826] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
            }`}
          >
            {lvl === 'all' ? 'All Levels' : DIFFICULTY_META[lvl].label}
          </button>
        ))}
      </div>

      {/* Module List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleModules.map((mod) => {
          const done = isLessonCompleted(progress, mod.id);
          const moduleStatus = getLearningStatus(progress, mod.id);
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => {
                setSelectedId(mod.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group text-left p-5 rounded-xl bg-[#111826] border border-[#233044] hover:border-[#E5A93C]/60 transition-colors cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#93A4BD]">
                  <span>
                    Module {mod.number} · <span className="capitalize">{mod.difficulty}</span>
                  </span>
                  {done ? (
                    <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" /> {moduleStatus.mastered ? 'Mastered' : 'Completed'}
                    </span>
                  ) : moduleStatus.opened ? (
                    <span className="inline-flex items-center gap-1 text-sky-300">Opened</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-3.5 h-3.5" /> {mod.estimatedMinutes} min
                    </span>
                  )}
                </div>
                <h2 className="font-display text-xl font-semibold text-[#E6ECF5] group-hover:text-[#FCD34D] transition-colors">
                  {mod.title}
                </h2>
                <p className="text-xs text-[#B6C3D6] leading-relaxed">{mod.subtitle}</p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#1D283D] text-xs">
                <span className="text-[#93A4BD] truncate">
                  {mod.topics.map((t) => TOPIC_LABELS[t].label).join(' · ')}
                </span>
                <span className="inline-flex items-center gap-1 text-[#E5A93C] font-medium shrink-0 ml-2">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{moduleStatus.mastered ? 'Mastered' : moduleStatus.understandingDemonstrated ? 'Understood' : done ? 'Review' : 'Study'}</span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
