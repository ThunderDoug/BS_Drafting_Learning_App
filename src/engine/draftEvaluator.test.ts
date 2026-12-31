import { describe, expect, it } from 'vitest';
import { evaluateDraft } from './draftEvaluator';

const blue = ['piper', 'gene', 'sandy'];
const red = ['rosa', 'poco', 'emz'];
const assignments = {
  blue: { left: 'sandy', mid: 'piper', right: 'gene' },
  red: { left: 'emz', mid: 'rosa', right: 'poco' },
};

describe('draft evaluation transparency and context', () => {
  it('is deterministic and exposes factors, missing information, and confidence', () => {
    const first = evaluateDraft('hard-rock-mine', blue, red, assignments);
    const second = evaluateDraft('hard-rock-mine', blue, red, assignments);
    expect(first).toEqual(second);
    expect(first.dimensionsList.length).toBe(11);
    for (const dimension of first.dimensionsList) {
      expect(dimension.factors.length).toBeGreaterThan(0);
      expect(dimension.missingInformation.length).toBeGreaterThan(0);
      expect(['low', 'moderate', 'high']).toContain(dimension.confidence);
      const blueTotal = dimension.factors.reduce((sum, item) => sum + item.blueContribution, 0);
      const redTotal = dimension.factors.reduce((sum, item) => sum + item.redContribution, 0);
      expect(dimension.blueScore).toBeCloseTo(50 + blueTotal, 5);
      expect(dimension.redScore).toBeCloseTo(50 + redTotal, 5);
    }
  });

  it('does not award a synergy bonus outside its relevant mode/map context', () => {
    const evaluation = evaluateDraft('hard-rock-mine', ['piper', 'byron', 'sandy'], red, {
      blue: { left: 'sandy', mid: 'piper', right: 'byron' },
      red: { left: 'emz', mid: 'rosa', right: 'poco' },
    });
    const pair = evaluation.blueSynergiesFound.find(
      (item) => [item.a, item.b].sort().join('|') === ['byron', 'piper'].sort().join('|')
    );
    expect(pair).toBeDefined();
    expect(pair?.mapRelevant).toBe(false);
    expect(pair?.contribution).toBe(0);
  });

  it('marks incomplete lane data as provisional and does not invent a matchup', () => {
    const evaluation = evaluateDraft('hard-rock-mine', blue, red, {
      blue: { left: 'sandy' },
      red: {},
    });
    expect(evaluation.analysisStatus).toBe('provisional');
    expect(evaluation.laneMatchups.provisional).toBe(true);
    expect(evaluation.lanePairings.every((pair) => pair.provisional)).toBe(true);
    expect(evaluation.dataUncertaintyNote).toMatch(/provisional/i);
  });

  it('keeps unknown Brawler IDs provisional and discloses that they were not scored', () => {
    const evaluation = evaluateDraft('hard-rock-mine', [...blue, 'unknown-brawler'], red, assignments);
    expect(evaluation.analysisStatus).toBe('provisional');
    expect(evaluation.dataUncertaintyNote).toMatch(/unknown-brawler/i);
    expect(evaluation.dataUncertaintyNote).toMatch(/excluded from profile scoring/i);
  });

  it('changes lane matchups when assignments change', () => {
    const first = evaluateDraft('hard-rock-mine', blue, red, assignments);
    const changed = evaluateDraft('hard-rock-mine', blue, red, {
      blue: { left: 'piper', mid: 'sandy', right: 'gene' },
      red: assignments.red,
    });
    expect(first.lanePairings.find((pair) => pair.lane === 'left')?.blueId).toBe('sandy');
    expect(changed.lanePairings.find((pair) => pair.lane === 'left')?.blueId).toBe('piper');
  });
});
