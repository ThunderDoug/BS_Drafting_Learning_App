import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Undo2, Save, BarChart3, Check } from 'lucide-react';
import { BRAWLERS_BY_ID } from '../data/brawlers';
import { CLEAN_MAPS, MAPS_BY_ID } from '../data/maps';
import { DRAFT_FORMATS, GAME_MODE_LIST, GAME_MODES } from '../data/taxonomy';
import { evaluateDraft, explainSinglePick } from '../engine/draftEvaluator';
import {
  DraftAction,
  deriveDraft,
  getCurrentDraftStep,
  isDraftComplete,
  resetDraft,
  selectDraftBrawler,
  undoDraft,
} from '../engine/draft';
import { GameModeId, LaneAssignments, PickExplanation, SavedDraft } from '../types/domain';
import { BrawlerPortrait } from '../components/BrawlerPortrait';
import { BrawlerPicker } from '../components/BrawlerPickerModal';
import { TacticalMapCanvas } from '../components/TacticalMapCanvas';
import { FeedbackPanel } from '../components/FeedbackPanel';
import { LaneAssignmentEditor } from '../components/LaneAssignmentEditor';
import {
  createEmptyLaneAssignments,
  isLaneAssignmentComplete,
  pruneLaneAssignments,
} from '../engine/lanes';

interface SimulatorViewProps {
  onSaveDraft: (draft: Omit<SavedDraft, 'id' | 'createdAt'>) => void;
  onAnalyzeDraft: (draft: {
    mapId: string;
    bluePicks: string[];
    redPicks: string[];
    bansBlue: string[];
    bansRed: string[];
    laneAssignments?: LaneAssignments;
  }) => void;
}

export const SimulatorView: React.FC<SimulatorViewProps> = ({
  onSaveDraft,
  onAnalyzeDraft,
}) => {
  const [modeId, setModeId] = useState<GameModeId>('gem-grab');
  const [mapId, setMapId] = useState<string>('hard-rock-mine');
  const [formatId, setFormatId] = useState<string>('ranked-snake');
  const [actions, setActions] = useState<DraftAction[]>([]);
  const [lastExplanation, setLastExplanation] = useState<PickExplanation | null>(null);
  const [saveToast, setSaveToast] = useState(false);
  const [selectionError, setSelectionError] = useState<string | null>(null);
  const [laneAssignments, setLaneAssignments] = useState<LaneAssignments>(createEmptyLaneAssignments);

  const mapsForMode = useMemo(() => CLEAN_MAPS.filter((m) => m.modeId === modeId), [modeId]);
  const format = useMemo(
    () => DRAFT_FORMATS.find((f) => f.id === formatId) ?? DRAFT_FORMATS[0],
    [formatId]
  );
  const activeMap = MAPS_BY_ID[mapId] ?? mapsForMode[0] ?? CLEAN_MAPS[0];

  const derived = useMemo(() => deriveDraft(format, actions), [actions, format]);
  const currentStep = getCurrentDraftStep(format, actions);
  const isComplete = isDraftComplete(format, actions);
  const allUsedIds = useMemo(() => actions.map((a) => a.brawlerId), [actions]);

  const activeLaneAssignments = useMemo(
    () => pruneLaneAssignments(laneAssignments, derived.bluePicks, derived.redPicks),
    [laneAssignments, derived.bluePicks, derived.redPicks]
  );
  const lanesComplete = isLaneAssignmentComplete(
    activeLaneAssignments,
    derived.bluePicks,
    derived.redPicks
  );

  useEffect(() => {
    setLaneAssignments((previous) => {
      const next = pruneLaneAssignments(previous, derived.bluePicks, derived.redPicks);
      return JSON.stringify(previous) === JSON.stringify(next) ? previous : next;
    });
  }, [derived.bluePicks, derived.redPicks]);

  const liveEval = useMemo(
    () => evaluateDraft(activeMap.id, derived.bluePicks, derived.redPicks, activeLaneAssignments),
    [activeMap.id, derived.bluePicks, derived.redPicks, activeLaneAssignments]
  );

  const handleModeChange = (nextMode: GameModeId) => {
    setModeId(nextMode);
    const firstMap = CLEAN_MAPS.find((m) => m.modeId === nextMode);
    if (firstMap) setMapId(firstMap.id);
    setActions([]);
    setLaneAssignments(createEmptyLaneAssignments());
    setLastExplanation(null);
  };

  const handleMapChange = (nextMapId: string) => {
    setMapId(nextMapId);
    setActions([]);
    setLaneAssignments(createEmptyLaneAssignments());
    setLastExplanation(null);
  };

  const handleFormatChange = (nextFormatId: string) => {
    setFormatId(nextFormatId);
    setActions([]);
    setLaneAssignments(createEmptyLaneAssignments());
    setLastExplanation(null);
  };

  const handleSelectBrawler = (brawlerId: string) => {
    if (!currentStep) return;
    const selection = selectDraftBrawler(format, actions, brawlerId);
    if (!selection.valid) {
      setSelectionError(selection.error ?? 'This selection is not valid.');
      return;
    }
    setSelectionError(null);
    const nextActions = selection.actions;
    setActions(nextActions);

    if (currentStep.type === 'pick') {
      const allyBefore = currentStep.side === 'blue' ? derived.bluePicks : derived.redPicks;
      const enemyNow = currentStep.side === 'blue' ? derived.redPicks : derived.bluePicks;
      const bannedIds = [...derived.bansBlue, ...derived.bansRed];

      const totalEnemyPickSteps = format.steps.filter(
        (s) => s.type === 'pick' && s.side !== currentStep.side
      ).length;
      const remainingEnemyPicks = Math.max(0, totalEnemyPickSteps - enemyNow.length);

      const totalPicksSoFar = derived.bluePicks.length + derived.redPicks.length;
      const isFirstPick = totalPicksSoFar === 0;
      const isLastPick = nextActions.length === format.steps.length;

      const explanation = explainSinglePick({
        brawlerId,
        side: currentStep.side,
        mapId: activeMap.id,
        allyIdsBefore: allyBefore,
        enemyIds: enemyNow,
        bannedIds,
        remainingEnemyPicks,
        isFirstPick,
        isLastPick,
      });
      setLastExplanation(explanation);
    } else {
      setLastExplanation(null);
    }
  };

  const handleUndo = () => {
    if (!actions.length) return;
    setActions((prev) => undoDraft(prev));
    setSelectionError(null);
    setLastExplanation(null);
  };

  const handleReset = () => {
    setActions(resetDraft());
    setLaneAssignments(createEmptyLaneAssignments());
    setSelectionError(null);
    setLastExplanation(null);
  };

  const handleSave = () => {
    onSaveDraft({
      name: `${activeMap.name} · ${GAME_MODES[activeMap.modeId].name}`,
      modeId: activeMap.modeId,
      mapId: activeMap.id,
      formatId: format.id,
      bansBlue: derived.bansBlue,
      bansRed: derived.bansRed,
      bluePicks: derived.bluePicks,
      redPicks: derived.redPicks,
      laneAssignments: activeLaneAssignments,
    });
    setSaveToast(true);
    window.setTimeout(() => setSaveToast(false), 2200);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#233044] pb-5">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Interactive Draft Simulator
          </h1>
          <p className="text-sm text-[#93A4BD] max-w-[62ch]">
            Practice ban phases, snake pick order, and response drafting for both teams. Every pick triggers a tactical debrief instead of dictating one answer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!actions.length}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-xs font-medium text-[#E6ECF5] hover:bg-[#192438] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
          <button
            type="button"
            onClick={handleReset}
            disabled={!actions.length}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-xs font-medium text-[#E6ECF5] hover:bg-[#192438] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={derived.bluePicks.length === 0 && derived.redPicks.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-xs font-medium text-[#E6ECF5] hover:bg-[#192438] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            {saveToast ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Save className="w-3.5 h-3.5" />}
            <span>{saveToast ? 'Saved' : 'Save Draft'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onAnalyzeDraft({
                mapId: activeMap.id,
                bluePicks: derived.bluePicks,
                redPicks: derived.redPicks,
                bansBlue: derived.bansBlue,
                bansRed: derived.bansRed,
                laneAssignments: activeLaneAssignments,
              })
            }
            disabled={derived.bluePicks.length === 0 || derived.redPicks.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-xs font-semibold disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <BarChart3 className="w-3.5 h-3.5" /> Full Analysis
          </button>
        </div>
      </div>

      {/* Mode / Map / Format selectors */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#93A4BD]">Game Mode</span>
          <select
            value={modeId}
            onChange={(e) => handleModeChange(e.target.value as GameModeId)}
            className="w-full px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none"
          >
            {GAME_MODE_LIST.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#93A4BD]">Map</span>
          <select
            value={activeMap.id}
            onChange={(e) => handleMapChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none"
          >
            {mapsForMode.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-xs font-medium text-[#93A4BD]">Draft Format</span>
          <select
            value={formatId}
            onChange={(e) => handleFormatChange(e.target.value)}
            className="w-full px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none"
          >
            {DRAFT_FORMATS.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <LaneAssignmentEditor
        bluePicks={derived.bluePicks}
        redPicks={derived.redPicks}
        assignments={activeLaneAssignments}
        onChange={setLaneAssignments}
      />

      {/* Interactive Draft Timeline */}
      <div className="rounded-xl bg-[#111826] border border-[#233044] p-4 space-y-3 overflow-x-auto">
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs font-medium text-[#93A4BD]">
            Draft timeline ·{' '}
            {currentStep ? (
              <span className={currentStep.side === 'blue' ? 'text-[#60A5FA]' : 'text-[#F87171]'}>
                Active: {currentStep.pickOrderLabel} ({currentStep.type.toUpperCase()})
              </span>
            ) : (
              <span className="text-emerald-300">Draft complete — review analysis below</span>
            )}
          </div>
          <div className="text-[11px] text-[#93A4BD] hidden sm:block truncate max-w-md">
            {format.strategicTakeaway}
          </div>
        </div>
        <div className="flex items-center gap-1.5 min-w-max">
          {format.steps.map((step, idx) => {
            const action = actions[idx];
            const isCurrent = idx === actions.length;
            const b = action ? BRAWLERS_BY_ID[action.brawlerId] : null;
            return (
              <div
                key={step.stepIndex}
                className={`px-2.5 py-2 rounded-lg border text-center min-w-[82px] flex flex-col items-center gap-1 transition-colors ${
                  isCurrent
                    ? step.side === 'blue'
                      ? 'bg-[#3B82F6]/20 border-[#3B82F6] text-[#BFDBFE]'
                      : 'bg-[#EF4444]/20 border-[#EF4444] text-[#FECACA]'
                    : action
                    ? 'bg-[#0D1320] border-[#2C3E5C] text-[#E6ECF5]'
                    : 'bg-[#0B0F17] border-[#1A2436] text-[#6B7D99]'
                }`}
              >
                <div className="text-[10px] font-medium whitespace-nowrap">
                  {step.side === 'blue' ? 'Blue' : 'Red'} {step.slotLabel}
                </div>
                {b ? (
                  <BrawlerPortrait brawlerId={b.id} size="xs" banned={step.type === 'ban'} />
                ) : (
                  <div className="w-9 h-9 rounded-lg border border-dashed border-[#243247] bg-[#0B0F17]/60 flex items-center justify-center text-[10px] text-[#5B6D88]">
                    {step.type === 'ban' ? 'Ban' : 'Pick'}
                  </div>
                )}
                <div className={`text-[10px] font-semibold truncate max-w-[74px] ${step.type === 'ban' && b ? 'line-through text-[#93A4BD]' : ''}`}>
                  {b ? b.name : step.type === 'ban' ? 'Open ban' : 'Open pick'}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Arena Stage: Blue | Map | Red */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Blue Team Board */}
        <div className="lg:col-span-4 rounded-xl bg-[#111826] border border-[#3B82F6]/35 p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#233044] pb-2">
              <h2 className="font-display text-xl font-semibold text-[#93C5FD]">Blue Team</h2>
              <span className="text-xs text-[#93A4BD]">First Pick side</span>
            </div>

            {format.bansPerTeam > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] text-[#93A4BD]">Bans</div>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: format.bansPerTeam }).map((_, idx) => (
                    <BrawlerPortrait
                      key={idx}
                      brawlerId={derived.bansBlue[idx] ?? ''}
                      size="xs"
                      banned={Boolean(derived.bansBlue[idx])}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-[11px] text-[#93A4BD]">Picks</div>
              {[0, 1, 2].map((slot) => {
                const id = derived.bluePicks[slot];
                const b = id ? BRAWLERS_BY_ID[id] : null;
                return (
                  <div
                    key={slot}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#0D1320] border border-[#233044]"
                  >
                    <BrawlerPortrait brawlerId={id ?? ''} size="sm" showName={Boolean(id)} />
                    {b ? (
                      <span className="text-[11px] text-[#93A4BD] shrink-0">{b.rangeBand}</span>
                    ) : (
                      <span className="text-xs text-[#5B6D88]">Slot {slot + 1} empty</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#233044] text-xs">
            <div>
              <div className="text-emerald-300 font-medium mb-1">Emerging strengths</div>
              <p className="text-[#C7D2E3] leading-relaxed">{liveEval.blueStrengths[0]}</p>
            </div>
            <div>
              <div className="text-amber-300 font-medium mb-1">Watch out for</div>
              <p className="text-[#C7D2E3] leading-relaxed">{liveEval.blueWeaknesses[0]}</p>
            </div>
          </div>
        </div>

        {/* Center Map Schematic */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-4">
          <TacticalMapCanvas mapId={activeMap.id} showLaneSelector />
          <div className="rounded-xl bg-[#111826] border border-[#233044] p-4 space-y-2.5 text-xs">
            <div className="font-semibold text-[#E6ECF5] flex items-center justify-between gap-2">
              <span>Live Tactical Comparison</span>
              <span className={`text-[10px] font-medium ${lanesComplete ? 'text-emerald-300' : 'text-amber-300'}`}>
                {lanesComplete ? 'Lanes assigned' : 'Lane analysis provisional'}
              </span>
            </div>
            {[
              liveEval.mapSuitability,
              liveEval.teamComposition,
              liveEval.controlPotential,
              liveEval.damageProfile,
            ].map((dim) => (
              <div key={dim.id} className="space-y-1">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[#93A4BD]">{dim.label}</span>
                  <span className="font-mono tabular-nums text-[#C7D2E3]">
                    <span className="text-[#60A5FA]">{dim.blueScore}</span> vs{' '}
                    <span className="text-[#F87171]">{dim.redScore}</span>
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-1 h-1.5">
                  <div className="bg-[#0B0F17] rounded-l overflow-hidden flex justify-end">
                    <div className="bg-[#3B82F6] h-full" style={{ width: `${dim.blueScore}%` }} />
                  </div>
                  <div className="bg-[#0B0F17] rounded-r overflow-hidden">
                    <div className="bg-[#EF4444] h-full" style={{ width: `${dim.redScore}%` }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Red Team Board */}
        <div className="lg:col-span-4 rounded-xl bg-[#111826] border border-[#EF4444]/35 p-4 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#233044] pb-2">
              <h2 className="font-display text-xl font-semibold text-[#FCA5A5]">Red Team</h2>
              <span className="text-xs text-[#93A4BD]">Last Pick side</span>
            </div>

            {format.bansPerTeam > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] text-[#93A4BD]">Bans</div>
                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: format.bansPerTeam }).map((_, idx) => (
                    <BrawlerPortrait
                      key={idx}
                      brawlerId={derived.bansRed[idx] ?? ''}
                      size="xs"
                      banned={Boolean(derived.bansRed[idx])}
                    />
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2">
              <div className="text-[11px] text-[#93A4BD]">Picks</div>
              {[0, 1, 2].map((slot) => {
                const id = derived.redPicks[slot];
                const b = id ? BRAWLERS_BY_ID[id] : null;
                return (
                  <div
                    key={slot}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#0D1320] border border-[#233044]"
                  >
                    <BrawlerPortrait brawlerId={id ?? ''} size="sm" showName={Boolean(id)} />
                    {b ? (
                      <span className="text-[11px] text-[#93A4BD] shrink-0">{b.rangeBand}</span>
                    ) : (
                      <span className="text-xs text-[#5B6D88]">Slot {slot + 1} empty</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 pt-3 border-t border-[#233044] text-xs">
            <div>
              <div className="text-emerald-300 font-medium mb-1">Emerging strengths</div>
              <p className="text-[#C7D2E3] leading-relaxed">{liveEval.redStrengths[0]}</p>
            </div>
            <div>
              <div className="text-amber-300 font-medium mb-1">Watch out for</div>
              <p className="text-[#C7D2E3] leading-relaxed">{liveEval.redWeaknesses[0]}</p>
            </div>
          </div>
        </div>
      </div>

      {selectionError && (
        <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-950/25 px-4 py-3 text-sm text-rose-200">
          {selectionError}
        </div>
      )}

      {/* Picker OR Complete State */}
      {!isComplete && currentStep ? (
        <BrawlerPicker
          disabledIds={allUsedIds}
          onSelect={handleSelectBrawler}
          title={`${currentStep.pickOrderLabel} — Choose Brawler to ${currentStep.type === 'ban' ? 'Ban' : 'Pick'}`}
        />
      ) : (
        <div className="rounded-xl bg-[#111826] border border-emerald-500/40 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-2xl font-semibold text-emerald-300">Draft Complete</h3>
            <p className="text-sm text-[#C7D2E3] mt-1">
              Open full 11-dimension analysis to inspect lane matchups, synergies, counter links, and conditional win conditions.
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onAnalyzeDraft({
                mapId: activeMap.id,
                bluePicks: derived.bluePicks,
                redPicks: derived.redPicks,
                bansBlue: derived.bansBlue,
                bansRed: derived.bansRed,
                laneAssignments: activeLaneAssignments,
              })
            }
            className="px-5 py-2.5 rounded-lg bg-[#E5A93C] hover:bg-[#F0BC56] text-[#0B0F17] text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Inspect Full Analysis
          </button>
        </div>
      )}

      {/* Per-Pick Educational Debrief */}
      {lastExplanation && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#111826] border border-[#233044] space-y-1.5">
              <div className="font-semibold text-[#E6ECF5]">Threats addressed</div>
              {lastExplanation.threatsAddressed.map((t, idx) => (
                <div key={idx} className="text-[#C7D2E3] leading-relaxed">• {t}</div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-[#111826] border border-[#233044] space-y-1.5">
              <div className="font-semibold text-amber-300">Weaknesses introduced</div>
              {lastExplanation.weaknessesIntroduced.map((w, idx) => (
                <div key={idx} className="text-[#C7D2E3] leading-relaxed">• {w}</div>
              ))}
            </div>
            <div className="p-4 rounded-xl bg-[#111826] border border-[#233044] space-y-1.5">
              <div className="font-semibold text-rose-300">Who can punish this pick</div>
              {lastExplanation.punishedBy.length ? (
                lastExplanation.punishedBy.map((p, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-[#C7D2E3]">
                    <BrawlerPortrait brawlerId={p.brawlerId} size="xs" />
                    <span className="leading-snug">{p.reason}</span>
                  </div>
                ))
              ) : (
                <div className="text-[#93A4BD]">No obvious remaining hard counters identified in this pool.</div>
              )}
            </div>
          </div>

          <FeedbackPanel
            feedback={lastExplanation.feedback}
            title={`Pick Debrief · ${BRAWLERS_BY_ID[lastExplanation.brawlerId]?.name} (${lastExplanation.fitLabel})`}
          />
        </div>
      )}
    </div>
  );
};
