import { LaneAssignments, LaneId, TeamSide } from '../types/domain';

export const LANE_IDS: LaneId[] = ['left', 'mid', 'right'];

export const LANE_LABELS: Record<LaneId, string> = {
  left: 'Left lane',
  mid: 'Mid lane',
  right: 'Right lane',
};

export function createEmptyLaneAssignments(): LaneAssignments {
  return { blue: {}, red: {} };
}

export function getAssignedBrawler(
  assignments: LaneAssignments | undefined,
  side: TeamSide,
  lane: LaneId
): string | undefined {
  return assignments?.[side][lane];
}

export function getLaneForBrawler(
  assignments: LaneAssignments,
  side: TeamSide,
  brawlerId: string
): LaneId | undefined {
  return LANE_IDS.find((lane) => assignments[side][lane] === brawlerId);
}

/**
 * Remove assignments for picks that no longer exist and assignments that are
 * duplicated or unknown. This is used for live draft state, not as a migration
 * that silently discards persisted user data.
 */
export function pruneLaneAssignments(
  assignments: LaneAssignments,
  bluePicks: string[],
  redPicks: string[]
): LaneAssignments {
  const next = createEmptyLaneAssignments();
  const picksBySide: Record<TeamSide, string[]> = { blue: bluePicks, red: redPicks };

  for (const side of ['blue', 'red'] as const) {
    const validIds = new Set(picksBySide[side]);
    const used = new Set<string>();
    for (const lane of LANE_IDS) {
      const id = assignments[side][lane];
      if (!id || !validIds.has(id) || used.has(id)) continue;
      next[side][lane] = id;
      used.add(id);
    }
  }
  return next;
}

export function removeBrawlerFromLanes(
  assignments: LaneAssignments,
  side: TeamSide,
  brawlerId: string
): LaneAssignments {
  const next: LaneAssignments = {
    blue: { ...assignments.blue },
    red: { ...assignments.red },
  };
  for (const lane of LANE_IDS) {
    if (next[side][lane] === brawlerId) delete next[side][lane];
  }
  return next;
}

/**
 * Assign a Brawler explicitly. Moving into an occupied lane swaps the two
 * Brawlers when possible; otherwise the previous occupant becomes unassigned.
 * No function in this module infers a lane from array position or pick order.
 */
export function assignBrawlerToLane(
  assignments: LaneAssignments,
  side: TeamSide,
  brawlerId: string,
  lane: LaneId
): LaneAssignments {
  const next: LaneAssignments = {
    blue: { ...assignments.blue },
    red: { ...assignments.red },
  };
  const sourceLane = getLaneForBrawler(next, side, brawlerId);
  const targetOccupant = next[side][lane];

  if (sourceLane === lane) return next;

  if (sourceLane) {
    if (targetOccupant) {
      next[side][sourceLane] = targetOccupant;
    } else {
      delete next[side][sourceLane];
    }
  } else if (targetOccupant) {
    // The displaced Brawler remains selected but must be assigned again.
    delete next[side][lane];
  }

  next[side][lane] = brawlerId;
  return next;
}

export function isLaneAssignmentComplete(
  assignments: LaneAssignments | undefined,
  bluePicks: string[],
  redPicks: string[]
): boolean {
  if (!assignments) return false;

  for (const [side, picks] of [
    ['blue', bluePicks],
    ['red', redPicks],
  ] as const) {
    const assignedIds = LANE_IDS.map((lane) => assignments[side][lane]).filter(
      (id): id is string => Boolean(id)
    );
    if (new Set(assignedIds).size !== assignedIds.length) return false;
    if (picks.some((id) => !assignedIds.includes(id))) return false;
    if (assignedIds.some((id) => !picks.includes(id))) return false;
  }
  return true;
}

export function countAssignedLanes(
  assignments: LaneAssignments | undefined,
  side: TeamSide
): number {
  if (!assignments) return 0;
  return LANE_IDS.filter((lane) => Boolean(assignments[side][lane])).length;
}
