import { BRAWLERS, BRAWLERS_BY_ID } from '../data/brawlers';
import { CLEAN_MAPS, MAPS_BY_ID } from '../data/maps';
import {
  ConfidenceLevel,
  CounterEvaluation,
  DimensionEvaluation,
  DraftEvaluation,
  LaneAssignments,
  LaneId,
  LanePairing,
  LaneScoreFactor,
  MapData,
  PickExplanation,
  ScoreFactor,
  SynergyEvaluation,
  TeamSide,
} from '../types/domain';
import {
  LANE_IDS,
  LANE_LABELS,
  getLaneForBrawler,
  isLaneAssignmentComplete,
} from './lanes';

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function avg(nums: number[], fallback = 0): number {
  if (!nums.length) return fallback;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function factor(
  label: string,
  contribution: number,
  explanation: string
): LaneScoreFactor {
  return {
    label,
    contribution: Math.round(contribution * 10) / 10,
    effect: contribution > 0 ? 'positive' : contribution < 0 ? 'negative' : 'neutral',
    explanation,
  };
}

interface SideScore {
  score: number;
  factors: LaneScoreFactor[];
  missingInformation: string[];
  confidence: ConfidenceLevel;
  provisional: boolean;
}

/** Add a normalization factor so score = 50 + sum(factor contributions). */
function makeSideScore(
  score: number,
  factors: LaneScoreFactor[],
  missingInformation: string[] = [],
  confidence: ConfidenceLevel = 'low',
  provisional = false
): SideScore {
  const normalized = clampScore(score);
  const remainder = normalized - 50 - factors.reduce((sum, f) => sum + f.contribution, 0);
  return {
    score: normalized,
    factors: [factor('Baseline and normalization', remainder, 'Heuristic baseline; not a win probability.'), ...factors],
    missingInformation,
    confidence: missingInformation.length ? 'low' : confidence,
    provisional,
  };
}

function emptySide(message: string): SideScore {
  return makeSideScore(
    50,
    [factor('No roster data', 0, message)],
    [message],
    'low',
    true
  );
}

function confidenceRank(confidence: ConfidenceLevel): number {
  return confidence === 'high' ? 3 : confidence === 'moderate' ? 2 : 1;
}

function lowestConfidence(a: ConfidenceLevel, b: ConfidenceLevel): ConfidenceLevel {
  return confidenceRank(a) <= confidenceRank(b) ? a : b;
}

function combineDimension(
  id: string,
  label: string,
  blue: SideScore,
  red: SideScore,
  summary: string,
  provisional = false
): DimensionEvaluation {
  const factorMap = new Map<string, ScoreFactor>();
  for (const [side, sideScore] of [
    ['Blue', blue],
    ['Red', red],
  ] as const) {
    for (const f of sideScore.factors) {
      const previous = factorMap.get(f.label);
      if (!previous) {
        factorMap.set(f.label, {
          label: f.label,
          blueContribution: side === 'Blue' ? f.contribution : 0,
          redContribution: side === 'Red' ? f.contribution : 0,
          effect: f.effect === 'neutral' ? 'neutral' : f.effect,
          explanation: `${side}: ${f.explanation}`,
        });
        continue;
      }
      previous[side === 'Blue' ? 'blueContribution' : 'redContribution'] += f.contribution;
      previous.explanation += ` | ${side}: ${f.explanation}`;
      const blueValue = previous.blueContribution;
      const redValue = previous.redContribution;
      previous.effect =
        blueValue === 0 && redValue === 0
          ? 'neutral'
          : blueValue * redValue < 0 || (blueValue !== 0 && redValue !== 0 && blueValue !== redValue)
          ? 'mixed'
          : blueValue + redValue > 0
          ? 'positive'
          : 'negative';
    }
  }

  const missingInformation = [
    ...blue.missingInformation.map((item) => `Blue: ${item}`),
    ...red.missingInformation.map((item) => `Red: ${item}`),
  ];
  return {
    id,
    label,
    blueScore: blue.score,
    redScore: red.score,
    summary,
    factors: Array.from(factorMap.values()),
    missingInformation,
    confidence: lowestConfidence(blue.confidence, red.confidence),
    provisional: provisional || blue.provisional || red.provisional,
  };
}

export function mapFitScoreForBrawler(b: BrawlerLike, map: MapData): number {
  let score = 56;
  if (b.bestModes.includes(map.modeId)) score += 18;
  else if (b.viableModes.includes(map.modeId)) score += 6;
  else score -= 18;

  for (const t of map.traits) {
    if (b.favoredMapTraits.includes(t)) score += 8;
    if (b.vulnerableMapTraits.includes(t)) score -= 11;
  }

  if (map.sightline === 'long' && b.profile.range >= 4) score += 8;
  if (map.sightline === 'long' && b.profile.range <= 2) score -= 16;
  if (map.bushDensity === 'high' && b.profile.bushScout >= 4) score += 7;
  if (map.bushDensity === 'high' && b.profile.range >= 5 && b.profile.bushScout <= 2) score -= 10;
  if (map.wallDensity === 'high' && b.role === 'artillery') score += 9;
  if (map.modeId === 'heist' && b.profile.safeDamage >= 4) score += 8;
  if (map.modeId === 'heist' && b.profile.safeDamage <= 1) score -= 12;

  return Math.max(12, Math.min(98, Math.round(score)));
}

// Structural subset keeps this helper reusable without weakening the domain type.
type BrawlerLike = {
  bestModes: MapData['modeId'][];
  viableModes: MapData['modeId'][];
  favoredMapTraits: MapData['traits'];
  vulnerableMapTraits: MapData['traits'];
  profile: {
    range: number;
    bushScout: number;
    safeDamage: number;
  };
  role: string;
};

function evaluateMapSuitability(ids: string[], map: MapData): SideScore {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return emptySide('No Brawlers selected for map-fit evaluation.');
  const factors = brawlers.map((b) =>
    factor(
      `${b.name} map fit`,
      mapFitScoreForBrawler(b, map) - 56,
      `${b.name} relative to a neutral map-fit baseline on ${map.name}.`
    )
  );
  return makeSideScore(
    avg(brawlers.map((b) => mapFitScoreForBrawler(b, map))),
    factors,
    ['Map traits and geometry are simplified tactical interpretations, not tile-exact verification.'],
    'low'
  );
}

function detectAntiSynergy(ids: string[]): string[] {
  const warnings: string[] = [];
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  const wallBreakers = brawlers.filter((b) => b.profile.wallBreak >= 4);
  const wallDependent = brawlers.filter((b) => b.role === 'artillery' || b.id === 'rico');
  if (wallBreakers.length > 0 && wallDependent.length > 0) {
    warnings.push(
      `Potential terrain conflict: ${wallBreakers.map((b) => b.name).join('/')} may open walls that ${wallDependent
        .map((b) => b.name)
        .join('/')} can use for cover. Verify the actual map and loadout.`
    );
  }
  const passiveUtility = brawlers.filter((b) => b.profile.burstDamage <= 2 && b.profile.sustainedDps <= 2);
  if (passiveUtility.length >= 2 && brawlers.length === 3) {
    warnings.push('Potential low kill threat: multiple utility/chip picks may struggle to finish tanks.');
  }
  const shortRanged = brawlers.filter((b) => b.profile.range <= 2);
  if (shortRanged.length >= 3) {
    warnings.push('Potential range bottleneck: three short-range picks may be kited before reaching objectives.');
  }
  const fragile = brawlers.filter((b) => b.profile.survivability <= 2);
  if (fragile.length >= 3) {
    warnings.push('Potential fragile composition: three low-survivability picks are exposed to dives and burst.');
  }
  return warnings;
}

function evaluateComposition(
  ids: string[],
  oppIds: string[],
  map: MapData,
  side: TeamSide
): SideScore {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return emptySide('No Brawlers selected for composition evaluation.');

  let score = 55;
  const factors: LaneScoreFactor[] = [];
  const add = (label: string, delta: number, explanation: string) => {
    score += delta;
    factors.push(factor(label, delta, explanation));
  };

  const roles = new Set(brawlers.map((b) => b.role));
  if (roles.size === brawlers.length) add('Role diversity', 8, 'The roster covers multiple strategic functions.');
  else if (roles.size === 1 && brawlers.length >= 2) add('Role concentration', -18, 'The roster repeats one strategic function.');
  else add('Role diversity', 0, 'Role labels are only shorthand; functional coverage is also evaluated.');

  const damageThreats = brawlers.filter(
    (b) => b.profile.sustainedDps >= 4 || b.profile.burstDamage >= 4 || b.profile.antiTank >= 4
  );
  if (damageThreats.length >= 2) add('Damage coverage', 10, 'At least two slots can apply meaningful damage pressure.');
  else if (damageThreats.length === 1) add('Damage coverage', 2, 'One damage threat is present, but coverage is concentrated.');
  else add('Damage coverage', -14, 'No slot has a strong verified damage/anti-tank profile.');

  const rangeBands = new Set(brawlers.map((b) => b.rangeBand));
  if (rangeBands.size > 1) add('Range coverage', 5, 'The roster covers more than one engagement distance.');
  else add('Range coverage', -4, 'All picks share one range band, reducing flexibility.');
  if (map.sightline === 'long' && brawlers.every((b) => b.profile.range <= 2)) {
    add('Open-map range gap', -10, 'Every pick is short-range on a long-sightline map.');
  }

  const avgSurv = avg(brawlers.map((b) => b.profile.survivability));
  if (avgSurv >= 3.7) add('Frontline survivability', 6, 'The team has durable objective presence on average.');
  else if (avgSurv <= 2.2) add('Frontline survivability', -8, 'The team has little average durability.');

  const avgMob = avg(brawlers.map((b) => b.profile.mobility));
  if (avgMob >= 3.8) add('Mobility and rotations', 4, 'Average mobility supports flanks and rotations.');
  else if (avgMob <= 2.5) add('Mobility and rotations', -4, 'Average mobility is limited for rotations and escapes.');

  const avgControl = avg(brawlers.map((b) => b.profile.control));
  if (avgControl >= 3.8) add('Area control', 6, 'The team has meaningful average area-denial tools.');
  else if (avgControl <= 2.3) add('Area control', -6, 'The team has limited average area control.');

  const objectiveValue = avg(
    brawlers.map((b) => {
      if (map.modeId === 'heist') return b.profile.safeDamage;
      if (map.modeId === 'hot-zone') return b.profile.control;
      if (map.modeId === 'gem-grab') return (b.profile.range + b.profile.control) / 2;
      if (map.modeId === 'brawl-ball') return (b.profile.safeDamage + b.profile.survivability) / 2;
      if (map.modeId === 'bounty') return (b.profile.range + b.profile.burstDamage) / 2;
      return (b.profile.survivability + b.profile.mobility) / 2;
    })
  );
  if (objectiveValue >= 3.5) add('Objective control', 6, `The roster has a plausible ${map.modeId} objective plan.`);
  else if (objectiveValue <= 2.4) add('Objective control', -6, `The roster has a weak ${map.modeId} objective plan.`);

  const fragileCount = brawlers.filter((b) => b.profile.survivability <= 2).length;
  if (fragileCount >= 2) add('Weakness concentration', -8, 'Multiple slots share a survivability vulnerability.');
  const incoming = collectCounterLinks(ids, oppIds, map).filter((c) => c.winnerSide !== side && c.contribution > 0);
  if (incoming.length) {
    add('Conditional counter vulnerability', -Math.min(12, incoming.length * 3), 'Opposing conditional matchup notes expose this roster; context and lane play determine the actual effect.');
  }
  for (const warning of detectAntiSynergy(ids)) {
    add('Potential anti-synergy', -3, warning);
  }

  return makeSideScore(
    score,
    factors,
    ['Profiles and matchup notes are qualitative and require current kit/loadout verification.'],
    'low'
  );
}

function evaluateDamage(ids: string[]): SideScore {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return emptySide('No Brawlers selected for damage evaluation.');
  const avgBurst = avg(brawlers.map((b) => b.profile.burstDamage));
  const avgDps = avg(brawlers.map((b) => b.profile.sustainedDps));
  const avgAntiTank = avg(brawlers.map((b) => b.profile.antiTank));
  const threats = brawlers.filter((b) => b.profile.burstDamage >= 4 || b.profile.sustainedDps >= 4).length;
  const factors = [
    factor('Average burst damage', (avgBurst - 3) * 5, `Team average burst rating: ${avgBurst.toFixed(1)}/5.`),
    factor('Average sustained damage', (avgDps - 3) * 5, `Team average sustained rating: ${avgDps.toFixed(1)}/5.`),
    factor('Average anti-tank pressure', (avgAntiTank - 3) * 4, `Team average anti-tank rating: ${avgAntiTank.toFixed(1)}/5.`),
    factor(
      'Damage distribution',
      threats >= 2 ? 6 : threats === 1 ? 0 : -8,
      threats >= 2 ? 'Damage is distributed across multiple slots.' : threats === 1 ? 'Damage is concentrated in one slot.' : 'No strong damage slot is present.'
    ),
  ];
  return makeSideScore(50 + factors.reduce((sum, f) => sum + f.contribution, 0), factors, ['Damage ratings are qualitative, not measured DPS.'], 'low');
}

function evaluateRange(ids: string[], map: MapData): SideScore {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return emptySide('No Brawlers selected for range evaluation.');
  const target = map.sightline === 'long' ? 4.4 : map.sightline === 'medium' ? 3.2 : 2.3;
  const average = avg(brawlers.map((b) => b.profile.range));
  const bands = new Set(brawlers.map((b) => b.rangeBand));
  const factors = [
    factor('Map sightline alignment', -Math.abs(average - target) * 18, `Average range ${average.toFixed(1)} versus map target ${target.toFixed(1)}.`),
    factor('Range diversity', bands.size > 1 ? 5 : -4, bands.size > 1 ? 'Multiple range bands provide engagement options.' : 'The roster has limited range diversity.'),
  ];
  return makeSideScore(88 + factors.reduce((sum, f) => sum + f.contribution, 0), factors, ['Range is an ordinal profile, not a measured attack radius.'], 'low');
}

function evaluateProfile(
  ids: string[],
  key: 'mobility' | 'survivability' | 'control' | 'flexibility',
  label: string
): SideScore {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return emptySide(`No Brawlers selected for ${label.toLowerCase()} evaluation.`);
  const average = avg(brawlers.map((b) => b.profile[key]));
  const lowCount = brawlers.filter((b) => b.profile[key] <= 2).length;
  const highCount = brawlers.filter((b) => b.profile[key] >= 4).length;
  const factors = [
    factor(`Average ${label.toLowerCase()}`, (average - 3) * 12, `Team average ${label.toLowerCase()} rating: ${average.toFixed(1)}/5.`),
    factor(
      'Distribution and concentration',
      highCount >= 2 ? 4 : lowCount >= 2 ? -6 : 0,
      highCount >= 2 ? 'Multiple slots have strong values.' : lowCount >= 2 ? 'Multiple slots share a low-value weakness.' : 'No extreme concentration detected.'
    ),
  ];
  return makeSideScore(50 + factors.reduce((sum, f) => sum + f.contribution, 0), factors, [`${label} ratings are qualitative and balance-sensitive.`], 'low');
}

function findTeamSynergies(ids: string[], map: MapData): SynergyEvaluation[] {
  const out: SynergyEvaluation[] = [];
  const seen = new Set<string>();
  for (const idA of ids) {
    const a = BRAWLERS_BY_ID[idA];
    if (!a) continue;
    for (const syn of a.synergies) {
      if (!ids.includes(syn.partnerId)) continue;
      const key = [idA, syn.partnerId].sort().join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      const b = BRAWLERS_BY_ID[syn.partnerId];
      if (!b) continue;
      const modeRelevant = syn.bestModes.includes(map.modeId);
      const sharedTerrain = [a, b].some((profile) =>
        profile.favoredMapTraits.some((trait) => map.traits.includes(trait))
      );
      const mapRelevant = modeRelevant && sharedTerrain;
      out.push({
        a: idA,
        b: syn.partnerId,
        reason: syn.reason,
        bestModes: syn.bestModes,
        conditions: `Mode ${modeRelevant ? 'listed' : 'not listed'} as relevant; shared favored map trait ${sharedTerrain ? 'present' : 'not verified'}. Execution, positioning, and current loadout are still required.`,
        confidence: 'low',
        mapRelevant,
        contribution: mapRelevant ? 8 : 0,
      });
    }
  }
  return out;
}

function evaluateSynergies(ids: string[], map: MapData, synergies: SynergyEvaluation[]): SideScore {
  if (!ids.length) return emptySide('No Brawlers selected for synergy evaluation.');
  const factors = synergies.map((syn) =>
    factor(
      `${BRAWLERS_BY_ID[syn.a]?.name ?? syn.a} + ${BRAWLERS_BY_ID[syn.b]?.name ?? syn.b}`,
      syn.contribution,
      `${syn.reason} ${syn.conditions}`
    )
  );
  let score = 50 + factors.reduce((sum, f) => sum + f.contribution, 0);
  const anti = detectAntiSynergy(ids);
  if (anti.length) {
    score -= anti.length * 3;
    factors.push(factor('Potential anti-synergy', -anti.length * 3, anti.join(' ')));
  }
  return makeSideScore(score, factors, ['Synergy relationships are unverified strategic interpretations; off-context pairs receive no bonus.'], 'low');
}

function collectCounterLinks(
  blueIds: string[],
  redIds: string[],
  map: MapData,
  assignments?: LaneAssignments
): CounterEvaluation[] {
  const links: CounterEvaluation[] = [];
  const add = (winnerId: string, winnerSide: TeamSide, loserId: string, note: { targetId: string; reason: string; condition: string; confidence: 'established' | 'situational' }) => {
    const winner = BRAWLERS_BY_ID[winnerId];
    const loser = BRAWLERS_BY_ID[loserId];
    if (!winner || !loser) return;
    const loserSide: TeamSide = winnerSide === 'blue' ? 'red' : 'blue';
    const reverse = loser.strongMatchups.some((m) => m.targetId === winnerId);
    const mapRelevant = map.traits.some(
      (trait) => winner.favoredMapTraits.includes(trait) || winner.vulnerableMapTraits.includes(trait)
    );
    const winnerLane = assignments ? getLaneForBrawler(assignments, winnerSide, winnerId) : undefined;
    const loserLane = assignments ? getLaneForBrawler(assignments, loserSide, loserId) : undefined;
    const sameLane = Boolean(winnerLane && loserLane && winnerLane === loserLane);
    const kind: CounterEvaluation['kind'] =
      !mapRelevant || note.confidence === 'situational' || !sameLane || reverse
        ? note.confidence === 'situational' || !mapRelevant || !sameLane
          ? 'situational'
          : 'soft'
        : 'hard';
    const contribution = !mapRelevant ? 0 : kind === 'hard' ? 10 : kind === 'soft' ? 5 : 2;
    links.push({
      winner: winnerId,
      winnerSide,
      loser: loserId,
      reason: note.reason,
      condition: `${note.condition} Map context: ${map.traits.join(', ') || 'unknown'}. Range context: ${winner.name} ${winner.profile.range}/5 vs ${loser.name} ${loser.profile.range}/5; mobility ${winner.profile.mobility}/5 vs ${loser.profile.mobility}/5. ${sameLane ? `Assigned to the same ${winnerLane} lane.` : 'Lane rotation or separate-lane play is required; no universal counter is assumed.'}`,
      confidence: note.confidence === 'established' ? 'moderate' : 'low',
      kind,
      mapRelevant,
      lane: sameLane ? winnerLane : undefined,
      contribution,
    });
  };

  for (const bId of blueIds) {
    const b = BRAWLERS_BY_ID[bId];
    if (!b) continue;
    for (const match of b.strongMatchups) {
      if (redIds.includes(match.targetId)) add(bId, 'blue', match.targetId, match);
    }
  }
  for (const rId of redIds) {
    const r = BRAWLERS_BY_ID[rId];
    if (!r) continue;
    for (const match of r.strongMatchups) {
      if (blueIds.includes(match.targetId)) add(rId, 'red', match.targetId, match);
    }
  }
  return links;
}

function evaluateCounters(
  links: CounterEvaluation[],
  side: TeamSide,
  lanesComplete: boolean
): SideScore {
  const own = links.filter((link) => link.winnerSide === side);
  const opposing = links.filter((link) => link.winnerSide !== side);
  const ownTotal = own.reduce((sum, link) => sum + link.contribution, 0);
  const opposingTotal = opposing.reduce((sum, link) => sum + link.contribution, 0);
  const factors = links.map((link) => {
    const isOwn = link.winnerSide === side;
    return factor(
      `${BRAWLERS_BY_ID[link.winner]?.name ?? link.winner} vs ${BRAWLERS_BY_ID[link.loser]?.name ?? link.loser}`,
      isOwn ? link.contribution : -link.contribution,
      `${link.kind}; ${link.condition}`
    );
  });
  return makeSideScore(
    50 + ownTotal - opposingTotal,
    factors,
    [
      ...(!lanesComplete ? ['Lane assignments are incomplete; counter lane context is provisional.'] : []),
      'Counter notes are conditional strategic interpretations, not universal or measured win rates.',
    ],
    'low',
    !lanesComplete
  );
}

function evaluateLanes(
  blueIds: string[],
  redIds: string[],
  map: MapData,
  assignments: LaneAssignments | undefined,
  complete: boolean
): { blue: SideScore; red: SideScore; pairings: LanePairing[] } {
  const pairings = buildLanePairings(blueIds, redIds, map, assignments, complete);
  const blueFactors = pairings.map((pairing) =>
    factor(
      LANE_LABELS[pairing.lane],
      pairing.edge === 'blue' ? 12 : pairing.edge === 'red' ? -12 : 0,
      pairing.explanation
    )
  );
  const redFactors = pairings.map((pairing) =>
    factor(
      LANE_LABELS[pairing.lane],
      pairing.edge === 'red' ? 12 : pairing.edge === 'blue' ? -12 : 0,
      pairing.explanation
    )
  );
  const blueEdges = pairings.filter((p) => p.edge === 'blue').length;
  const redEdges = pairings.filter((p) => p.edge === 'red').length;
  const missing = complete
    ? ['Lane scores remain qualitative; execution and map geometry determine outcomes.']
    : ['Explicit left/mid/right assignments are incomplete. Pick order was not used.'];
  return {
    blue: makeSideScore(complete ? 50 + (blueEdges - redEdges) * 12 : 50, blueFactors, missing, 'low', !complete),
    red: makeSideScore(complete ? 50 + (redEdges - blueEdges) * 12 : 50, redFactors, missing, 'low', !complete),
    pairings,
  };
}

export function buildLanePairings(
  blueIds: string[],
  redIds: string[],
  map: MapData,
  assignments?: LaneAssignments,
  complete = isLaneAssignmentComplete(assignments, blueIds, redIds)
): LanePairing[] {
  return LANE_IDS.map((lane) => {
    const blueId = assignments?.blue[lane];
    const redId = assignments?.red[lane];
    const provisional = !complete;
    if (!blueId || !redId) {
      const missingSide = !blueId && !redId ? 'Blue and Red' : !blueId ? 'Blue' : 'Red';
      return {
        lane,
        blueId,
        redId,
        edge: 'even' as const,
        assessment: 'unassigned' as const,
        explanation: `${missingSide} ${!blueId && !redId ? 'have' : 'has'} no explicit ${LANE_LABELS[lane]} pairing. Pick order was not used; assign lanes to evaluate this matchup.`,
        factors: [factor('Missing lane assignment', 0, 'No matchup score is awarded without both explicit assignments.')],
        confidence: 'low' as const,
        provisional,
      };
    }

    const blue = BRAWLERS_BY_ID[blueId];
    const red = BRAWLERS_BY_ID[redId];
    if (!blue || !red) {
      return {
        lane,
        blueId,
        redId,
        edge: 'even',
        assessment: 'unassigned',
        explanation: 'One or both assigned Brawlers are unavailable in the database; matchup analysis is provisional.',
        factors: [factor('Missing Brawler data', 0, 'Unknown profiles are not guessed.')],
        confidence: 'low',
        provisional: true,
      };
    }

    const blueNote = blue.strongMatchups.find((m) => m.targetId === redId);
    const redNote = red.strongMatchups.find((m) => m.targetId === blueId);
    const blueWeak = blue.weakMatchups.find((m) => m.targetId === redId);
    const redWeak = red.weakMatchups.find((m) => m.targetId === blueId);
    const rangeContribution = (blue.profile.range - red.profile.range) * 2;
    const mobilityDamageContribution =
      (blue.profile.mobility - red.profile.mobility) * 1.5 +
      ((blue.profile.burstDamage + blue.profile.sustainedDps) - (red.profile.burstDamage + red.profile.sustainedDps)) * 0.75;
    const survivabilityControlContribution =
      (blue.profile.survivability - red.profile.survivability) * 1.5 +
      (blue.profile.control - red.profile.control);
    const mapContribution = (mapFitScoreForBrawler(blue, map) - mapFitScoreForBrawler(red, map)) * 0.15;
    const noteContribution =
      (blueNote ? (blueNote.confidence === 'established' ? 7 : 3) : 0) -
      (redNote ? (redNote.confidence === 'established' ? 7 : 3) : 0) -
      (blueWeak ? 3 : 0) +
      (redWeak ? 3 : 0);
    const rawEdge = rangeContribution + mobilityDamageContribution + survivabilityControlContribution + mapContribution + noteContribution;
    const edge: LanePairing['edge'] = rawEdge >= 10 ? 'blue' : rawEdge <= -10 ? 'red' : 'even';
    const assessment: LanePairing['assessment'] = edge === 'blue' ? 'favorable' : edge === 'red' ? 'unfavorable' : 'conditional';
    const factors = [
      factor('Range and map geometry', rangeContribution + mapContribution, `Range difference ${rangeContribution.toFixed(1)}; map-fit difference ${(mapContribution).toFixed(1)} on ${map.name}.`),
      factor('Mobility and damage', mobilityDamageContribution, 'Relative mobility, burst, and sustained-damage profiles; not a guaranteed trade.'),
      factor('Survivability and control', survivabilityControlContribution, 'Relative durability and area-control profiles.'),
      factor('Conditional matchup notes', noteContribution, [blueNote?.condition, redNote?.condition, blueWeak?.condition, redWeak?.condition].filter(Boolean).join(' ') || 'No explicit matchup note; profile-based conditional read only.'),
    ];
    return {
      lane,
      blueId,
      redId,
      edge,
      assessment,
      explanation: `${blue.name} vs ${red.name} on ${map.name}: ${edge === 'blue' ? `${blue.name} has a conditional Blue-favorable read` : edge === 'red' ? `${red.name} has a conditional Red-favorable read` : 'conditional / even matchup'}. ${blueNote?.reason ?? ''} ${redNote?.reason ?? ''} Terrain, cover, mobility, and teammate timing can reverse this read.`,
      factors,
      confidence: 'low',
      provisional,
    };
  });
}

function summarizeTeamTraits(ids: string[], oppIds: string[], map: MapData): { strengths: string[]; weaknesses: string[] } {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return { strengths: ['No picks locked yet.'], weaknesses: ['Draft not started.'] };

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const avgRange = avg(brawlers.map((b) => b.profile.range));
  const avgControl = avg(brawlers.map((b) => b.profile.control));
  const avgSurv = avg(brawlers.map((b) => b.profile.survivability));
  const avgMob = avg(brawlers.map((b) => b.profile.mobility));
  const maxAntiTank = Math.max(...brawlers.map((b) => b.profile.antiTank));
  const maxWallBreak = Math.max(...brawlers.map((b) => b.profile.wallBreak));
  const maxScout = Math.max(...brawlers.map((b) => b.profile.bushScout));
  const avgSafe = avg(brawlers.map((b) => b.profile.safeDamage));

  if (map.sightline === 'long' && avgRange >= 4) strengths.push('Potential long-range neutral control on open sightlines.');
  if (map.sightline === 'long' && avgRange <= 2.6) weaknesses.push('Potential range gap on long sightlines; cover and approach timing matter.');
  if (avgControl >= 3.8) strengths.push('Potential map/zone control to dictate tempo and chokes.');
  if (avgControl <= 2.3) weaknesses.push('Limited average crowd control or area denial against coordinated pushes.');
  if (avgSurv >= 3.7) strengths.push('Durable frontline can absorb poke and hold objective ground.');
  if (avgSurv <= 2.2) weaknesses.push('Low average durability may be vulnerable to coordinated dives or burst picks.');
  if (avgMob >= 3.8) strengths.push('High average mobility enables fast flanks, dodging, and rotations.');
  if (maxAntiTank >= 4) strengths.push('At least one anti-tank threat can pressure opposing frontline durability.');
  if (maxAntiTank <= 2 && oppIds.some((id) => BRAWLERS_BY_ID[id]?.role === 'tank')) weaknesses.push('Low anti-tank pressure against an opposing frontline.');
  if (maxWallBreak >= 4) strengths.push('Wall-break capability can reshape cover and open lanes.');
  if (map.bushDensity === 'high' && maxScout <= 2) weaknesses.push('Weak average bush-scouting may lose flank vision on dense grass.');
  if (map.modeId === 'heist') {
    if (avgSafe >= 3.6) strengths.push('Strong potential Heist safe-damage conversion once lanes open.');
    else if (avgSafe <= 2.4) weaknesses.push('Limited safe-damage pressure may make base races difficult.');
  }
  for (const warning of detectAntiSynergy(ids)) weaknesses.push(warning);
  if (!strengths.length) strengths.push('Balanced baseline tools; relies on clean execution and lane assignments.');
  if (!weaknesses.length) weaknesses.push('No glaring gap identified; execution and context still decide the match.');
  return { strengths: strengths.slice(0, 4), weaknesses: weaknesses.slice(0, 4) };
}

function buildWinConditions(
  side: TeamSide,
  ids: string[],
  oppIds: string[],
  map: MapData,
  counterLinks: CounterEvaluation[]
): string[] {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  const oppBrawlers = oppIds.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return ['Lock Brawlers to inspect conditional win paths.'];

  const label = side === 'blue' ? 'Blue Team' : 'Red Team';
  const conds: string[] = [];
  const myAvgRange = avg(brawlers.map((b) => b.profile.range));
  const oppAvgRange = avg(oppBrawlers.map((b) => b.profile.range), 3);
  if (myAvgRange - oppAvgRange >= 0.7) {
    conds.push(`${label} may hold an advantage if it controls open sightlines and pokes opponents before they close distance.`);
  } else if (oppAvgRange - myAvgRange >= 0.7) {
    conds.push(`${label} may need cover, bushes, or coordinated dives to collapse the range gap.`);
  }

  const wallBreakers = brawlers.filter((b) => b.profile.wallBreak >= 4);
  const oppWallUsers = oppBrawlers.filter((b) => b.role === 'artillery' || b.id === 'rico');
  if (wallBreakers.length && oppWallUsers.length) {
    conds.push(`Opening enemy cover with ${wallBreakers.map((b) => b.name).join('/')} could strip ${oppWallUsers.map((b) => b.name).join('/')} of safe pockets; timing is conditional.`);
  }
  const myCounters = counterLinks.filter((c) => c.winnerSide === side && c.contribution > 0);
  if (myCounters.length > 0) {
    const first = myCounters[0];
    conds.push(`Finding the conditional ${BRAWLERS_BY_ID[first.winner]?.name} into ${BRAWLERS_BY_ID[first.loser]?.name} matchup creates structural tempo; verify lane and terrain.`);
  }
  if (map.modeId === 'heist') {
    const safeAvg = avg(brawlers.map((b) => b.profile.safeDamage));
    conds.push(safeAvg >= 3.5 ? 'Converting lane wins into aggressive safe-damage pushes could force defensive panic.' : 'Winning neutral space patiently and denying crossings may matter more than racing safes directly.');
  } else if (map.modeId === 'hot-zone') {
    conds.push('Forcing enemies off the objective circle with area control or coordinated pinches could win tick tempo.');
  } else if (map.modeId === 'knockout' || map.modeId === 'bounty') {
    conds.push('Avoiding careless early eliminations lets range and utility synergies dictate the late-round pace.');
  }
  if (!conds.length) conds.push(`${label} may win through disciplined lane assignments, clean pinch timing, and preserving core objective tools.`);
  return conds.slice(0, 3);
}

export function evaluateDraft(
  mapId: string,
  blueIds: string[],
  redIds: string[],
  laneAssignments?: LaneAssignments
): DraftEvaluation {
  const map = MAPS_BY_ID[mapId] ?? CLEAN_MAPS[0];
  const unknownBrawlerIds = [...blueIds, ...redIds].filter((id) => !BRAWLERS_BY_ID[id]);
  const lanesComplete =
    unknownBrawlerIds.length === 0 && isLaneAssignmentComplete(laneAssignments, blueIds, redIds);
  const laneResult = evaluateLanes(blueIds, redIds, map, laneAssignments, lanesComplete);
  const counterLinks = collectCounterLinks(blueIds, redIds, map, laneAssignments);
  const blueSyn = findTeamSynergies(blueIds, map);
  const redSyn = findTeamSynergies(redIds, map);

  const mapBlue = evaluateMapSuitability(blueIds, map);
  const mapRed = evaluateMapSuitability(redIds, map);
  const compBlue = evaluateComposition(blueIds, redIds, map, 'blue');
  const compRed = evaluateComposition(redIds, blueIds, map, 'red');
  const damageBlue = evaluateDamage(blueIds);
  const damageRed = evaluateDamage(redIds);
  const rangeBlue = evaluateRange(blueIds, map);
  const rangeRed = evaluateRange(redIds, map);
  const mobilityBlue = evaluateProfile(blueIds, 'mobility', 'Mobility');
  const mobilityRed = evaluateProfile(redIds, 'mobility', 'Mobility');
  const survivabilityBlue = evaluateProfile(blueIds, 'survivability', 'Survivability');
  const survivabilityRed = evaluateProfile(redIds, 'survivability', 'Survivability');
  const controlBlue = evaluateProfile(blueIds, 'control', 'Control');
  const controlRed = evaluateProfile(redIds, 'control', 'Control');
  const synergyBlue = evaluateSynergies(blueIds, map, blueSyn);
  const synergyRed = evaluateSynergies(redIds, map, redSyn);
  const counterBlue = evaluateCounters(counterLinks, 'blue', lanesComplete);
  const counterRed = evaluateCounters(counterLinks, 'red', lanesComplete);
  const flexibilityBlue = evaluateProfile(blueIds, 'flexibility', 'Flexibility');
  const flexibilityRed = evaluateProfile(redIds, 'flexibility', 'Flexibility');

  const dims = {
    mapSuitability: combineDimension('mapSuitability', 'Map Suitability', mapBlue, mapRed, `Evaluates each roster against ${map.name}'s sightlines, grass, walls, and objective; simplified geometry is explicitly caveated.`),
    teamComposition: combineDimension('teamComposition', 'Team Composition', compBlue, compRed, 'Evaluates combined damage distribution, range coverage, survivability, mobility, area control, objective control, and shared weaknesses rather than only maximum individual attributes.'),
    laneMatchups: combineDimension('laneMatchups', 'Lane Matchups', laneResult.blue, laneResult.red, 'Uses only explicit left/mid/right assignments. Missing assignments make this dimension provisional; pick order is never inferred.', !lanesComplete),
    rangeDistribution: combineDimension('rangeDistribution', 'Range Distribution', rangeBlue, rangeRed, `Measures average and distributed engagement range against ${map.name}'s sightlines.`),
    damageProfile: combineDimension('damageProfile', 'Damage Profile', damageBlue, damageRed, 'Evaluates average burst, sustained damage, anti-tank pressure, and distribution across the roster.'),
    mobility: combineDimension('mobility', 'Mobility', mobilityBlue, mobilityRed, 'Evaluates average mobility and concentration for flanks, dodges, and rotations.'),
    survivability: combineDimension('survivability', 'Survivability', survivabilityBlue, survivabilityRed, 'Evaluates average durability and shared fragility rather than a single highest-HP pick.'),
    controlPotential: combineDimension('controlPotential', 'Control Potential', controlBlue, controlRed, 'Evaluates average zone denial, slow/knockback/control profiles, and weakness concentration.'),
    synergies: combineDimension('synergies', 'Synergies', synergyBlue, synergyRed, 'Only mode- and map-relevant listed pairs can award a bonus; all other pairs remain conditional with zero bonus.'),
    counterRelationships: combineDimension('counterRelationships', 'Counter Relationships', counterBlue, counterRed, 'Evaluates conditional matchup notes with map relevance, lane context, reciprocal counters, and confidence; no universal hard-counter assumption.', !lanesComplete),
    draftFlexibility: combineDimension('draftFlexibility', 'Draft Flexibility', flexibilityBlue, flexibilityRed, 'Evaluates qualitative flexibility and resilience to changing match context.'),
  };

  const blueTraits = summarizeTeamTraits(blueIds, redIds, map);
  const redTraits = summarizeTeamTraits(redIds, blueIds, map);
  const uncertainty = [
    'These tactical indices are qualitative heuristic models derived from kit archetypes and map traits—not official win-rate statistics or guaranteed outcomes.',
    lanesComplete
      ? 'Lane analysis uses explicit assignments; execution, Gadgets, Star Powers, Hypercharges, and balance updates can change outcomes.'
      : 'Lane analysis is provisional because explicit left/mid/right assignments are incomplete. Pick order was not used.',
    'Unknown or unverified profiles are not guessed; missing information is listed with each dimension.',
    ...(unknownBrawlerIds.length
      ? [`Unknown Brawler IDs (${unknownBrawlerIds.join(', ')}) are excluded from profile scoring and make the analysis provisional.`]
      : []),
  ].join(' ');

  return {
    ...dims,
    dimensionsList: Object.values(dims) as DimensionEvaluation[],
    blueStrengths: blueTraits.strengths,
    blueWeaknesses: blueTraits.weaknesses,
    redStrengths: redTraits.strengths,
    redWeaknesses: redTraits.weaknesses,
    blueWinConditions: buildWinConditions('blue', blueIds, redIds, map, counterLinks),
    redWinConditions: buildWinConditions('red', redIds, blueIds, map, counterLinks),
    blueSynergiesFound: blueSyn,
    redSynergiesFound: redSyn,
    counterLinks,
    lanePairings: laneResult.pairings,
    laneAssignmentsComplete: lanesComplete,
    analysisStatus: lanesComplete ? 'complete' : 'provisional',
    dataUncertaintyNote: uncertainty,
  };
}

export function explainSinglePick(params: {
  brawlerId: string;
  side: TeamSide;
  mapId: string;
  allyIdsBefore: string[];
  enemyIds: string[];
  bannedIds: string[];
  remainingEnemyPicks: number;
  isFirstPick: boolean;
  isLastPick: boolean;
}): PickExplanation {
  const { brawlerId, side, mapId, allyIdsBefore, enemyIds, bannedIds, remainingEnemyPicks, isFirstPick, isLastPick } = params;
  const b = BRAWLERS_BY_ID[brawlerId];
  const map = MAPS_BY_ID[mapId] ?? CLEAN_MAPS[0];
  const mapScore = mapFitScoreForBrawler(b, map);

  const threatsAddressed: string[] = [];
  for (const eId of enemyIds) {
    const match = b.strongMatchups.find((m) => m.targetId === eId);
    if (match) threatsAddressed.push(`Potential answer to ${BRAWLERS_BY_ID[eId]?.name}: ${match.reason} Condition: ${match.condition}`);
  }
  if (enemyIds.some((id) => BRAWLERS_BY_ID[id]?.role === 'tank') && b.profile.antiTank >= 4) {
    threatsAddressed.push('Supplies a potential anti-tank threat against the opposing frontline; verify the current kit.');
  }
  if (map.bushDensity === 'high' && b.profile.bushScout >= 4) threatsAddressed.push(`Addresses ${map.name}'s heavy bush vision demand conditionally.`);
  if (!threatsAddressed.length) threatsAddressed.push(`Primarily offers general ${b.role.replace('-', ' ')} presence rather than a verified direct counter.`);

  const weaknessesIntroduced: string[] = [];
  const nextAllies = [...allyIdsBefore, brawlerId];
  for (const anti of detectAntiSynergy(nextAllies)) weaknessesIntroduced.push(anti);
  if (b.firstPickSafety === 'risky' && remainingEnemyPicks >= 2) weaknessesIntroduced.push(`${b.name} is vulnerable when picked early with ${remainingEnemyPicks} enemy pick(s) still remaining to counter.`);
  weaknessesIntroduced.push(...b.weaknesses.slice(0, 1));

  const punishedBy: { brawlerId: string; reason: string }[] = [];
  for (const wm of b.weakMatchups) {
    const target = BRAWLERS_BY_ID[wm.targetId];
    if (!target) continue;
    const alreadyEnemy = enemyIds.includes(wm.targetId);
    const unavailable = bannedIds.includes(wm.targetId) || nextAllies.includes(wm.targetId);
    if (alreadyEnemy) punishedBy.push({ brawlerId: wm.targetId, reason: `Already locked on enemy team; conditional note: ${wm.reason}` });
    else if (!unavailable && remainingEnemyPicks > 0) punishedBy.push({ brawlerId: wm.targetId, reason: `Possible enemy response; conditional note: ${wm.reason}` });
  }

  const taken = new Set([...bannedIds, ...nextAllies, ...enemyIds]);
  const alternatives = BRAWLERS.filter((cand) => !taken.has(cand.id))
    .map((cand) => {
      let score = mapFitScoreForBrawler(cand, map);
      if (isFirstPick && cand.firstPickSafety === 'safe') score += 16;
      if (remainingEnemyPicks > 0 && cand.firstPickSafety === 'risky') score -= 12;
      if (enemyIds.some((e) => cand.strongMatchups.some((m) => m.targetId === e))) score += 14;
      if (allyIdsBefore.some((a) => cand.synergies.some((s) => s.partnerId === a))) score += 10;
      const roleNote = cand.firstPickSafety === 'safe' && remainingEnemyPicks > 0 ? `Safer flexible ${cand.role.replace('-', ' ')} profile on ${map.name}.` : `Alternative ${cand.role.replace('-', ' ')} option offering different range/pressure trade-offs.`;
      return { brawlerId: cand.id, score, reason: roleNote };
    })
    .sort((a, b2) => b2.score - a.score)
    .slice(0, 3)
    .map(({ brawlerId: id, reason }) => ({ brawlerId: id, reason }));

  let fitLabel: PickExplanation['fitLabel'] = 'Conditional Fit';
  const alreadyHardCountered = enemyIds.some((e) => b.weakMatchups.some((w) => w.targetId === e));
  if (mapScore >= 70 && !alreadyHardCountered && !(isFirstPick && b.firstPickSafety === 'risky')) fitLabel = 'Strong Fit';
  else if (mapScore < 48 || alreadyHardCountered || (isFirstPick && b.firstPickSafety === 'risky')) fitLabel = 'Risky Fit';
  const outcome = fitLabel === 'Strong Fit' ? 'strong' : fitLabel === 'Conditional Fit' ? 'viable' : 'weak';

  const identifiedCorrectly: string[] = [];
  if (b.bestModes.includes(map.modeId)) identifiedCorrectly.push(`${b.name} is listed as a good mode fit for ${map.modeId.replace('-', ' ')}.`);
  if (map.traits.some((t) => b.favoredMapTraits.includes(t))) identifiedCorrectly.push(`Matches one of ${map.name}'s favored map characteristics.`);
  if (enemyIds.some((e) => b.strongMatchups.some((m) => m.targetId === e))) identifiedCorrectly.push('Potentially pressures an existing enemy pick under the stated conditions.');
  if (isLastPick && b.firstPickSafety === 'risky') identifiedCorrectly.push('Held a specialist threat until no enemy counter-picks remained.');
  if (!identifiedCorrectly.length) identifiedCorrectly.push(`Adds ${b.role.replace('-', ' ')} traits (${b.rangeBand} range) to the ${side === 'blue' ? 'Blue' : 'Red'} roster.`);

  const overlooked: string[] = [];
  if (alreadyHardCountered) overlooked.push(`Enemy already holds a conditional counter matchup against ${b.name}.`);
  if (isFirstPick && b.firstPickSafety === 'risky') overlooked.push(`Picking ${b.name} first exposes your team to multiple remaining counter-picks.`);
  if (map.traits.some((t) => b.vulnerableMapTraits.includes(t))) overlooked.push(`${map.name}'s terrain exposes one of ${b.name}'s listed weaknesses.`);
  for (const anti of detectAntiSynergy(nextAllies).slice(0, 1)) overlooked.push(anti);
  if (!overlooked.length && remainingEnemyPicks > 0 && punishedBy.length > 0) overlooked.push(`Still respect ${BRAWLERS_BY_ID[punishedBy[0].brawlerId]?.name} as a possible enemy response.`);
  if (!overlooked.length) overlooked.push('No major structural oversight identified; execution and explicit lane assignments still govern value.');

  const generalLesson = isFirstPick ? 'First picks protect flexibility; save fragile specialists for late draft slots when counters are locked.' : isLastPick ? 'Last pick lets you exploit exact gaps in the opposing team without fear of being counter-picked back.' : 'Always weigh map terrain, team synergy, explicit lanes, and remaining enemy picks together—not just one 1v1 matchup.';

  return {
    brawlerId,
    side,
    fitLabel,
    mapFitSummary: `${b.name} (${b.rangeBand} range) has a qualitative tactical fit score of ${mapScore}/100 on ${map.name} (${map.sightline} sightlines, ${map.bushDensity} bushes, ${map.wallDensity} walls). This is not a win probability.`,
    threatsAddressed,
    weaknessesIntroduced,
    punishedBy: punishedBy.slice(0, 3),
    strategicAlternatives: alternatives,
    feedback: {
      yourDecision: `Selected ${b.name} for ${side === 'blue' ? 'Blue Team' : 'Red Team'}.`,
      outcome,
      identifiedCorrectly,
      overlooked,
      whyItMatters: fitLabel === 'Strong Fit' ? 'This selection aligns with the map, team needs, and draft order while limiting easy punish options under the listed conditions.' : fitLabel === 'Conditional Fit' ? 'This pick can succeed if teammates cover its weaknesses and explicit lane assignments avoid unfavorable duels.' : 'This pick creates a conditional uphill battle due to terrain mismatch, early counter vulnerability, or team anti-synergy.',
      alternativeDecisions: alternatives.map((alt) => `${BRAWLERS_BY_ID[alt.brawlerId]?.name}: ${alt.reason}`),
      generalLesson,
    },
  };
}
