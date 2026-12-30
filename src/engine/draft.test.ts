import { describe, expect, it } from 'vitest';
import { BRAWLERS } from '../data/brawlers';
import { DRAFT_FORMATS } from '../data/taxonomy';
import {
  deriveDraft,
  isDraftComplete,
  resetDraft,
  selectDraftBrawler,
  undoDraft,
} from './draft';

const format = DRAFT_FORMATS.find((item) => item.id === 'no-ban-practice')!;
const ids = BRAWLERS.slice(0, 12).map((brawler) => brawler.id);

describe('draft engine', () => {
  it('preserves pick order and derives each team roster', () => {
    let actions: ReturnType<typeof resetDraft> = [];
    for (const id of ids.slice(0, format.steps.length)) {
      const result = selectDraftBrawler(format, actions, id);
      expect(result.valid).toBe(true);
      actions = result.actions;
    }

    expect(isDraftComplete(format, actions)).toBe(true);
    expect(deriveDraft(format, actions)).toEqual({
      bansBlue: [],
      bansRed: [],
      bluePicks: [ids[0], ids[3], ids[4]],
      redPicks: [ids[1], ids[2], ids[5]],
    });
  });

  it('derives ban order independently from pick order', () => {
    const banFormat = DRAFT_FORMATS.find((item) => item.id === 'ranked-snake')!;
    let actions: ReturnType<typeof resetDraft> = [];
    for (const id of ids.slice(0, banFormat.steps.length)) {
      const result = selectDraftBrawler(banFormat, actions, id);
      expect(result.valid).toBe(true);
      actions = result.actions;
    }
    const derived = deriveDraft(banFormat, actions);
    expect(derived.bansBlue).toEqual([ids[0], ids[2], ids[4]]);
    expect(derived.bansRed).toEqual([ids[1], ids[3], ids[5]]);
    expect(derived.bluePicks).toEqual([ids[6], ids[9], ids[10]]);
    expect(derived.redPicks).toEqual([ids[7], ids[8], ids[11]]);
  });

  it('rejects duplicate and unknown selections without changing actions', () => {
    const first = selectDraftBrawler(format, [], ids[0]);
    expect(first.valid).toBe(true);
    const duplicate = selectDraftBrawler(format, first.actions, ids[0]);
    expect(duplicate.valid).toBe(false);
    expect(duplicate.actions).toEqual(first.actions);
    expect(duplicate.error).toMatch(/already/i);

    const unknown = selectDraftBrawler(format, first.actions, 'not-a-brawler');
    expect(unknown.valid).toBe(false);
    expect(unknown.actions).toEqual(first.actions);
  });

  it('rejects out-of-order actions and actions after completion', () => {
    const outOfOrder = selectDraftBrawler(format, [{ stepIndex: 4, brawlerId: ids[0] }], ids[1]);
    expect(outOfOrder.valid).toBe(false);

    let actions: ReturnType<typeof resetDraft> = [];
    for (const id of ids.slice(0, format.steps.length)) {
      actions = selectDraftBrawler(format, actions, id).actions;
    }
    const afterComplete = selectDraftBrawler(format, actions, ids[11]);
    expect(afterComplete.valid).toBe(false);
    expect(afterComplete.error).toMatch(/complete/i);
  });

  it('supports undo and reset', () => {
    const first = selectDraftBrawler(format, [], ids[0]);
    const second = selectDraftBrawler(format, first.actions, ids[1]);
    expect(undoDraft(second.actions)).toEqual(first.actions);
    expect(resetDraft()).toEqual([]);
  });
});
