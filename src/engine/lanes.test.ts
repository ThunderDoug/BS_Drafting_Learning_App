import { describe, expect, it } from 'vitest';
import { evaluateDraft } from './draftEvaluator';
import {
  assignBrawlerToLane,
  createEmptyLaneAssignments,
  isLaneAssignmentComplete,
  pruneLaneAssignments,
} from './lanes';

const bluePicks = ['piper', 'gene', 'sandy'];
const redPicks = ['rosa', 'poco', 'emz'];

describe('explicit lane assignments', () => {
  it('assigns and edits lanes without using pick order', () => {
    let assignments = createEmptyLaneAssignments();
    assignments = assignBrawlerToLane(assignments, 'blue', 'piper', 'left');
    assignments = assignBrawlerToLane(assignments, 'blue', 'gene', 'mid');
    assignments = assignBrawlerToLane(assignments, 'blue', 'sandy', 'right');
    assignments = assignBrawlerToLane(assignments, 'red', 'rosa', 'left');
    assignments = assignBrawlerToLane(assignments, 'red', 'poco', 'mid');
    assignments = assignBrawlerToLane(assignments, 'red', 'emz', 'right');

    expect(assignments.blue.left).toBe('piper');
    expect(isLaneAssignmentComplete(assignments, bluePicks, redPicks)).toBe(true);

    assignments = assignBrawlerToLane(assignments, 'blue', 'piper', 'mid');
    expect(assignments.blue.mid).toBe('piper');
    expect(assignments.blue.left).toBe('gene');
    expect(isLaneAssignmentComplete(assignments, bluePicks, redPicks)).toBe(true);
  });

  it('does not silently duplicate a Brawler when a lane is occupied', () => {
    let assignments = createEmptyLaneAssignments();
    assignments = assignBrawlerToLane(assignments, 'blue', 'piper', 'left');
    assignments = assignBrawlerToLane(assignments, 'blue', 'gene', 'left');
    expect(assignments.blue.left).toBe('gene');
    expect(assignments.blue.left === 'piper').toBe(false);
    expect(isLaneAssignmentComplete(assignments, bluePicks, redPicks)).toBe(false);
  });

  it('prunes only live assignments for removed picks', () => {
    let assignments = createEmptyLaneAssignments();
    assignments = assignBrawlerToLane(assignments, 'blue', 'piper', 'left');
    assignments = assignBrawlerToLane(assignments, 'blue', 'gene', 'mid');
    const pruned = pruneLaneAssignments(assignments, ['gene'], redPicks);
    expect(pruned.blue.left).toBeUndefined();
    expect(pruned.blue.mid).toBe('gene');
  });

  it('marks evaluation provisional and never infers lanes from arrays', () => {
    const evaluation = evaluateDraft('hard-rock-mine', bluePicks, redPicks);
    expect(evaluation.analysisStatus).toBe('provisional');
    expect(evaluation.laneAssignmentsComplete).toBe(false);
    expect(evaluation.laneMatchups.provisional).toBe(true);
    for (const pairing of evaluation.lanePairings) {
      expect(pairing.blueId).toBeUndefined();
      expect(pairing.redId).toBeUndefined();
      expect(pairing.assessment).toBe('unassigned');
    }
  });

  it('uses the actual assignment when it differs from pick order', () => {
    const assignments = {
      blue: { left: 'sandy', mid: 'piper', right: 'gene' },
      red: { left: 'emz', mid: 'rosa', right: 'poco' },
    };
    const evaluation = evaluateDraft('hard-rock-mine', bluePicks, redPicks, assignments);
    expect(evaluation.analysisStatus).toBe('complete');
    expect(evaluation.lanePairings.find((pair) => pair.lane === 'left')?.blueId).toBe('sandy');
    expect(evaluation.lanePairings.find((pair) => pair.lane === 'mid')?.blueId).toBe('piper');
    expect(evaluation.lanePairings.find((pair) => pair.lane === 'right')?.blueId).toBe('gene');
  });
});
