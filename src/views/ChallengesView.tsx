import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, XCircle, Shuffle, ArrowRight } from 'lucide-react';
import { TRAINING_CHALLENGES } from '../data/challenges';
import { BRAWLERS_BY_ID } from '../data/brawlers';
import { DIFFICULTY_META, GAME_MODES, TOPIC_LABELS } from '../data/taxonomy';
import {
  ChallengeAttempt,
  ChallengeOption,
  ChallengeType,
  DifficultyLevel,
  StructuredFeedback,
  TrainingChallenge,
} from '../types/domain';
import { BrawlerPortrait } from '../components/BrawlerPortrait';
import { BrawlerPicker } from '../components/BrawlerPickerModal';
import { TacticalMapCanvas } from '../components/TacticalMapCanvas';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { ChallengeAttemptInput } from '../engine/storage';

interface ChallengesViewProps {
  onRecordAttempt: (attempt: ChallengeAttemptInput) => void;
}

function correctnessFor(outcome: 'strong' | 'viable' | 'weak'): ChallengeAttempt['correctness'] {
  return outcome === 'strong' ? 'correct' : outcome === 'viable' ? 'viable' : 'incorrect';
}

function newAttemptKey(challengeId: string, stage: 1 | 2, answer: string): string {
  const random = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return `${challengeId}:${stage}:${answer}:${random}`;
}

const CHALLENGE_TYPE_FILTERS: ChallengeType[] = [
  'pick-best',
  'find-mistake',
  'counter-opponent',
  'build-comp',
  'adapt-strategy',
  'predict-outcome',
];

const TYPE_META: Record<ChallengeType, { label: string; short: string }> = {
  'pick-best': { label: 'Pick the Best Option', short: 'Pick Best' },
  'find-mistake': { label: 'Find the Mistake', short: 'Find Mistake' },
  'counter-opponent': { label: 'Counter the Opponent', short: 'Counter' },
  'build-comp': { label: 'Build a Composition', short: 'Build Comp' },
  'adapt-strategy': { label: 'Adapt Your Strategy', short: 'Adapt' },
  'predict-outcome': { label: 'Predict the Outcome', short: 'Predict' },
  'reasoning-exercise': { label: 'Strategic Reasoning Exercise', short: 'Reasoning' },
};

export const ChallengesView: React.FC<ChallengesViewProps> = ({ onRecordAttempt }) => {
  const [typeFilter, setTypeFilter] = useState<ChallengeType | 'all'>('all');
  const [diffFilter, setDiffFilter] = useState<DifficultyLevel | 'all'>('all');
  const [activeId, setActiveId] = useState<string | null>(null);

  // Runner states. Selection is deliberately separate from submission.
  const [selectedOpt, setSelectedOpt] = useState<ChallengeOption | null>(null);
  const [submittedOpt, setSubmittedOpt] = useState<ChallengeOption | null>(null);
  const [adaptStage, setAdaptStage] = useState<1 | 2>(1);
  const [adaptS1Feedback, setAdaptS1Feedback] = useState<StructuredFeedback | null>(null);
  const [buildSelection, setBuildSelection] = useState<string[]>([]);
  const [buildFeedback, setBuildFeedback] = useState<{
    feedback: StructuredFeedback;
    ruleResults: { label: string; pass: boolean; note: string }[];
  } | null>(null);
  const optionLock = useRef(false);
  const buildLock = useRef(false);

  const filtered = useMemo(() => {
    return TRAINING_CHALLENGES.filter((c) => {
      if (typeFilter !== 'all' && c.type !== typeFilter) return false;
      if (diffFilter !== 'all' && c.difficulty !== diffFilter) return false;
      return true;
    });
  }, [typeFilter, diffFilter]);

  const active: TrainingChallenge | null = useMemo(
    () => TRAINING_CHALLENGES.find((c) => c.id === activeId) ?? null,
    [activeId]
  );

  const resetOptionSubmission = () => {
    optionLock.current = false;
    setSelectedOpt(null);
    setSubmittedOpt(null);
    if (active?.type === 'adapt-strategy' && adaptStage === 1) setAdaptS1Feedback(null);
  };

  const openChallenge = (id: string) => {
    setActiveId(id);
    resetOptionSubmission();
    setAdaptStage(1);
    setAdaptS1Feedback(null);
    setBuildSelection([]);
    setBuildFeedback(null);
    buildLock.current = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChooseOption = (opt: ChallengeOption) => {
    if (!active || submittedOpt || optionLock.current) return;
    setSelectedOpt(opt);
  };

  const handleSubmitOption = () => {
    if (!active || !selectedOpt || submittedOpt || optionLock.current) return;
    optionLock.current = true;
    const option = selectedOpt;
    const attemptKey = newAttemptKey(active.id, adaptStage, option.id);
    onRecordAttempt({
      challengeId: active.id,
      challengeType: active.type,
      difficulty: active.difficulty,
      topics: option.topicTags.length ? option.topicTags : active.topics,
      outcome: option.outcome,
      correctness: correctnessFor(option.outcome),
      selectedAnswer: option.id,
      selectedAnswerLabel: option.label,
      explanation: option.feedback,
      explanationShown: option.feedback.generalLesson,
      attemptKey,
      stage: adaptStage,
      mistakeTag: option.mistakeTag,
      summary: `${active.title}: ${option.label}`,
    });
    setSubmittedOpt(option);
    if (active.type === 'adapt-strategy' && adaptStage === 1) setAdaptS1Feedback(option.feedback);
  };

  const handleEvaluateBuild = () => {
    if (!active?.buildTarget || buildFeedback || buildLock.current) return;
    if (buildSelection.length !== active.buildTarget.teamSize) return;
    buildLock.current = true;
    const rules = active.buildTarget.evaluativeRules.map((r) => {
      const pass = r.check(buildSelection);
      return { label: r.label, pass, note: pass ? r.correctNote : r.missNote };
    });
    const passCount = rules.filter((r) => r.pass).length;
    const result: 'strong' | 'viable' | 'weak' =
      passCount === rules.length ? 'strong' : passCount >= rules.length - 1 ? 'viable' : 'weak';
    const names = buildSelection.map((id) => BRAWLERS_BY_ID[id]?.name ?? id).join(' + ');
    const fb: StructuredFeedback = {
      yourDecision: `Built team: ${names}.`,
      outcome: result,
      identifiedCorrectly: rules.filter((r) => r.pass).map((r) => r.note).length
        ? rules.filter((r) => r.pass).map((r) => r.note)
        : ['Started organizing a three-slot roster for the map.'],
      overlooked: rules.filter((r) => !r.pass).map((r) => r.note).length
        ? rules.filter((r) => !r.pass).map((r) => r.note)
        : ['All core structural checks satisfied—focus on lane swaps and in-game execution.'],
      whyItMatters:
        result === 'strong'
          ? 'Your composition balances map geometry, objective duties, and resilience against common counters.'
          : result === 'viable'
          ? 'Your composition works with small trade-offs—you will need intentional lane play to protect the missing check.'
          : 'Leaving multiple structural gaps forces teammates to outplay unfavorable matchups from kickoff.',
      alternativeDecisions: active.buildTarget.exampleGoodComps.map(
        (ex) => `${ex.ids.map((i) => BRAWLERS_BY_ID[i]?.name).join(' + ')}: ${ex.rationale}`
      ),
      generalLesson: active.buildTarget.generalLesson,
    };
    setBuildFeedback({ feedback: fb, ruleResults: rules });
    onRecordAttempt({
      challengeId: active.id,
      challengeType: active.type,
      difficulty: active.difficulty,
      topics: active.topics,
      outcome: result,
      correctness: correctnessFor(result),
      selectedAnswer: buildSelection.join(','),
      selectedAnswerLabel: names,
      explanation: fb,
      explanationShown: fb.generalLesson,
      attemptKey: newAttemptKey(active.id, 1, buildSelection.join(',')),
      stage: 1,
      mistakeTag: result === 'weak' ? 'Imbalanced team composition' : undefined,
      summary: `${active.title}: ${names}`,
    });
  };

  if (active) {
    const mode = GAME_MODES[active.modeId];
    const currentIndex = TRAINING_CHALLENGES.findIndex((c) => c.id === active.id);
    const nextChallenge = TRAINING_CHALLENGES[(currentIndex + 1) % TRAINING_CHALLENGES.length];
    const isAdaptStage2 = active.type === 'adapt-strategy' && adaptStage === 2 && active.adaptationShift;
    const displayedRed = isAdaptStage2
      ? [...active.redPicks, active.adaptationShift!.enemyNewPickId]
      : active.redPicks;
    const activeOptions = isAdaptStage2 ? active.adaptationShift!.newOptions : active.options ?? [];

    return (
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveId(null)}
            className="inline-flex items-center gap-1.5 text-sm text-[#93A4BD] hover:text-[#E6ECF5] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> All Challenges
          </button>
          <div className="text-xs text-[#93A4BD]">
            {TYPE_META[active.type].label} ·{' '}
            <span className="capitalize text-[#E5A93C]">{active.difficulty}</span> · {mode.name}
          </div>
        </div>

        <header className="space-y-2 border-b border-[#233044] pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">{active.title}</h1>
          <p className="text-sm sm:text-base text-[#C7D2E3] max-w-[70ch]">
            {isAdaptStage2 ? active.adaptationShift!.shiftNarrative : active.prompt}
          </p>
          <div className="text-xs text-[#93A4BD]">
            {active.context}
            {active.bans.length > 0 && (
              <>
                {' '}
                · Bans: {active.bans.map((id) => BRAWLERS_BY_ID[id]?.name ?? id).join(', ')}
              </>
            )}
          </div>
        </header>

        {/* Stage Board */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <div className="md:col-span-5">
            <TacticalMapCanvas mapId={active.mapId} compact showLaneSelector />
          </div>

          <div className="md:col-span-7 space-y-4">
            {/* Teams snapshot */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl bg-[#111826] border border-[#3B82F6]/35 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#93C5FD]">Blue Team</div>
                <div className="flex flex-wrap gap-2">
                  {(active.type === 'build-comp' ? buildSelection : active.bluePicks).length ? (
                    (active.type === 'build-comp' ? buildSelection : active.bluePicks).map((id) => (
                      <BrawlerPortrait key={id} brawlerId={id} size="sm" showName />
                    ))
                  ) : (
                    <span className="text-xs text-[#6B7D99]">No picks locked yet</span>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-[#111826] border border-[#EF4444]/35 p-4 space-y-2.5">
                <div className="text-xs font-semibold text-[#FCA5A5]">Red Team</div>
                <div className="flex flex-wrap gap-2">
                  {displayedRed.length ? (
                    displayedRed.map((id) => (
                      <BrawlerPortrait key={id} brawlerId={id} size="sm" showName />
                    ))
                  ) : (
                    <span className="text-xs text-[#6B7D99]">No preset enemy draft</span>
                  )}
                </div>
              </div>
            </div>

            {isAdaptStage2 && (
              <div className="rounded-lg bg-amber-950/30 border border-amber-500/40 px-4 py-3 text-xs text-amber-200 flex items-center gap-2.5">
                <Shuffle className="w-4 h-4 shrink-0" />
                <span>
                  Stage 2 Shift: Red just added{' '}
                  <strong>{BRAWLERS_BY_ID[active.adaptationShift!.enemyNewPickId]?.name}</strong>. Re-evaluate your response.
                </span>
              </div>
            )}

            {/* Build-Comp Runner */}
            {active.type === 'build-comp' && active.buildTarget ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-[#111826] border border-[#233044] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs text-[#93A4BD]">{active.buildTarget.requiredHint}</span>
                    <span className="text-xs font-mono tabular-nums text-[#E5A93C] shrink-0">
                      {buildSelection.length}/{active.buildTarget.teamSize}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {buildSelection.map((id) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          if (!buildFeedback) setBuildSelection((prev) => prev.filter((x) => x !== id));
                        }}
                        disabled={Boolean(buildFeedback)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0D1320] border border-[#3B82F6]/45 text-xs text-[#E6ECF5] hover:border-rose-400 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <span>{BRAWLERS_BY_ID[id]?.name}</span>
                        <span className="text-[#93A4BD]">×</span>
                      </button>
                    ))}
                    {buildSelection.length === active.buildTarget.teamSize && !buildFeedback && (
                      <button
                        type="button"
                        onClick={handleEvaluateBuild}
                        className="px-4 py-1.5 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-xs font-semibold cursor-pointer"
                      >
                        Submit Team
                      </button>
                    )}
                    {buildFeedback && (
                      <button
                        type="button"
                        onClick={() => {
                          buildLock.current = false;
                          setBuildFeedback(null);
                        }}
                        className="px-4 py-1.5 rounded-lg bg-[#192438] border border-[#2E4266] text-[#E6ECF5] text-xs font-semibold cursor-pointer"
                      >
                        Edit Team / Retry
                      </button>
                    )}
                  </div>
                </div>

                {buildSelection.length < active.buildTarget.teamSize && (
                  <BrawlerPicker
                    disabledIds={[...active.bans, ...buildSelection]}
                    onSelect={(id) => {
                      if (!buildFeedback && buildSelection.length < active.buildTarget!.teamSize) {
                        setBuildSelection((prev) => [...prev, id]);
                      }
                    }}
                    title="Pick a Brawler for your trio"
                  />
                )}
              </div>
            ) : (
              /* Multiple Choice / Adapt / Counter / Find Mistake / Predict Runner */
              <div className="space-y-2.5">
                {activeOptions.map((opt) => {
                  const isChosen = selectedOpt?.id === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleChooseOption(opt)}
                      disabled={Boolean(submittedOpt)}
                      className={`w-full flex items-center gap-3 p-3.5 rounded-xl border text-left transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-80 ${
                        isChosen
                          ? 'bg-[#E5A93C]/12 border-[#E5A93C] text-[#F8FAFC]'
                          : 'bg-[#111826] border-[#233044] text-[#D5DFEC] hover:border-[#496188] hover:bg-[#161F31]'
                      }`}
                    >
                      {opt.brawlerId && <BrawlerPortrait brawlerId={opt.brawlerId} size="sm" />}
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-medium leading-snug">{opt.label}</div>
                        {opt.brawlerId && (
                          <div className="text-xs text-[#93A4BD] mt-0.5 capitalize">
                            {BRAWLERS_BY_ID[opt.brawlerId]?.role.replace('-', ' ')} ·{' '}
                            {BRAWLERS_BY_ID[opt.brawlerId]?.rangeBand} range
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
                {selectedOpt && !submittedOpt && (
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="text-xs text-[#93A4BD]">Selected: {selectedOpt.label}</span>
                    <button
                      type="button"
                      onClick={handleSubmitOption}
                      className="px-5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-sm font-semibold cursor-pointer"
                    >
                      Submit Answer
                    </button>
                  </div>
                )}
                {submittedOpt && (
                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={resetOptionSubmission}
                      className="px-4 py-2 rounded-lg bg-[#192438] border border-[#2E4266] text-[#E6ECF5] text-xs font-semibold cursor-pointer"
                    >
                      Try Again (new attempt)
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Feedback Area */}
        {active.type === 'adapt-strategy' && adaptStage === 1 && adaptS1Feedback && (
          <div className="space-y-4">
            <FeedbackPanel feedback={adaptS1Feedback} title="Stage 1 Debrief" />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setAdaptStage(2);
                  resetOptionSubmission();
                  setAdaptS1Feedback(null);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-sm font-semibold cursor-pointer"
              >
                <span>Reveal Enemy Adaptation Shift</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {((active.type !== 'adapt-strategy' && submittedOpt) ||
          (active.type === 'adapt-strategy' && adaptStage === 2 && submittedOpt)) && (
          <div className="space-y-4">
            <FeedbackPanel feedback={submittedOpt!.feedback} />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => openChallenge(nextChallenge.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#192438] hover:bg-[#23324D] border border-[#2E4266] text-sm font-medium text-[#E6ECF5] cursor-pointer"
              >
                <span>Next Challenge</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {buildFeedback && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {buildFeedback.ruleResults.map((r) => (
                <div
                  key={r.label}
                  className={`p-3.5 rounded-lg border flex gap-2.5 ${
                    r.pass
                      ? 'bg-emerald-950/20 border-emerald-500/35 text-emerald-200'
                      : 'bg-rose-950/20 border-rose-500/35 text-rose-200'
                  }`}
                >
                  {r.pass ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-semibold">{r.label}</div>
                    <div className="text-[#D5DFEC] mt-0.5">{r.note}</div>
                  </div>
                </div>
              ))}
            </div>
            <FeedbackPanel feedback={buildFeedback.feedback} title="Composition Review" />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => openChallenge(nextChallenge.id)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#192438] hover:bg-[#23324D] border border-[#2E4266] text-sm font-medium text-[#E6ECF5] cursor-pointer"
              >
                <span>Next Challenge</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-[#233044] pb-5 space-y-1.5">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
          Training Challenges
        </h1>
        <p className="text-sm text-[#93A4BD] max-w-[65ch]">
          Six distinct drill types spanning Beginner through Competitive difficulty. Viable alternatives are recognized—we evaluate reasoning quality, not rote memorization.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTypeFilter('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
              typeFilter === 'all'
                ? 'bg-[#E5A93C]/15 border-[#E5A93C] text-[#FCD34D]'
                : 'bg-[#111826] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
            }`}
          >
            All Formats
          </button>
          {CHALLENGE_TYPE_FILTERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium border cursor-pointer whitespace-nowrap shrink-0 ${
                typeFilter === t
                  ? 'bg-[#1D283D] border-[#60A5FA] text-[#E6ECF5]'
                  : 'bg-[#111826] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
              }`}
            >
              {TYPE_META[t].short}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(['all', 'beginner', 'intermediate', 'advanced', 'expert', 'competitive'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setDiffFilter(lvl)}
              className={`px-2.5 py-1 rounded-md text-xs border capitalize cursor-pointer whitespace-nowrap shrink-0 ${
                diffFilter === lvl
                  ? 'bg-[#1D283D] border-[#E5A93C] text-[#FCD34D]'
                  : 'bg-[#0D1320] border-[#233044] text-[#93A4BD] hover:text-[#E6ECF5]'
              }`}
            >
              {lvl === 'all' ? 'All Difficulties' : DIFFICULTY_META[lvl].label}
            </button>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((c) => {
          const mode = GAME_MODES[c.modeId];
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => openChallenge(c.id)}
              className="group text-left p-5 rounded-xl bg-[#111826] border border-[#233044] hover:border-[#E5A93C]/60 transition-colors cursor-pointer flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[#93A4BD]">
                  <span>{TYPE_META[c.type].short}</span>
                  <span className="capitalize text-[#E5A93C]">{c.difficulty}</span>
                </div>
                <h2 className="font-display text-xl font-semibold text-[#E6ECF5] group-hover:text-[#FCD34D] transition-colors">
                  {c.title}
                </h2>
                <p className="text-xs text-[#B6C3D6] leading-relaxed line-clamp-3">{c.prompt}</p>
              </div>
              <div className="pt-3 border-t border-[#1D283D] flex items-center justify-between text-xs text-[#93A4BD]">
                <span>{mode.name}</span>
                <span className="truncate ml-2">
                  {c.topics.slice(0, 1).map((t) => TOPIC_LABELS[t].label)}
                </span>
              </div>
            </button>
          );
        })}
        {filtered.length === 0 && (
          <div className="col-span-full py-10 text-center text-sm text-[#93A4BD] rounded-xl bg-[#111826] border border-[#233044]">
            No challenges match those combined filters. Reset one filter to see more scenarios.
          </div>
        )}
      </div>
    </div>
  );
};
