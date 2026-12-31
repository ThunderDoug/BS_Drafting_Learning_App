import { BRAWLERS_BY_ID } from '../data/brawlers';
import { DraftFormat } from '../types/domain';

export interface DraftAction {
  stepIndex: number;
  brawlerId: string;
}

export interface DerivedDraft {
  bansBlue: string[];
  bansRed: string[];
  bluePicks: string[];
  redPicks: string[];
}

export interface DraftSelectionResult {
  actions: DraftAction[];
  valid: boolean;
  error?: string;
}

export function deriveDraft(format: DraftFormat, actions: DraftAction[]): DerivedDraft {
  const derived: DerivedDraft = { bansBlue: [], bansRed: [], bluePicks: [], redPicks: [] };
  for (const action of actions) {
    const step = format.steps[action.stepIndex];
    if (!step || step.stepIndex !== action.stepIndex) continue;
    if (step.type === 'ban') {
      if (step.side === 'blue') derived.bansBlue.push(action.brawlerId);
      else derived.bansRed.push(action.brawlerId);
    } else if (step.side === 'blue') {
      derived.bluePicks.push(action.brawlerId);
    } else {
      derived.redPicks.push(action.brawlerId);
    }
  }
  return derived;
}

export function getCurrentDraftStep(format: DraftFormat, actions: DraftAction[]) {
  return format.steps[actions.length] ?? null;
}

export function isDraftComplete(format: DraftFormat, actions: DraftAction[]): boolean {
  return actions.length === format.steps.length && format.steps.every((step, index) => actions[index]?.stepIndex === step.stepIndex);
}

export function selectDraftBrawler(
  format: DraftFormat,
  actions: DraftAction[],
  brawlerId: string
): DraftSelectionResult {
  const step = getCurrentDraftStep(format, actions);
  if (!step) return { actions, valid: false, error: 'The draft is already complete.' };
  if (!BRAWLERS_BY_ID[brawlerId]) return { actions, valid: false, error: 'Unknown Brawler selection.' };
  if (actions.some((action) => action.brawlerId === brawlerId)) {
    return { actions, valid: false, error: 'This Brawler has already been selected in the draft.' };
  }
  if (actions.some((action, index) => action.stepIndex !== index)) {
    return { actions, valid: false, error: 'Draft actions are out of order.' };
  }
  return { actions: [...actions, { stepIndex: actions.length, brawlerId }], valid: true };
}

export function undoDraft(actions: DraftAction[]): DraftAction[] {
  return actions.slice(0, -1);
}

export function resetDraft(): DraftAction[] {
  return [];
}
