import { BRAWLERS, BRAWLERS_BY_ID } from '../data/brawlers';
import { MAPS_BY_ID } from '../data/maps';
import {
  Brawler,
  DimensionEvaluation,
  DraftEvaluation,
  LanePairing,
  MapData,
  PickExplanation,
  TeamSide,
} from '../types/domain';

function clamp(v: number, min = 15, max = 96): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function avg(nums: number[], fallback = 0): number {
  if (!nums.length) return fallback;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function mapFitScoreForBrawler(b: Brawler, map: MapData): number {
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

  return clamp(score, 12, 98);
}

function findTeamSynergies(ids: string[]): { a: string; b: string; reason: string }[] {
  const out: { a: string; b: string; reason: string }[] = [];
  const seen = new Set<string>();
  for (const idA of ids) {
    const bA = BRAWLERS_BY_ID[idA];
    if (!bA) continue;
    for (const syn of bA.synergies) {
      if (ids.includes(syn.partnerId)) {
        const key = [idA, syn.partnerId].sort().join('|');
        if (!seen.has(key)) {
          seen.add(key);
          out.push({ a: idA, b: syn.partnerId, reason: syn.reason });
        }
      }
    }
  }
  return out;
}

function detectAntiSynergy(ids: string[]): string[] {
  const warnings: string[] = [];
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  const wallBreakers = brawlers.filter((b) => b.profile.wallBreak >= 4);
  const wallDependent = brawlers.filter((b) => b.role === 'artillery' || b.id === 'rico');
  if (wallBreakers.length > 0 && wallDependent.length > 0) {
    warnings.push(
      `Terrain conflict: ${wallBreakers.map((b) => b.name).join('/')} wants walls opened while ${wallDependent
        .map((b) => b.name)
        .join('/')} relies on intact cover.`
    );
  }
  const passiveUtility = brawlers.filter((b) => b.profile.burstDamage <= 2 && b.profile.sustainedDps <= 2);
  if (passiveUtility.length >= 2 && brawlers.length === 3) {
    warnings.push('Low kill threat: stacking multiple utility/chip picks makes finishing tanks difficult.');
  }
  const shortRanged = brawlers.filter((b) => b.profile.range <= 2);
  if (shortRanged.length >= 3) {
    warnings.push('Range bottleneck: three short-range slots risk getting kited before reaching objectives.');
  }
  const fragile = brawlers.filter((b) => b.profile.survivability <= 2);
  if (fragile.length >= 3) {
    warnings.push('Fragile composition: three low-HP picks expose the team to assassin dives and burst wipes.');
  }
  return warnings;
}

function scoreCompositionBalance(ids: string[], map: MapData): number {
  if (!ids.length) return 50;
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  let score = 55;
  const roles = new Set(brawlers.map((b) => b.role));
  if (roles.size === brawlers.length) score += 14;
  else if (roles.size === 1 && brawlers.length >= 2) score -= 22;

  const hasDps = brawlers.some((b) => b.profile.sustainedDps >= 4 || b.profile.burstDamage >= 4);
  const hasControl = brawlers.some((b) => b.profile.control >= 4);
  const hasAntiTank = brawlers.some((b) => b.profile.antiTank >= 4);
  const hasScout = brawlers.some((b) => b.profile.bushScout >= 3);

  if (hasDps) score += 10;
  else if (brawlers.length >= 2) score -= 14;

  if (hasControl) score += 8;
  if (hasAntiTank) score += 6;
  if (map.bushDensity === 'high') score += hasScout ? 8 : -14;

  const anti = detectAntiSynergy(ids);
  score -= anti.length * 9;

  return clamp(score);
}

function getCounterLinks(
  blueIds: string[],
  redIds: string[]
): { winner: string; winnerSide: TeamSide; loser: string; reason: string }[] {
  const links: { winner: string; winnerSide: TeamSide; loser: string; reason: string }[] = [];
  for (const bId of blueIds) {
    const b = BRAWLERS_BY_ID[bId];
    if (!b) continue;
    for (const m of b.strongMatchups) {
      if (redIds.includes(m.targetId)) {
        links.push({ winner: bId, winnerSide: 'blue', loser: m.targetId, reason: m.reason });
      }
    }
  }
  for (const rId of redIds) {
    const r = BRAWLERS_BY_ID[rId];
    if (!r) continue;
    for (const m of r.strongMatchups) {
      if (blueIds.includes(m.targetId)) {
        links.push({ winner: rId, winnerSide: 'red', loser: m.targetId, reason: m.reason });
      }
    }
  }
  return links;
}

function buildLanePairings(blueIds: string[], redIds: string[], map: MapData): LanePairing[] {
  const lanes: ('Left Lane' | 'Mid Lane' | 'Right Lane')[] = ['Left Lane', 'Mid Lane', 'Right Lane'];
  return lanes.map((lane, idx) => {
    const blueId = blueIds[idx];
    const redId = redIds[idx];
    if (!blueId && !redId) {
      return { lane, edge: 'even', explanation: 'Open lane—no Brawlers assigned yet.' };
    }
    if (blueId && !redId) {
      const b = BRAWLERS_BY_ID[blueId];
      return { lane, blueId, edge: 'blue', explanation: `${b?.name ?? blueId} currently holds uncontested lane pressure.` };
    }
    if (!blueId && redId) {
      const r = BRAWLERS_BY_ID[redId];
      return { lane, redId, edge: 'red', explanation: `${r?.name ?? redId} currently holds uncontested lane pressure.` };
    }
    const b = BRAWLERS_BY_ID[blueId!]!;
    const r = BRAWLERS_BY_ID[redId!]!;

    const bBeatsR = b.strongMatchups.find((m) => m.targetId === r.id);
    const rBeatsB = r.strongMatchups.find((m) => m.targetId === b.id);
    if (bBeatsR && !rBeatsB) {
      return { lane, blueId, redId, edge: 'blue', explanation: `${b.name} gains an edge: ${bBeatsR.reason}` };
    }
    if (rBeatsB && !bBeatsR) {
      return { lane, blueId, redId, edge: 'red', explanation: `${r.name} gains an edge: ${rBeatsB.reason}` };
    }

    const bFit = mapFitScoreForBrawler(b, map);
    const rFit = mapFitScoreForBrawler(r, map);
    const diff = bFit - rFit;
    if (diff >= 12) {
      return {
        lane,
        blueId,
        redId,
        edge: 'blue',
        explanation: `${b.name} fits ${map.name} terrain more comfortably than ${r.name} (lane swap possible for Red).`,
      };
    }
    if (diff <= -12) {
      return {
        lane,
        blueId,
        redId,
        edge: 'red',
        explanation: `${r.name} fits ${map.name} terrain more comfortably than ${b.name} (lane swap possible for Blue).`,
      };
    }
    return {
      lane,
      blueId,
      redId,
      edge: 'even',
      explanation: `Contested lane between ${b.name} and ${r.name}; execution, cover usage, and teammate pinch timing decide priority.`,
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

  if (map.sightline === 'long' && avgRange >= 4) {
    strengths.push('Strong sightline alignment for long-range neutral control.');
  }
  if (map.sightline === 'long' && avgRange <= 2.6) {
    weaknesses.push('Under-ranged for long sightlines—risks getting poked down before crossing mid.');
  }
  if (avgControl >= 3.8) strengths.push('High map/zone control potential to dictate tempo and chokes.');
  if (avgControl <= 2.3) weaknesses.push('Limited crowd control or area denial against coordinated pushes.');
  if (avgSurv >= 3.7) strengths.push('Durable frontline absorbs poke and holds objective ground.');
  if (avgSurv <= 2.2) weaknesses.push('Low durability—vulnerable to coordinated dives or burst picks.');
  if (avgMob >= 3.8) strengths.push('High mobility enables fast flanks, dodging, and rotations.');
  if (maxAntiTank >= 4) strengths.push('Reliable anti-tank threat prevents free frontline advances.');
  if (maxAntiTank <= 2 && oppIds.some((id) => BRAWLERS_BY_ID[id]?.role === 'tank')) {
    weaknesses.push('Low anti-tank DPS against opposing frontline durability.');
  }
  if (maxWallBreak >= 4) strengths.push('Wall-break capability can neutralize thrower pockets and open lanes.');
  if (map.bushDensity === 'high' && maxScout <= 2) {
    weaknesses.push('Weak bush-scouting risks losing flank vision on dense grass.');
  }
  if (map.modeId === 'heist') {
    if (avgSafe >= 3.6) strengths.push('Strong Heist safe-damage conversion once lanes open.');
    else if (avgSafe <= 2.4) weaknesses.push('Limited safe-damage pressure—may struggle to win base races.');
  }

  for (const w of detectAntiSynergy(ids)) {
    weaknesses.push(w);
  }
  if (!strengths.length) strengths.push('Balanced baseline tools across skirmishes; relies on clean execution.');
  if (!weaknesses.length) weaknesses.push('Few glaring gaps—vulnerable mainly to outplays or sharp lane swaps.');

  return { strengths: strengths.slice(0, 4), weaknesses: weaknesses.slice(0, 4) };
}

function buildWinConditions(
  side: TeamSide,
  ids: string[],
  oppIds: string[],
  map: MapData,
  counterLinks: { winner: string; winnerSide: TeamSide; loser: string; reason: string }[]
): string[] {
  const brawlers = ids.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  const oppBrawlers = oppIds.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  if (!brawlers.length) return ['Lock Brawlers to inspect conditional win paths.'];

  const label = side === 'blue' ? 'Blue Team' : 'Red Team';
  const conds: string[] = [];

  const myAvgRange = avg(brawlers.map((b) => b.profile.range));
  const oppAvgRange = avg(oppBrawlers.map((b) => b.profile.range), 3);

  if (myAvgRange - oppAvgRange >= 0.7) {
    conds.push(`${label} gains an advantage if it holds open sightlines and pokes opponents down before they close distance.`);
  } else if (oppAvgRange - myAvgRange >= 0.7) {
    conds.push(`${label} gains an advantage if it uses cover, bushes, or coordinated dives to collapse the range gap.`);
  }

  const wallBreakers = brawlers.filter((b) => b.profile.wallBreak >= 4);
  const oppWallUsers = oppBrawlers.filter((b) => b.role === 'artillery' || b.id === 'rico');
  if (wallBreakers.length && oppWallUsers.length) {
    conds.push(
      `Opening enemy cover early with ${wallBreakers.map((b) => b.name).join('/')} strips ${oppWallUsers
        .map((b) => b.name)
        .join('/')} of safe pockets.`
    );
  }

  const myCounters = counterLinks.filter((c) => c.winnerSide === side);
  if (myCounters.length > 0) {
    const first = myCounters[0];
    conds.push(
      `Finding the lane pairing of ${BRAWLERS_BY_ID[first.winner]?.name} into ${BRAWLERS_BY_ID[first.loser]?.name} creates structural tempo.`
    );
  }

  if (map.modeId === 'heist') {
    const safeAvg = avg(brawlers.map((b) => b.profile.safeDamage));
    conds.push(
      safeAvg >= 3.5
        ? 'Converting single lane wins into aggressive safe-damage pushes forces defensive panic.'
        : 'Winning neutral space patiently and denying enemy crossings matters more than racing safes directly.'
    );
  } else if (map.modeId === 'hot-zone') {
    conds.push('Forcing enemies off the objective circle with area control or coordinated pinches wins tick tempo.');
  } else if (map.modeId === 'knockout' || map.modeId === 'bounty') {
    conds.push('Avoiding careless early eliminations lets range/utility synergies dictate the late-round pace.');
  }

  if (!conds.length) {
    conds.push(`${label} wins through disciplined lane swaps, clean pinch timing, and preserving core objective tools.`);
  }

  return conds.slice(0, 3);
}

export function evaluateDraft(mapId: string, blueIds: string[], redIds: string[]): DraftEvaluation {
  const map = MAPS_BY_ID[mapId];
  const blueB = blueIds.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);
  const redB = redIds.map((id) => BRAWLERS_BY_ID[id]).filter(Boolean);

  const blueMapScore = blueB.length ? clamp(avg(blueB.map((b) => mapFitScoreForBrawler(b, map)))) : 50;
  const redMapScore = redB.length ? clamp(avg(redB.map((b) => mapFitScoreForBrawler(b, map)))) : 50;

  const blueCompScore = scoreCompositionBalance(blueIds, map);
  const redCompScore = scoreCompositionBalance(redIds, map);

  const counterLinks = getCounterLinks(blueIds, redIds);
  const lanePairings = buildLanePairings(blueIds, redIds, map);

  const blueLaneEdges = lanePairings.filter((l) => l.edge === 'blue').length;
  const redLaneEdges = lanePairings.filter((l) => l.edge === 'red').length;
  const blueLaneScore = clamp(50 + (blueLaneEdges - redLaneEdges) * 14);
  const redLaneScore = clamp(50 + (redLaneEdges - blueLaneEdges) * 14);

  const blueRangeAvg = avg(blueB.map((b) => b.profile.range), 3);
  const redRangeAvg = avg(redB.map((b) => b.profile.range), 3);
  const targetRange = map.sightline === 'long' ? 4.4 : map.sightline === 'medium' ? 3.2 : 2.3;
  const blueRangeScore = blueB.length ? clamp(88 - Math.abs(blueRangeAvg - targetRange) * 18) : 50;
  const redRangeScore = redB.length ? clamp(88 - Math.abs(redRangeAvg - targetRange) * 18) : 50;

  const scoreDamage = (list: Brawler[]) => {
    if (!list.length) return 50;
    const burst = Math.max(...list.map((b) => b.profile.burstDamage));
    const dps = Math.max(...list.map((b) => b.profile.sustainedDps));
    const antiTank = Math.max(...list.map((b) => b.profile.antiTank));
    const base = (burst + dps + antiTank) / 3;
    return clamp(base * 18 + 6);
  };

  const blueSyn = findTeamSynergies(blueIds);
  const redSyn = findTeamSynergies(redIds);
  const blueSynScore = blueB.length ? clamp(52 + blueSyn.length * 16 - detectAntiSynergy(blueIds).length * 14) : 50;
  const redSynScore = redB.length ? clamp(52 + redSyn.length * 16 - detectAntiSynergy(redIds).length * 14) : 50;

  const blueCounterCount = counterLinks.filter((c) => c.winnerSide === 'blue').length;
  const redCounterCount = counterLinks.filter((c) => c.winnerSide === 'red').length;
  const blueCounterScore = clamp(50 + (blueCounterCount - redCounterCount) * 15);
  const redCounterScore = clamp(50 + (redCounterCount - blueCounterCount) * 15);

  const dims = {
    mapSuitability: {
      id: 'mapSuitability',
      label: 'Map Suitability',
      blueScore: blueMapScore,
      redScore: redMapScore,
      summary: `Evaluates how well each roster matches ${map.name}'s sightlines (${map.sightline}), grass (${map.bushDensity}), walls (${map.wallDensity}), and mode objective.`,
    },
    teamComposition: {
      id: 'teamComposition',
      label: 'Team Composition',
      blueScore: blueCompScore,
      redScore: redCompScore,
      summary: 'Checks role diversity, kill threat, scouting, and absence of shared single-counter vulnerabilities.',
    },
    laneMatchups: {
      id: 'laneMatchups',
      label: 'Lane Matchups',
      blueScore: blueLaneScore,
      redScore: redLaneScore,
      summary: 'Compares paired slots across Left, Mid, and Right lanes (noting that teams can swap lanes in-game).',
    },
    rangeDistribution: {
      id: 'rangeDistribution',
      label: 'Range Distribution',
      blueScore: blueRangeScore,
      redScore: redRangeScore,
      summary: `Measures alignment between team reach and ${map.name}'s ideal engagement distance.`,
    },
    damageProfile: {
      id: 'damageProfile',
      label: 'Damage Profile',
      blueScore: scoreDamage(blueB),
      redScore: scoreDamage(redB),
      summary: 'Weighs burst finish threat, sustained DPS, and anti-tank pressure across the three slots.',
    },
    mobility: {
      id: 'mobility',
      label: 'Mobility',
      blueScore: blueB.length ? clamp(avg(blueB.map((b) => b.profile.mobility)) * 18 + 8) : 50,
      redScore: redB.length ? clamp(avg(redB.map((b) => b.profile.mobility)) * 18 + 8) : 50,
      summary: 'Ability to flank, dodge linear projectiles, chase goals/safes, and collapse onto pinch opportunities.',
    },
    survivability: {
      id: 'survivability',
      label: 'Survivability',
      blueScore: blueB.length ? clamp(avg(blueB.map((b) => b.profile.survivability)) * 18 + 8) : 50,
      redScore: redB.length ? clamp(avg(redB.map((b) => b.profile.survivability)) * 18 + 8) : 50,
      summary: 'HP pool, defensive shields/escapes, and resistance to quick eliminations.',
    },
    controlPotential: {
      id: 'controlPotential',
      label: 'Control Potential',
      blueScore: blueB.length ? clamp(avg(blueB.map((b) => b.profile.control)) * 18 + 8) : 50,
      redScore: redB.length ? clamp(avg(redB.map((b) => b.profile.control)) * 18 + 8) : 50,
      summary: 'Zone denial, lingering hazards, slow/knockback, and capacity to force opponents off objectives.',
    },
    synergies: {
      id: 'synergies',
      label: 'Synergies',
      blueScore: blueSynScore,
      redScore: redSynScore,
      summary: 'Positive partner interactions minus terrain or role anti-synergies.',
    },
    counterRelationships: {
      id: 'counterRelationships',
      label: 'Counter Relationships',
      blueScore: blueCounterScore,
      redScore: redCounterScore,
      summary: 'Direct established matchup edges present between Blue and Red rosters.',
    },
    draftFlexibility: {
      id: 'draftFlexibility',
      label: 'Draft Flexibility',
      blueScore: blueB.length ? clamp(avg(blueB.map((b) => b.profile.flexibility)) * 18 + 8) : 50,
      redScore: redB.length ? clamp(avg(redB.map((b) => b.profile.flexibility)) * 18 + 8) : 50,
      summary: 'Resilience to lane swaps, counter-picks, and changing match tempo.',
    },
  };

  const blueTraits = summarizeTeamTraits(blueIds, redIds, map);
  const redTraits = summarizeTeamTraits(redIds, blueIds, map);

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
    lanePairings,
    dataUncertaintyNote:
      'These tactical indices are qualitative heuristic models derived from kit archetypes and map traits—not official win-rate statistics. Execution, Gadgets, Star Powers, Hypercharges, and balance updates always shift real match outcomes.',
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
  const {
    brawlerId,
    side,
    mapId,
    allyIdsBefore,
    enemyIds,
    bannedIds,
    remainingEnemyPicks,
    isFirstPick,
    isLastPick,
  } = params;

  const b = BRAWLERS_BY_ID[brawlerId];
  const map = MAPS_BY_ID[mapId];
  const mapScore = mapFitScoreForBrawler(b, map);

  const threatsAddressed: string[] = [];
  for (const eId of enemyIds) {
    const match = b.strongMatchups.find((m) => m.targetId === eId);
    if (match) {
      threatsAddressed.push(`Answers ${BRAWLERS_BY_ID[eId]?.name}: ${match.reason}`);
    }
  }
  if (enemyIds.some((id) => BRAWLERS_BY_ID[id]?.role === 'tank') && b.profile.antiTank >= 4) {
    threatsAddressed.push('Supplies dedicated anti-tank damage against the opposing frontline.');
  }
  if (map.bushDensity === 'high' && b.profile.bushScout >= 4) {
    threatsAddressed.push(`Addresses ${map.name}'s heavy bush vision demand.`);
  }
  if (!threatsAddressed.length) {
    threatsAddressed.push(`Primarily offers general ${b.role.replace('-', ' ')} presence rather than a direct counter.`);
  }

  const weaknessesIntroduced: string[] = [];
  const nextAllies = [...allyIdsBefore, brawlerId];
  for (const anti of detectAntiSynergy(nextAllies)) {
    weaknessesIntroduced.push(anti);
  }
  if (b.firstPickSafety === 'risky' && remainingEnemyPicks >= 2) {
    weaknessesIntroduced.push(
      `${b.name} is vulnerable when picked early with ${remainingEnemyPicks} enemy pick(s) still remaining to counter.`
    );
  }
  for (const w of b.weaknesses.slice(0, 1)) {
    weaknessesIntroduced.push(w);
  }

  const punishedBy: { brawlerId: string; reason: string }[] = [];
  for (const wm of b.weakMatchups) {
    const target = BRAWLERS_BY_ID[wm.targetId];
    if (!target) continue;
    const alreadyEnemy = enemyIds.includes(wm.targetId);
    const unavailable = bannedIds.includes(wm.targetId) || nextAllies.includes(wm.targetId);
    if (alreadyEnemy) {
      punishedBy.push({ brawlerId: wm.targetId, reason: `Already locked on enemy team: ${wm.reason}` });
    } else if (!unavailable && remainingEnemyPicks > 0) {
      punishedBy.push({ brawlerId: wm.targetId, reason: `Available enemy response: ${wm.reason}` });
    }
  }

  // Strategic alternatives (never single "recommended" answer — offer 2–3 distinct reasoning profiles)
  const taken = new Set([...bannedIds, ...nextAllies, ...enemyIds]);
  const alternatives = BRAWLERS.filter((cand) => !taken.has(cand.id))
    .map((cand) => {
      let score = mapFitScoreForBrawler(cand, map);
      if (isFirstPick && cand.firstPickSafety === 'safe') score += 16;
      if (remainingEnemyPicks > 0 && cand.firstPickSafety === 'risky') score -= 12;
      if (enemyIds.some((e) => cand.strongMatchups.some((m) => m.targetId === e))) score += 14;
      if (allyIdsBefore.some((a) => cand.synergies.some((s) => s.partnerId === a))) score += 10;
      const roleNote =
        cand.firstPickSafety === 'safe' && remainingEnemyPicks > 0
          ? `Safer flexible ${cand.role.replace('-', ' ')} profile on ${map.name}.`
          : `Alternative ${cand.role.replace('-', ' ')} option offering different range/pressure trade-offs.`;
      return { brawlerId: cand.id, score, reason: roleNote };
    })
    .sort((a, b2) => b2.score - a.score)
    .slice(0, 3)
    .map(({ brawlerId: id, reason }) => ({ brawlerId: id, reason }));

  let fitLabel: PickExplanation['fitLabel'] = 'Conditional Fit';
  const alreadyHardCountered = enemyIds.some((e) => b.weakMatchups.some((w) => w.targetId === e));
  if (mapScore >= 70 && !alreadyHardCountered && !(isFirstPick && b.firstPickSafety === 'risky')) {
    fitLabel = 'Strong Fit';
  } else if (mapScore < 48 || alreadyHardCountered || (isFirstPick && b.firstPickSafety === 'risky')) {
    fitLabel = 'Risky Fit';
  }

  const outcome = fitLabel === 'Strong Fit' ? 'strong' : fitLabel === 'Conditional Fit' ? 'viable' : 'weak';

  const identifiedCorrectly: string[] = [];
  if (b.bestModes.includes(map.modeId)) identifiedCorrectly.push(`${b.name} naturally fits ${map.modeId.replace('-', ' ')} objectives.`);
  if (map.traits.some((t) => b.favoredMapTraits.includes(t))) {
    identifiedCorrectly.push(`Matches ${map.name}'s favored map geometry.`);
  }
  if (enemyIds.some((e) => b.strongMatchups.some((m) => m.targetId === e))) {
    identifiedCorrectly.push('Directly pressures an existing enemy pick.');
  }
  if (isLastPick && b.firstPickSafety === 'risky') {
    identifiedCorrectly.push('Smartly held a specialist threat until no enemy counter-picks remained.');
  }
  if (!identifiedCorrectly.length) {
    identifiedCorrectly.push(`Adds ${b.role.replace('-', ' ')} traits (${b.rangeBand} range) to the ${side === 'blue' ? 'Blue' : 'Red'} roster.`);
  }

  const overlooked: string[] = [];
  if (alreadyHardCountered) {
    overlooked.push(`Enemy already holds a direct counter matchup against ${b.name}.`);
  }
  if (isFirstPick && b.firstPickSafety === 'risky') {
    overlooked.push(`Picking ${b.name} first exposes your team to multiple remaining counter-picks.`);
  }
  if (map.traits.some((t) => b.vulnerableMapTraits.includes(t))) {
    overlooked.push(`${map.name}'s terrain exposes one of ${b.name}'s known weaknesses.`);
  }
  for (const anti of detectAntiSynergy(nextAllies).slice(0, 1)) {
    overlooked.push(anti);
  }
  if (!overlooked.length && remainingEnemyPicks > 0 && punishedBy.length > 0) {
    overlooked.push(`Still respect ${BRAWLERS_BY_ID[punishedBy[0].brawlerId]?.name} as a possible enemy response.`);
  }
  if (!overlooked.length) {
    overlooked.push('No major structural oversight—execution and lane assignments now govern value.');
  }

  const generalLesson = isFirstPick
    ? 'First picks protect flexibility; save fragile specialists for late draft slots when counters are locked.'
    : isLastPick
    ? 'Last pick lets you exploit exact gaps in the opposing team without fear of being counter-picked back.'
    : 'Always weigh map terrain, team synergy, and remaining enemy picks together—not just one 1v1 matchup.';

  return {
    brawlerId,
    side,
    fitLabel,
    mapFitSummary: `${b.name} (${b.rangeBand} range) has a tactical fit score of ${mapScore}/100 on ${map.name} (${map.sightline} sightlines, ${map.bushDensity} bushes, ${map.wallDensity} walls).`,
    threatsAddressed,
    weaknessesIntroduced,
    punishedBy: punishedBy.slice(0, 3),
    strategicAlternatives: alternatives,
    feedback: {
      yourDecision: `Selected ${b.name} for ${side === 'blue' ? 'Blue Team' : 'Red Team'}.`,
      outcome,
      identifiedCorrectly,
      overlooked,
      whyItMatters:
        fitLabel === 'Strong Fit'
          ? 'This selection aligns with the map, team needs, and draft order while limiting easy punish options.'
          : fitLabel === 'Conditional Fit'
          ? 'This pick can succeed if your teammates cover its weaknesses and lane assignments avoid unfavorable duels.'
          : 'This pick creates a structural uphill battle—either due to terrain mismatch, early counter vulnerability, or team anti-synergy.',
      alternativeDecisions: alternatives.map(
        (alt) => `${BRAWLERS_BY_ID[alt.brawlerId]?.name}: ${alt.reason}`
      ),
      generalLesson,
    },
  };
}
