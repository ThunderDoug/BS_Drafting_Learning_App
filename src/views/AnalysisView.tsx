import React, { useMemo, useState } from 'react';
import { BRAWLERS_BY_ID } from '../data/brawlers';
import { CLEAN_MAPS, MAPS_BY_ID } from '../data/maps';
import { GAME_MODES } from '../data/taxonomy';
import { evaluateDraft } from '../engine/draftEvaluator';
import { BrawlerPortrait } from '../components/BrawlerPortrait';
import { BrawlerPicker } from '../components/BrawlerPickerModal';
import { TacticalMapCanvas } from '../components/TacticalMapCanvas';
import { LaneAssignmentEditor } from '../components/LaneAssignmentEditor';
import {
  LANE_LABELS,
  createEmptyLaneAssignments,
  removeBrawlerFromLanes,
} from '../engine/lanes';
import { LaneAssignments } from '../types/domain';

interface AnalysisSeed {
  mapId: string;
  bluePicks: string[];
  redPicks: string[];
  bansBlue?: string[];
  bansRed?: string[];
  laneAssignments?: LaneAssignments;
}

interface AnalysisViewProps {
  initialDraft?: AnalysisSeed | null;
}

const CASE_STUDIES: { id: string; label: string; seed: AnalysisSeed }[] = [
  {
    id: 'cs-1',
    label: 'Gem Grab · Control vs Sustain',
    seed: {
      mapId: 'hard-rock-mine',
      bluePicks: ['gene', 'spike', 'sandy'],
      redPicks: ['rosa', 'poco', 'emz'],
      laneAssignments: {
        blue: { left: 'spike', mid: 'gene', right: 'sandy' },
        red: { left: 'rosa', mid: 'poco', right: 'emz' },
      },
    },
  },
  {
    id: 'cs-2',
    label: 'Heist · Range Siege vs Base Race',
    seed: {
      mapId: 'safe-zone',
      bluePicks: ['belle', 'brock', 'colette'],
      redPicks: ['colt', 'edgar', 'byron'],
      laneAssignments: {
        blue: { left: 'brock', mid: 'belle', right: 'colette' },
        red: { left: 'edgar', mid: 'colt', right: 'byron' },
      },
    },
  },
  {
    id: 'cs-3',
    label: 'Knockout · Wall-Break vs Throwers',
    seed: {
      mapId: 'belles-rock',
      bluePicks: ['piper', 'brock', 'buster'],
      redPicks: ['sprout', 'barley', 'belle'],
      laneAssignments: {
        blue: { left: 'brock', mid: 'piper', right: 'buster' },
        red: { left: 'sprout', mid: 'barley', right: 'belle' },
      },
    },
  },
];

export const AnalysisView: React.FC<AnalysisViewProps> = ({ initialDraft }) => {
  const defaultSeed = initialDraft ?? CASE_STUDIES[0].seed;
  const [mapId, setMapId] = useState<string>(defaultSeed.mapId);
  const [bluePicks, setBluePicks] = useState<string[]>(defaultSeed.bluePicks);
  const [redPicks, setRedPicks] = useState<string[]>(defaultSeed.redPicks);
  const [laneAssignments, setLaneAssignments] = useState<LaneAssignments>(
    () => defaultSeed.laneAssignments ?? createEmptyLaneAssignments()
  );
  const [editingSlot, setEditingSlot] = useState<{ side: 'blue' | 'red'; idx: number } | null>(null);

  const map = MAPS_BY_ID[mapId] ?? CLEAN_MAPS[0];
  const evaluation = useMemo(
    () => evaluateDraft(map.id, bluePicks, redPicks, laneAssignments),
    [map.id, bluePicks, redPicks, laneAssignments]
  );

  const loadSeed = (seed: AnalysisSeed) => {
    setMapId(seed.mapId);
    setBluePicks([...seed.bluePicks]);
    setRedPicks([...seed.redPicks]);
    setLaneAssignments(seed.laneAssignments ?? createEmptyLaneAssignments());
    setEditingSlot(null);
  };

  const handleAssign = (brawlerId: string) => {
    if (!editingSlot) return;
    const side = editingSlot.side;
    const picks = side === 'blue' ? bluePicks : redPicks;
    const previousId = picks[editingSlot.idx];
    const next = [...picks];
    next[editingSlot.idx] = brawlerId;
    if (side === 'blue') setBluePicks(next);
    else setRedPicks(next);
    if (previousId) {
      setLaneAssignments((current) => removeBrawlerFromLanes(current, side, previousId));
    }
    setEditingSlot(null);
  };

  const allUsed = [...bluePicks, ...redPicks];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#233044] pb-5">
        <div className="space-y-1">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Draft Analysis Workbench
          </h1>
          <p className="text-sm text-[#93A4BD] max-w-[65ch]">
            Inspect any 3v3 matchup across eleven structural dimensions. Click any team slot to swap a Brawler and watch synergies, lane matchups, and win conditions shift live.
          </p>
        </div>

        <select
          value={map.id}
          onChange={(e) => setMapId(e.target.value)}
          className="px-3 py-2 rounded-lg bg-[#111826] border border-[#233044] text-sm text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none shrink-0"
          aria-label="Select analysis map"
        >
          {CLEAN_MAPS.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({GAME_MODES[m.modeId].name})
            </option>
          ))}
        </select>
      </div>

      {/* Case Studies bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-[#93A4BD] mr-1">Load example:</span>
        {CASE_STUDIES.map((cs) => (
          <button
            key={cs.id}
            type="button"
            onClick={() => loadSeed(cs.seed)}
            className="px-3 py-1.5 rounded-md bg-[#111826] hover:bg-[#192438] border border-[#233044] text-xs font-medium text-[#C7D2E3] hover:text-[#E6ECF5] cursor-pointer whitespace-nowrap shrink-0"
          >
            {cs.label}
          </button>
        ))}
      </div>

      {/* Teams + Map Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-4 rounded-xl bg-[#111826] border border-[#3B82F6]/35 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#93C5FD]">Blue Team</h2>
            <span className="text-[11px] text-[#93A4BD]">Click slot to edit</span>
          </div>
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setEditingSlot({ side: 'blue', idx })}
              className="w-full flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0D1320] border border-[#233044] hover:border-[#3B82F6] transition-colors cursor-pointer text-left"
            >
              <BrawlerPortrait
                brawlerId={bluePicks[idx] ?? ''}
                size="sm"
                showName={Boolean(bluePicks[idx])}
              />
              <span className="text-xs text-[#93A4BD]">{bluePicks[idx] ? 'Swap' : 'Assign'}</span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-4">
          <TacticalMapCanvas mapId={map.id} compact showLaneSelector />
        </div>

        <div className="lg:col-span-4 rounded-xl bg-[#111826] border border-[#EF4444]/35 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#FCA5A5]">Red Team</h2>
            <span className="text-[11px] text-[#93A4BD]">Click slot to edit</span>
          </div>
          {[0, 1, 2].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setEditingSlot({ side: 'red', idx })}
              className="w-full flex items-center justify-between gap-2 p-2.5 rounded-lg bg-[#0D1320] border border-[#233044] hover:border-[#EF4444] transition-colors cursor-pointer text-left"
            >
              <BrawlerPortrait
                brawlerId={redPicks[idx] ?? ''}
                size="sm"
                showName={Boolean(redPicks[idx])}
              />
              <span className="text-xs text-[#93A4BD]">{redPicks[idx] ? 'Swap' : 'Assign'}</span>
            </button>
          ))}
        </div>
      </div>

      <LaneAssignmentEditor
        bluePicks={bluePicks}
        redPicks={redPicks}
        assignments={laneAssignments}
        onChange={setLaneAssignments}
      />

      {editingSlot && (
        <BrawlerPicker
          disabledIds={allUsed}
          onSelect={handleAssign}
          onClose={() => setEditingSlot(null)}
          title={`Replace ${editingSlot.side === 'blue' ? 'Blue' : 'Red'} Slot ${editingSlot.idx + 1}`}
        />
      )}

      {/* Conditional Win Conditions (NEVER claims guaranteed winner!) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-xl bg-[#111826] border border-[#3B82F6]/35 p-5 space-y-2.5">
          <h3 className="font-display text-xl font-semibold text-[#93C5FD]">
            Blue Team Win Conditions
          </h3>
          <ul className="space-y-2 text-sm text-[#D5DFEC] leading-relaxed">
            {evaluation.blueWinConditions.map((w, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-[#60A5FA] shrink-0">→</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-[#233044] text-xs text-[#93A4BD]">
            Strengths: {evaluation.blueStrengths.join(' · ')}
          </div>
        </div>

        <div className="rounded-xl bg-[#111826] border border-[#EF4444]/35 p-5 space-y-2.5">
          <h3 className="font-display text-xl font-semibold text-[#FCA5A5]">
            Red Team Win Conditions
          </h3>
          <ul className="space-y-2 text-sm text-[#D5DFEC] leading-relaxed">
            {evaluation.redWinConditions.map((w, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-[#F87171] shrink-0">→</span>
                <span>{w}</span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t border-[#233044] text-xs text-[#93A4BD]">
            Strengths: {evaluation.redStrengths.join(' · ')}
          </div>
        </div>
      </div>

      {/* 11 Evaluation Dimensions */}
      <section className="rounded-xl bg-[#111826] border border-[#233044] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#E6ECF5]">
            11-Dimension Tactical Evaluation
          </h2>
          <div className="flex items-center gap-4 text-xs">
            <span className="flex items-center gap-1.5 text-[#93C5FD]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#3B82F6]" /> Blue Team
            </span>
            <span className="flex items-center gap-1.5 text-[#FCA5A5]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#EF4444]" /> Red Team
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
          {evaluation.dimensionsList.map((dim) => (
            <div key={dim.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-[#E6ECF5]">{dim.label}</span>
                <span className="text-xs font-mono tabular-nums">
                  <span className="text-[#60A5FA]">{dim.blueScore}</span>
                  <span className="text-[#5B6D88] mx-1.5">/</span>
                  <span className="text-[#F87171]">{dim.redScore}</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 h-2">
                <div className="bg-[#0B0F17] rounded-l overflow-hidden flex justify-end">
                  <div className="bg-[#3B82F6] h-full" style={{ width: `${dim.blueScore}%` }} />
                </div>
                <div className="bg-[#0B0F17] rounded-r overflow-hidden">
                  <div className="bg-[#EF4444] h-full" style={{ width: `${dim.redScore}%` }} />
                </div>
              </div>
              <p className="text-xs text-[#93A4BD] leading-relaxed">{dim.summary}</p>
              <div className="flex flex-wrap gap-2 text-[10px]">
                <span className="px-2 py-0.5 rounded bg-[#0D1320] border border-[#233044] text-[#C7D2E3] capitalize">
                  {dim.confidence} confidence
                </span>
                {dim.provisional && (
                  <span className="px-2 py-0.5 rounded bg-amber-950/30 border border-amber-500/35 text-amber-300">
                    Provisional
                  </span>
                )}
              </div>
              <details className="text-xs rounded-lg bg-[#0D1320] border border-[#233044] p-2.5">
                <summary className="cursor-pointer text-[#93A4BD]">Score factors and missing information</summary>
                <div className="mt-2 space-y-2">
                  {dim.factors.map((f, index) => (
                    <div key={`${f.label}-${index}`} className="space-y-0.5">
                      <div className="font-medium text-[#D5DFEC]">
                        {f.label}{' '}
                        <span className="font-mono text-[#93A4BD]">
                          Blue {f.blueContribution >= 0 ? '+' : ''}{f.blueContribution} · Red {f.redContribution >= 0 ? '+' : ''}{f.redContribution}
                        </span>
                      </div>
                      <p className="text-[#93A4BD] leading-relaxed">{f.explanation}</p>
                    </div>
                  ))}
                  {dim.missingInformation.length > 0 && (
                    <ul className="list-disc pl-4 text-amber-200/80 space-y-1">
                      {dim.missingInformation.map((item, index) => <li key={index}>{item}</li>)}
                    </ul>
                  )}
                </div>
              </details>
            </div>
          ))}
        </div>
      </section>

      {/* Lane Matchups & Counter/Synergy Links */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-3">
          <h3 className="font-display text-xl font-semibold text-[#E6ECF5]">Lane-by-Lane Pairings</h3>
          <div className="space-y-2.5">
            {evaluation.lanePairings.map((lp) => (
              <div key={lp.lane} className="p-3.5 rounded-lg bg-[#0D1320] border border-[#233044] space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#E6ECF5]">{LANE_LABELS[lp.lane]}</span>
                  <span
                    className={`text-xs font-medium ${
                      lp.edge === 'blue'
                        ? 'text-[#60A5FA]'
                        : lp.edge === 'red'
                        ? 'text-[#F87171]'
                        : 'text-[#93A4BD]'
                    }`}
                  >
                    {lp.assessment === 'favorable'
                      ? 'Blue favorable'
                      : lp.assessment === 'unfavorable'
                      ? 'Blue unfavorable / Red favorable'
                      : lp.assessment === 'conditional'
                      ? 'Conditional matchup'
                      : 'Lane unassigned'}{lp.provisional ? ' · provisional' : ''}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <BrawlerPortrait brawlerId={lp.blueId ?? ''} size="xs" />
                  <span className="text-[11px] text-[#6B7D99]">vs</span>
                  <BrawlerPortrait brawlerId={lp.redId ?? ''} size="xs" />
                  <p className="text-xs text-[#C7D2E3] ml-1 leading-snug">{lp.explanation}</p>
                </div>
                <details className="text-[11px] text-[#93A4BD]">
                  <summary className="cursor-pointer">Why this matchup?</summary>
                  <ul className="mt-1.5 space-y-1 pl-4 list-disc">
                    {lp.factors.map((f, index) => (
                      <li key={index}>{f.label} ({f.contribution >= 0 ? '+' : ''}{f.contribution}): {f.explanation}</li>
                    ))}
                  </ul>
                  <div className="mt-1 capitalize">Confidence: {lp.confidence}</div>
                </details>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl bg-[#111826] border border-[#233044] p-5 space-y-4">
          <h3 className="font-display text-xl font-semibold text-[#E6ECF5]">
            Synergies & Counter Relationships
          </h3>

          <div className="space-y-2 text-xs">
            <div className="font-semibold text-[#FCD34D]">Conditional counter relationships</div>
            {evaluation.counterLinks.length ? (
              evaluation.counterLinks.map((cl, i) => (
                <div key={i} className="p-2.5 rounded-lg bg-[#0D1320] border border-[#233044] text-[#D5DFEC]">
                  <span className={cl.winnerSide === 'blue' ? 'text-[#60A5FA] font-semibold' : 'text-[#F87171] font-semibold'}>
                    {BRAWLERS_BY_ID[cl.winner]?.name}
                  </span>{' '}
                  pressures{' '}
                  <span className="font-semibold">{BRAWLERS_BY_ID[cl.loser]?.name}</span>: {cl.reason}
                  <div className="mt-1 text-[11px] text-[#93A4BD]">
                    {cl.kind} · {cl.confidence} confidence · {cl.condition}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-[#93A4BD]">No one-sided established counter links detected between these rosters.</div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-2 border-t border-[#233044]">
            <div className="space-y-1.5">
              <div className="font-semibold text-[#93C5FD]">Blue synergies</div>
              {evaluation.blueSynergiesFound.length ? (
                evaluation.blueSynergiesFound.map((s, i) => (
                  <div key={i} className="text-[#C7D2E3] leading-snug">
                    <strong>{BRAWLERS_BY_ID[s.a]?.name} + {BRAWLERS_BY_ID[s.b]?.name}:</strong> {s.reason}
                  </div>
                ))
              ) : (
                <div className="text-[#93A4BD]">No explicit signature duo listed; evaluate spacing & role fit.</div>
              )}
            </div>
            <div className="space-y-1.5">
              <div className="font-semibold text-[#FCA5A5]">Red synergies</div>
              {evaluation.redSynergiesFound.length ? (
                evaluation.redSynergiesFound.map((s, i) => (
                  <div key={i} className="text-[#C7D2E3] leading-snug">
                    <strong>{BRAWLERS_BY_ID[s.a]?.name} + {BRAWLERS_BY_ID[s.b]?.name}:</strong> {s.reason}
                  </div>
                ))
              ) : (
                <div className="text-[#93A4BD]">No explicit signature duo listed; evaluate spacing & role fit.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Transparency Note */}
      <p className="text-xs text-[#93A4BD] rounded-xl bg-[#0E1522] border border-[#233044] px-4 py-3 leading-relaxed">
        <strong className="text-[#C7D2E3]">Methodology & data note: </strong>
        {evaluation.dataUncertaintyNote}
      </p>
    </div>
  );
};
