import React from 'react';
import { Info } from 'lucide-react';
import { BRAWLERS_BY_ID } from '../data/brawlers';
import { LaneAssignments, LaneId, TeamSide } from '../types/domain';
import {
  LANE_IDS,
  LANE_LABELS,
  assignBrawlerToLane,
  isLaneAssignmentComplete,
  removeBrawlerFromLanes,
} from '../engine/lanes';

interface LaneAssignmentEditorProps {
  bluePicks: string[];
  redPicks: string[];
  assignments: LaneAssignments;
  onChange: (assignments: LaneAssignments) => void;
  title?: string;
  compact?: boolean;
}

const selectClass =
  'w-full px-2.5 py-2 rounded-lg bg-[#0B0F17] border border-[#233044] text-xs text-[#E6ECF5] focus:border-[#E5A93C] focus:outline-none disabled:opacity-50';

export const LaneAssignmentEditor: React.FC<LaneAssignmentEditorProps> = ({
  bluePicks,
  redPicks,
  assignments,
  onChange,
  title = 'Explicit lane assignments',
  compact = false,
}) => {
  const complete = isLaneAssignmentComplete(assignments, bluePicks, redPicks);
  const picksBySide: Record<TeamSide, string[]> = { blue: bluePicks, red: redPicks };

  const update = (side: TeamSide, lane: LaneId, brawlerId: string) => {
    const next = brawlerId
      ? assignBrawlerToLane(assignments, side, brawlerId, lane)
      : removeBrawlerFromLanes(assignments, side, assignments[side][lane] ?? '');
    onChange(next);
  };

  return (
    <section
      className={`rounded-xl bg-[#111826] border border-[#233044] ${compact ? 'p-4' : 'p-5'} space-y-4`}
      aria-label="Lane assignment editor"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-xl font-semibold text-[#E6ECF5]">{title}</h3>
          <p className="text-xs text-[#93A4BD] mt-1">
            Assign each selected Brawler yourself. Draft order is never used as a lane fallback.
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
            complete
              ? 'bg-emerald-950/25 border-emerald-500/40 text-emerald-300'
              : 'bg-amber-950/25 border-amber-500/40 text-amber-300'
          }`}
        >
          {complete ? 'Assignments complete' : 'Analysis provisional'}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {LANE_IDS.map((lane) => (
          <div key={lane} className="rounded-lg bg-[#0D1320] border border-[#233044] p-3 space-y-2.5">
            <div className="text-xs font-semibold text-[#FCD34D]">{LANE_LABELS[lane]}</div>
            {(['blue', 'red'] as const).map((side) => (
              <label key={side} className="block space-y-1">
                <span className={`text-[11px] font-medium ${side === 'blue' ? 'text-[#93C5FD]' : 'text-[#FCA5A5]'}`}>
                  {side === 'blue' ? 'Blue' : 'Red'}
                </span>
                <select
                  aria-label={`${side === 'blue' ? 'Blue' : 'Red'} ${LANE_LABELS[lane]}`}
                  value={assignments[side][lane] ?? ''}
                  disabled={picksBySide[side].length === 0}
                  onChange={(event) => update(side, lane, event.target.value)}
                  className={selectClass}
                >
                  <option value="">Unassigned</option>
                  {picksBySide[side].map((id) => (
                    <option key={id} value={id}>
                      {BRAWLERS_BY_ID[id]?.name ?? id}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        ))}
      </div>

      {!complete && (
        <div className="flex gap-2 items-start text-xs text-amber-200/90 leading-relaxed">
          <Info className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Every selected Brawler needs a lane for a complete matchup analysis. You can change these
            assignments after the draft; incomplete or missing lanes will remain explicitly provisional.
          </span>
        </div>
      )}
    </section>
  );
};
