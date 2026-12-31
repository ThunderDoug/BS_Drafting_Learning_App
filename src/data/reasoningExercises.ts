import { ChallengeOption, ReasoningExercise, TopicId } from '../types/domain';

interface OptionInput {
  id: string;
  label: string;
  outcome: 'strong' | 'viable' | 'weak';
  topics: TopicId[];
  scores: Record<string, number>;
  note: string;
  lesson: string;
  brawlerId?: string;
}

function option(input: OptionInput): ChallengeOption {
  return {
    id: input.id,
    label: input.label,
    brawlerId: input.brawlerId,
    outcome: input.outcome,
    topicTags: input.topics,
    rubricScores: input.scores,
    assessmentNote: input.note,
    feedback: {
      yourDecision: input.label,
      outcome: input.outcome,
      identifiedCorrectly: [input.note],
      overlooked: input.outcome === 'weak'
        ? ['Revisit the rubric criteria that received no points; a pick label alone does not demonstrate the reasoning.']
        : ['The result is conditional on execution, team context, and subsequent enemy picks.'],
      whyItMatters: 'The rubric makes the strategic reasoning visible instead of treating a pick name as a universal answer.',
      alternativeDecisions: ['Compare another option against the same criteria and identify its trade-off.'],
      generalLesson: input.lesson,
    },
  };
}

/** Qualitative reasoning drills; rubric scores assess reasoning, not win probability. */
export const REASONING_EXERCISES: ReasoningExercise[] = [
  {
    id: 'reasoning-map-range',
    moduleId: 'mod-1',
    title: 'Open Map: Objective, Range, and Response',
    difficulty: 'beginner',
    topics: ['map-interpretation', 'composition-balance'],
    modeId: 'bounty',
    mapId: 'shooting-star',
    prompt: 'Choose the first-pick reasoning that best fits this scenario.',
    context: 'Shooting Star has long open sightlines. Red may answer with a dive threat later. These are qualitative drills, not official tier rankings.',
    bluePicks: [],
    redPicks: [],
    bans: ['tick', 'nani'],
    rubric: [
      { id: 'objective', label: 'Objective and map fit', description: 'Connects the mode objective to the map geometry.', weight: 40 },
      { id: 'range', label: 'Range and engagement', description: 'Explains how the Brawler participates in the engagement.', weight: 35 },
      { id: 'response', label: 'Enemy response', description: 'Accounts for a later counter or adaptation without guaranteeing a result.', weight: 25 },
    ],
    options: [
      option({
        id: 'belle-reasoning', label: 'Belle: use open sightlines for safe poke, then prepare for dive pressure.', outcome: 'strong',
        topics: ['map-interpretation', 'draft-order'], brawlerId: 'belle',
        scores: { objective: 40, range: 35, response: 20 },
        note: 'Connects long sightlines to the Bounty objective and explicitly acknowledges the later dive threat.',
        lesson: 'A strong first pick can be flexible without being immune to every response.',
      }),
      option({
        id: 'piper-reasoning', label: 'Piper: use long-range burst, accepting a more conditional flank matchup.', outcome: 'viable',
        topics: ['map-interpretation', 'counter-selection'], brawlerId: 'piper',
        scores: { objective: 35, range: 35, response: 15 },
        note: 'Recognizes the range advantage and names the conditional risk rather than claiming a hard counter.',
        lesson: 'A viable alternative can have a different risk profile while remaining strategically sound.',
      }),
      option({
        id: 'bull-reasoning', label: 'Bull: durability should overcome the open map regardless of range.', outcome: 'weak',
        topics: ['map-interpretation'], brawlerId: 'bull',
        scores: { objective: 10, range: 0, response: 10 },
        note: 'Durability is acknowledged, but the explanation does not solve the open-sightline engagement problem.',
        lesson: 'Team durability does not erase a map-range mismatch.',
      }),
    ],
  },
  {
    id: 'reasoning-lane-condition',
    moduleId: 'mod-3',
    title: 'Lane Assignment Is a Hypothesis, Not Pick Order',
    difficulty: 'intermediate',
    topics: ['map-interpretation', 'composition-balance'],
    modeId: 'gem-grab',
    mapId: 'hard-rock-mine',
    prompt: 'Which explanation best supports an explicit lane assignment?',
    context: 'The draft order is already fixed. You must assign Left, Mid, and Right deliberately and explain the conditions under which each pairing is favorable.',
    bluePicks: ['piper', 'bull', 'gene'],
    redPicks: ['crow', 'frank', 'sandy'],
    bans: [],
    rubric: [
      { id: 'assignment', label: 'Explicit assignment', description: 'Names the lane rather than inferring it from pick order.', weight: 30 },
      { id: 'condition', label: 'Conditional matchup', description: 'Explains favorable, unfavorable, and conditional factors.', weight: 40 },
      { id: 'adaptation', label: 'Adaptation plan', description: 'Describes a lane rotation or response if the matchup changes.', weight: 30 },
    ],
    options: [
      option({
        id: 'lane-explicit', label: 'Assign Piper mid and Bull right; use map cover and rotate if the enemy dive arrives early.', outcome: 'strong',
        topics: ['map-interpretation', 'opponent-adaptation'],
        scores: { assignment: 30, condition: 40, adaptation: 30 },
        note: 'Names lanes, gives map and matchup conditions, and includes a rotation plan.',
        lesson: 'Lane assignments guide analysis; they do not guarantee execution or a win.',
      }),
      option({
        id: 'lane-order', label: 'Piper is mid because it was picked first; the other lanes do not matter.', outcome: 'weak',
        topics: ['draft-order', 'map-interpretation'],
        scores: { assignment: 0, condition: 5, adaptation: 0 },
        note: 'Pick order is being treated as lane evidence, which the exercise explicitly rejects.',
        lesson: 'Draft timeline and lane position are separate pieces of information.',
      }),
      option({
        id: 'lane-conditional', label: 'Keep the assignments conditional and revise them after the enemy composition is confirmed.', outcome: 'viable',
        topics: ['opponent-adaptation', 'composition-balance'],
        scores: { assignment: 20, condition: 25, adaptation: 25 },
        note: 'Recognizes uncertainty and adaptation, but gives less concrete lane and map reasoning.',
        lesson: 'Conditional reasoning is useful when it includes concrete assignments and reasons.',
      }),
    ],
  },
  {
    id: 'reasoning-synergy-limit',
    moduleId: 'mod-6',
    title: 'Synergy With a Condition and a Limit',
    difficulty: 'advanced',
    topics: ['synergy-recognition', 'composition-balance'],
    modeId: 'hot-zone',
    mapId: 'sneaky-fields',
    prompt: 'Which composition explanation demonstrates a conditional synergy?',
    context: 'The map has dense bushes and choke points. The goal is zone control, not simply maximizing individual damage.',
    bluePicks: ['shelly', 'gene', 'piper'],
    redPicks: ['crow', 'frank', 'nita'],
    bans: [],
    rubric: [
      { id: 'objective', label: 'Objective fit', description: 'Connects the pair to zone control.', weight: 30 },
      { id: 'complement', label: 'Complementary roles', description: 'Explains what each Brawler contributes.', weight: 40 },
      { id: 'limit', label: 'Limit and condition', description: 'Names when the synergy may fail or needs support.', weight: 30 },
    ],
    options: [
      option({
        id: 'synergy-condition', label: 'Shelly enables Gene to hold bushes; Piper covers the open angle, but the pair needs wall-break pressure.', outcome: 'strong',
        topics: ['synergy-recognition', 'composition-balance'],
        scores: { objective: 30, complement: 40, limit: 30 },
        note: 'Explains the complementary jobs and identifies a concrete condition that can break the synergy.',
        lesson: 'A synergy is a conditional interaction, not a universal bonus.',
      }),
      option({
        id: 'synergy-stack', label: 'Stack three long-range picks because more range always wins Hot Zone.', outcome: 'weak',
        topics: ['composition-balance', 'map-interpretation'],
        scores: { objective: 5, complement: 10, limit: 0 },
        note: 'Focuses on a single attribute and ignores zone presence and shared weaknesses.',
        lesson: 'Composition evaluates interactions and objective duties together.',
      }),
      option({
        id: 'synergy-generic', label: 'Use Shelly and Gene for bush control, with Piper covering the open angle only if wall-break support is available.', outcome: 'viable',
        topics: ['synergy-recognition', 'composition-balance'],
        scores: { objective: 25, complement: 30, limit: 20 },
        note: 'Offers a conditional alternative with objective and role reasoning, but gives less detail about the limiting matchup.',
        lesson: 'A viable synergy still needs its conditions and limitations stated explicitly.',
      }),
    ],
  },
  {
    id: 'reasoning-adaptation',
    moduleId: 'mod-9',
    title: 'Adapt After a New Enemy Threat',
    difficulty: 'expert',
    topics: ['opponent-adaptation', 'counter-selection'],
    modeId: 'knockout',
    mapId: 'sneaky-fields',
    prompt: 'Which response best evaluates a new enemy pick without overclaiming?',
    context: 'Red adds an assassination threat after your initial draft. Your team still needs to preserve objective control and avoid a universal counter assumption.',
    bluePicks: ['piper', 'gene', 'shelly'],
    redPicks: ['crow', 'frank'],
    bans: [],
    rubric: [
      { id: 'threat', label: 'Read the new threat', description: 'Identifies what the new pick changes.', weight: 35 },
      { id: 'plan', label: 'Preserve the plan', description: 'Maintains an objective and team-level response.', weight: 35 },
      { id: 'alternative', label: 'Conditional alternative', description: 'Offers a revision with its trade-off.', weight: 30 },
    ],
    options: [
      option({
        id: 'adapt-plan', label: 'Use Gene and Shelly to protect the objective plan, while assigning Piper a safer angle and revisiting the lane if Crow dives.', outcome: 'strong',
        topics: ['opponent-adaptation', 'counter-selection'],
        scores: { threat: 35, plan: 35, alternative: 30 },
        note: 'Addresses the new threat, preserves the objective plan, and gives a conditional lane revision.',
        lesson: 'Adaptation changes the plan; it does not declare a universal counter.',
      }),
      option({
        id: 'adapt-panic', label: 'Abandon the entire composition because one enemy pick is a hard counter.', outcome: 'weak',
        topics: ['counter-selection', 'opponent-adaptation'],
        scores: { threat: 20, plan: 0, alternative: 0 },
        note: 'Treats one matchup as decisive and ignores the rest of the composition.',
        lesson: 'A single conditional matchup should not force an indiscriminate draft reset.',
      }),
      option({
        id: 'adapt-wait', label: 'Wait and see; no explanation or alternative is needed.', outcome: 'viable',
        topics: ['opponent-adaptation'],
        scores: { threat: 15, plan: 15, alternative: 10 },
        note: 'Recognizes that more information may help, but does not yet demonstrate a strategic response.',
        lesson: 'Patience can be viable when paired with a concrete reassessment plan.',
      }),
    ],
  },
];

export const REASONING_EXERCISES_BY_ID = Object.fromEntries(
  REASONING_EXERCISES.map((exercise) => [exercise.id, exercise])
);
