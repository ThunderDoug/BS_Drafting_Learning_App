import {
  DifficultyLevel,
  DraftFormat,
  GameModeDefinition,
  GameModeId,
  RoleDefinition,
  RoleId,
  TopicId,
} from '../types/domain';
import gemGrabCover from '../assets/images/map_gem_grab_cover_1798647458134.jpg';
import brawlBallCover from '../assets/images/map_brawl_ball_cover_1798647459064.jpg';
import heistCover from '../assets/images/map_heist_cover_1798647460173.jpg';
import bountyKoCover from '../assets/images/map_bounty_ko_cover_1798647460186.jpg';

export const ROLES: Record<RoleId, RoleDefinition> = {
  'damage-dealer': {
    id: 'damage-dealer',
    name: 'Damage Dealer',
    shortLabel: 'Damage',
    color: '#F59E0B',
    primaryJob: 'Win duels through consistent DPS, shred high-HP targets, and anchor lane pressure.',
    typicalWeakness: 'Can be outranged by Marksmen on open maps or poked behind cover by Artillery.',
    draftRule: 'Almost every balanced composition benefits from at least one reliable DPS threat so tanks cannot walk forward freely.',
  },
  tank: {
    id: 'tank',
    name: 'Tank',
    shortLabel: 'Tank',
    color: '#10B981',
    primaryJob: 'Absorb damage, claim contested territory, pressure objectives, and force enemies to spend ammo.',
    typicalWeakness: 'Vulnerable to high sustained DPS, anti-tank kits, and long open sightlines without approach cover.',
    draftRule: 'Draft Tanks primarily as late counterpicks or alongside speed/healing support—rarely blind first-pick on open maps.',
  },
  marksman: {
    id: 'marksman',
    name: 'Marksman',
    shortLabel: 'Marksman',
    color: '#38BDF8',
    primaryJob: 'Control long sightlines, secure picks before engagements start, and punish low-mobility targets.',
    typicalWeakness: 'Struggles when assassins close distance, when walls block angles, or when forced into close-range retakes.',
    draftRule: 'Pair Marksmen with peel or wall-break so enemies cannot hide indefinitely behind choke cover.',
  },
  artillery: {
    id: 'artillery',
    name: 'Artillery',
    shortLabel: 'Artillery',
    color: '#C084FC',
    primaryJob: 'Attack over walls, flush enemies off safe positions, and deny narrow chokes without taking return fire.',
    typicalWeakness: 'Low survivability and delayed projectiles leave them heavily exposed to wall-breakers and aggressive assassins.',
    draftRule: 'Never stack multiple throwers against open-map mobility or wall-breakers; keep Artillery as a late structural punish.',
  },
  assassin: {
    id: 'assassin',
    name: 'Assassin',
    shortLabel: 'Assassin',
    color: '#F43F5E',
    primaryJob: 'Punish isolated squishes, flank overextended mids, and create decisive elimination swings.',
    typicalWeakness: 'Easily shut down by anti-dive knockbacks, high-HP tanks, grouped positioning, or vision-rich control.',
    draftRule: 'Assassins are highest value when drafted into confirmed soft targets after enemy peel options are unavailable.',
  },
  controller: {
    id: 'controller',
    name: 'Controller',
    shortLabel: 'Controller',
    color: '#2DD4BF',
    primaryJob: 'Dictate pace, restrict enemy movement lanes, hold central zones, and establish pinch setups.',
    typicalWeakness: 'Lower burst DPS than assassins or damage dealers; can struggle to finish off healed tanks alone.',
    draftRule: 'Controllers often make the strongest early picks because they fit many maps and avoid hard one-sided counters.',
  },
  support: {
    id: 'support',
    name: 'Support',
    shortLabel: 'Support',
    color: '#A3E635',
    primaryJob: 'Amplify teammates through healing, speed, shields, spawns, or utility that transforms close matchups.',
    typicalWeakness: 'Often lower solo lane-duel threat; ineffective if paired with teammates who lack synergistic payoff.',
    draftRule: 'Evaluate Supports by what they multiply—healing enables tanks, speed enables rush pressure, range buff enables marksmen.',
  },
};

export const ROLE_LIST: RoleDefinition[] = Object.values(ROLES);

export const GAME_MODES: Record<GameModeId, GameModeDefinition> = {
  'gem-grab': {
    id: 'gem-grab',
    name: 'Gem Grab',
    objective: 'Control the central gem mine, collect 10 gems, and survive the countdown.',
    coreWinCondition: 'Sustained mid control supported by two lanes that prevent flanks and protect the gem carrier.',
    draftPriorities: [
      'A reliable mid-lane carrier with range, control, or escape value',
      'At least one aggressive or winning side lane to pinch enemy mid',
      'Balanced burst and sustain so countdown resets are possible',
    ],
    commonMistake: 'Drafting three passive snipers or three short-range brawlers with no clear gem carrier or pinch angle.',
    coverImage: gemGrabCover,
    accentColor: '#A855F7',
  },
  'brawl-ball': {
    id: 'brawl-ball',
    name: 'Brawl Ball',
    objective: 'Score two goals (or lead when time expires) while defending your goal line.',
    coreWinCondition: 'Win teamfights forward of midfield, break or leverage key defensive walls, and deny goal-line walks.',
    draftPriorities: [
      'Strong close-to-mid skirmishing and objective pressure',
      'Anti-tank DPS or knockback/slow to stop ball-carrier rushes',
      'Wall-break options when defending against tanks or offense-first comps',
    ],
    commonMistake: 'Picking low-HP marksmen with zero defense against aggressive tanks or assassins on tight midfield layouts.',
    coverImage: brawlBallCover,
    accentColor: '#3B82F6',
  },
  heist: {
    id: 'heist',
    name: 'Heist',
    objective: 'Destroy the enemy safe before they destroy yours.',
    coreWinCondition: 'Convert lane wins into safe damage—either through overwhelming base race pressure or disciplined control and counter-push.',
    draftPriorities: [
      'High safe-damage potential or long-range lane pressure to deny safe access',
      'Defenders capable of answering fast rushers and spawnables',
      'Clear understanding of offense vs defense role splits',
    ],
    commonMistake: 'Picking pure control brawlers with negligible safe DPS, or going all-in offense with no defender against fast lanes.',
    coverImage: heistCover,
    accentColor: '#F59E0B',
  },
  bounty: {
    id: 'bounty',
    name: 'Bounty',
    objective: 'Score more stars through eliminations while denying high-value deaths (and manage the blue star tiebreaker).',
    coreWinCondition: 'Safe poke, superior sightlines, and low-risk elimination threats that avoid feeding stars back.',
    draftPriorities: [
      'Long-range poke and burst threat suited to map cover',
      'Anti-dive protection so assassins do not trade up on your blue-star carrier',
      'Patience tools: wall-break, bush-scout, or artillery pinch',
    ],
    commonMistake: 'Picking reckless low-HP brawlers that feed stars quickly and surrender tempo during tiebreaker control.',
    coverImage: bountyKoCover,
    accentColor: '#38BDF8',
  },
  knockout: {
    id: 'knockout',
    name: 'Knockout',
    objective: 'Eliminate all three opposing brawlers in best-of-three rounds with no respawns.',
    coreWinCondition: 'Preserve numerical advantage, win poke trades before the closing storm, and secure decisive endgame tools.',
    draftPriorities: [
      'Survivable neutral game—avoiding free early deaths is paramount',
      'Endgame threat for tight closing poison circles (burst, mobility, or control)',
      'Wall-break or thrower answers depending on cover density',
    ],
    commonMistake: 'Drafting fragile brawlers who must commit all-in without escape or ignoring how the closing circle shifts matchups.',
    coverImage: bountyKoCover,
    accentColor: '#F43F5E',
  },
  'hot-zone': {
    id: 'hot-zone',
    name: 'Hot Zone',
    objective: 'Accumulate 100% zone capture progress faster than the enemy team.',
    coreWinCondition: 'Sustain physical presence inside or around the objective zone while forcing opponents out with area denial.',
    draftPriorities: [
      'Area denial, splash damage, or lingering zone control',
      'Durable frontline presence or regeneration to hold contested ticks',
      'Answers to throwers that punish grouped zone positioning',
    ],
    commonMistake: 'Picking single-target assassins that struggle to defend the zone even after securing isolated eliminations.',
    coverImage: gemGrabCover,
    accentColor: '#10B981',
  },
};

export const GAME_MODE_LIST: GameModeDefinition[] = Object.values(GAME_MODES);

export const DRAFT_FORMATS: DraftFormat[] = [
  {
    id: 'ranked-snake',
    name: 'Ranked Snake Draft (6 Bans)',
    description: 'Standard competitive format: 3 bans per team, then snake pick order (1–2–2–1).',
    bansPerTeam: 3,
    strategicTakeaway:
      'Blue Team gets First Pick (1st pick) to claim the safest map-defining brawler, while Red Team gets Last Pick (6th pick) to execute the hardest counterpick.',
    steps: [
      { stepIndex: 0, type: 'ban', side: 'blue', slotLabel: 'Ban 1', pickOrderLabel: 'Blue Ban 1' },
      { stepIndex: 1, type: 'ban', side: 'red', slotLabel: 'Ban 1', pickOrderLabel: 'Red Ban 1' },
      { stepIndex: 2, type: 'ban', side: 'blue', slotLabel: 'Ban 2', pickOrderLabel: 'Blue Ban 2' },
      { stepIndex: 3, type: 'ban', side: 'red', slotLabel: 'Ban 2', pickOrderLabel: 'Red Ban 2' },
      { stepIndex: 4, type: 'ban', side: 'blue', slotLabel: 'Ban 3', pickOrderLabel: 'Blue Ban 3' },
      { stepIndex: 5, type: 'ban', side: 'red', slotLabel: 'Ban 3', pickOrderLabel: 'Red Ban 3' },
      { stepIndex: 6, type: 'pick', side: 'blue', slotLabel: 'Pick 1', pickOrderLabel: '1st Pick (Blue)' },
      { stepIndex: 7, type: 'pick', side: 'red', slotLabel: 'Pick 1', pickOrderLabel: '2nd Pick (Red)' },
      { stepIndex: 8, type: 'pick', side: 'red', slotLabel: 'Pick 2', pickOrderLabel: '3rd Pick (Red)' },
      { stepIndex: 9, type: 'pick', side: 'blue', slotLabel: 'Pick 2', pickOrderLabel: '4th Pick (Blue)' },
      { stepIndex: 10, type: 'pick', side: 'blue', slotLabel: 'Pick 3', pickOrderLabel: '5th Pick (Blue)' },
      { stepIndex: 11, type: 'pick', side: 'red', slotLabel: 'Pick 3', pickOrderLabel: '6th Last Pick (Red)' },
    ],
  },
  {
    id: 'compact-4ban',
    name: 'Compact Draft (4 Bans)',
    description: 'Shorter tournament warm-up: 2 bans per team with standard snake pick order (1–2–2–1).',
    bansPerTeam: 2,
    strategicTakeaway:
      'Fewer bans leave more power picks and hard counters open—first pick safety and flexible cores matter even more.',
    steps: [
      { stepIndex: 0, type: 'ban', side: 'blue', slotLabel: 'Ban 1', pickOrderLabel: 'Blue Ban 1' },
      { stepIndex: 1, type: 'ban', side: 'red', slotLabel: 'Ban 1', pickOrderLabel: 'Red Ban 1' },
      { stepIndex: 2, type: 'ban', side: 'blue', slotLabel: 'Ban 2', pickOrderLabel: 'Blue Ban 2' },
      { stepIndex: 3, type: 'ban', side: 'red', slotLabel: 'Ban 2', pickOrderLabel: 'Red Ban 2' },
      { stepIndex: 4, type: 'pick', side: 'blue', slotLabel: 'Pick 1', pickOrderLabel: '1st Pick (Blue)' },
      { stepIndex: 5, type: 'pick', side: 'red', slotLabel: 'Pick 1', pickOrderLabel: '2nd Pick (Red)' },
      { stepIndex: 6, type: 'pick', side: 'red', slotLabel: 'Pick 2', pickOrderLabel: '3rd Pick (Red)' },
      { stepIndex: 7, type: 'pick', side: 'blue', slotLabel: 'Pick 2', pickOrderLabel: '4th Pick (Blue)' },
      { stepIndex: 8, type: 'pick', side: 'blue', slotLabel: 'Pick 3', pickOrderLabel: '5th Pick (Blue)' },
      { stepIndex: 9, type: 'pick', side: 'red', slotLabel: 'Pick 3', pickOrderLabel: '6th Last Pick (Red)' },
    ],
  },
  {
    id: 'no-ban-practice',
    name: 'Pick-Only Practice (0 Bans)',
    description: 'Pure composition and counterpick drill without a ban phase (1–2–2–1).',
    bansPerTeam: 0,
    strategicTakeaway:
      'Ideal for practicing response drafting and recognizing how open counters shape each pick slot.',
    steps: [
      { stepIndex: 0, type: 'pick', side: 'blue', slotLabel: 'Pick 1', pickOrderLabel: '1st Pick (Blue)' },
      { stepIndex: 1, type: 'pick', side: 'red', slotLabel: 'Pick 1', pickOrderLabel: '2nd Pick (Red)' },
      { stepIndex: 2, type: 'pick', side: 'red', slotLabel: 'Pick 2', pickOrderLabel: '3rd Pick (Red)' },
      { stepIndex: 3, type: 'pick', side: 'blue', slotLabel: 'Pick 2', pickOrderLabel: '4th Pick (Blue)' },
      { stepIndex: 4, type: 'pick', side: 'blue', slotLabel: 'Pick 3', pickOrderLabel: '5th Pick (Blue)' },
      { stepIndex: 5, type: 'pick', side: 'red', slotLabel: 'Pick 3', pickOrderLabel: '6th Last Pick (Red)' },
    ],
  },
];

export const TOPIC_LABELS: Record<TopicId, { label: string; description: string; recommendedModules: string[] }> = {
  'map-interpretation': {
    label: 'Map Interpretation',
    description: 'Reading sightlines, bushes, wall density, and choke geometry before picking.',
    recommendedModules: ['mod-2', 'mod-3'],
  },
  'counter-selection': {
    label: 'Counter Selection',
    description: 'Choosing effective answers without opening a worse counter-counter vulnerability.',
    recommendedModules: ['mod-5', 'mod-9'],
  },
  'composition-balance': {
    label: 'Composition Balance',
    description: 'Balancing range, damage types, survivability, and objective duties across three slots.',
    recommendedModules: ['mod-1', 'mod-4'],
  },
  'draft-order': {
    label: 'Draft Order & Bans',
    description: 'Respecting first-pick safety, double-pick pressure, last-pick leverage, and bans.',
    recommendedModules: ['mod-7', 'mod-8'],
  },
  'synergy-recognition': {
    label: 'Synergy Recognition',
    description: 'Pairing brawlers whose strengths cover each other or multiply a shared win condition.',
    recommendedModules: ['mod-6', 'mod-10'],
  },
  'opponent-adaptation': {
    label: 'Opponent Adaptation',
    description: 'Pivoting plans when enemy bans or picks disrupt your initial blueprint.',
    recommendedModules: ['mod-9', 'mod-10'],
  },
};

export const DIFFICULTY_META: Record<
  DifficultyLevel,
  { label: string; description: string; rank: number }
> = {
  beginner: {
    label: 'Beginner',
    description: 'Basic roles, maps, and simple matchups.',
    rank: 1,
  },
  intermediate: {
    label: 'Intermediate',
    description: 'Counters, synergies, and composition balance.',
    rank: 2,
  },
  advanced: {
    label: 'Advanced',
    description: 'Draft order, bans, and opponent adaptation.',
    rank: 3,
  },
  expert: {
    label: 'Expert',
    description: 'Complex matchup interactions and strategic trade-offs.',
    rank: 4,
  },
  competitive: {
    label: 'Competitive',
    description: 'Realistic competitive drafting scenarios.',
    rank: 5,
  },
};
