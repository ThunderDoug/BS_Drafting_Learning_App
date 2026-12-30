export type RoleId =
  | 'damage-dealer'
  | 'tank'
  | 'marksman'
  | 'artillery'
  | 'assassin'
  | 'controller'
  | 'support';

export type GameModeId =
  | 'gem-grab'
  | 'brawl-ball'
  | 'heist'
  | 'bounty'
  | 'knockout'
  | 'hot-zone';

export type DifficultyLevel =
  | 'beginner'
  | 'intermediate'
  | 'advanced'
  | 'expert'
  | 'competitive';

export type TopicId =
  | 'map-interpretation'
  | 'counter-selection'
  | 'composition-balance'
  | 'draft-order'
  | 'synergy-recognition'
  | 'opponent-adaptation';

export type RangeBand = 'short' | 'medium' | 'long' | 'very-long';
export type RatingLevel = 1 | 2 | 3 | 4 | 5;
export type TeamSide = 'blue' | 'red';
export type LaneId = 'left' | 'mid' | 'right';

/**
 * Explicit lane assignments, keyed by team and lane. Pick arrays deliberately
 * remain in draft order and are never used as a lane-assignment fallback.
 */
export type LaneAssignments = Record<TeamSide, Partial<Record<LaneId, string>>>;

export type ConfidenceLevel = 'low' | 'moderate' | 'high';

export interface ScoreFactor {
  label: string;
  blueContribution: number;
  redContribution: number;
  effect: 'positive' | 'negative' | 'neutral' | 'mixed';
  explanation: string;
}

export interface LaneScoreFactor {
  label: string;
  contribution: number;
  effect: 'positive' | 'negative' | 'neutral';
  explanation: string;
}

export type MapTrait =
  | 'long-sightlines'
  | 'dense-bushes'
  | 'heavy-walls'
  | 'breakable-cover'
  | 'narrow-chokes'
  | 'flank-lanes'
  | 'open-mid'
  | 'split-zones';

export interface RoleDefinition {
  id: RoleId;
  name: string;
  shortLabel: string;
  color: string;
  primaryJob: string;
  typicalWeakness: string;
  draftRule: string;
}

export interface GameModeDefinition {
  id: GameModeId;
  name: string;
  objective: string;
  coreWinCondition: string;
  draftPriorities: string[];
  commonMistake: string;
  coverImage: string;
  accentColor: string;
}

export interface MapGridZone {
  x: number; // 0..100
  y: number; // 0..100
  w: number;
  h: number;
  kind: 'wall' | 'bush' | 'water' | 'objective';
  label?: string;
}

export interface MapData {
  id: string;
  name: string;
  modeId: GameModeId;
  coverImage: string;
  sightline: 'short' | 'medium' | 'long';
  bushDensity: 'low' | 'medium' | 'high';
  wallDensity: 'low' | 'medium' | 'high';
  wallBreakValue: 'low' | 'medium' | 'high';
  traits: MapTrait[];
  summary: string;
  laneNotes: {
    left: string;
    mid: string;
    right: string;
  };
  favoredRoles: RoleId[];
  cautionRoles: RoleId[];
  structuralKey: string;
  geometry: MapGridZone[];
  dataConfidence: 'high' | 'moderate';
  dataNote?: string;
}

export interface MatchupNote {
  targetId: string;
  reason: string;
  condition: string;
  confidence: 'established' | 'situational';
}

export interface SynergyNote {
  partnerId: string;
  reason: string;
  bestModes: GameModeId[];
}

export interface BrawlerProfile {
  range: RatingLevel; // 1 close -> 5 sniper
  mobility: RatingLevel;
  survivability: RatingLevel;
  burstDamage: RatingLevel;
  sustainedDps: RatingLevel;
  control: RatingLevel; // zone denial / slow / knockback / pinch
  wallBreak: RatingLevel;
  bushScout: RatingLevel;
  safeDamage: RatingLevel; // relevance to Heist vault pressure
  antiTank: RatingLevel;
  flexibility: RatingLevel; // safe early-pick resilience
}

export interface ScopedEvidence {
  source: string;
  date: string;
  scope: 'roster-identity' | 'kit-mechanics' | 'balance-change';
  confidence: ConfidenceLevel;
  status: 'verified' | 'conflicted';
  note: string;
}

export interface BrawlerProvenance {
  dataSource: string;
  lastVerifiedAt: string | null;
  confidenceLevel: ConfidenceLevel;
  verificationStatus: 'verified' | 'unverified';
}

export interface Brawler extends BrawlerProvenance {
  entryType: 'detailed';
  id: string;
  name: string;
  initials: string;
  role: RoleId;
  secondaryRole?: RoleId;
  damageType: 'burst' | 'sustained' | 'chip' | 'area' | 'melee-burst';
  rangeBand: RangeBand;
  attackShape: 'single-shot' | 'spread' | 'volley' | 'lob' | 'pierce' | 'splash' | 'beam' | 'melee';
  bestModes: GameModeId[];
  viableModes: GameModeId[];
  favoredMapTraits: MapTrait[];
  vulnerableMapTraits: MapTrait[];
  profile: BrawlerProfile;
  strengths: string[];
  weaknesses: string[];
  strongMatchups: MatchupNote[];
  weakMatchups: MatchupNote[];
  synergies: SynergyNote[];
  commonMistakes: string[];
  strategicNotes: string;
  firstPickSafety: 'safe' | 'conditional' | 'risky';
  preferredLane: ('left' | 'mid' | 'right')[];
  crest: {
    primary: string;
    secondary: string;
    symbol:
      | 'crosshair'
      | 'shield'
      | 'flame'
      | 'bomb'
      | 'bolt'
      | 'wave'
      | 'cross'
      | 'blade'
      | 'target'
      | 'hexagon';
  };
  dataConfidence: ConfidenceLevel;
  dataNote: string;
}

/** A roster-name reference with unknown tactical values preserved explicitly. */
export interface BrawlerReference extends BrawlerProvenance {
  entryType: 'reference';
  id: string;
  name: string;
  initials: string;
  role: RoleId | null;
  damageType: Brawler['damageType'] | null;
  rangeBand: RangeBand | null;
  attackShape: Brawler['attackShape'] | null;
  bestModes: GameModeId[] | null;
  viableModes: GameModeId[] | null;
  favoredMapTraits: MapTrait[] | null;
  vulnerableMapTraits: MapTrait[] | null;
  profile: BrawlerProfile | null;
  strengths: string[] | null;
  weaknesses: string[] | null;
  strongMatchups: MatchupNote[] | null;
  weakMatchups: MatchupNote[] | null;
  synergies: SynergyNote[] | null;
  commonMistakes: string[] | null;
  strategicNotes: string | null;
  firstPickSafety: Brawler['firstPickSafety'] | null;
  preferredLane: Brawler['preferredLane'] | null;
  crest: Brawler['crest'] | null;
  dataConfidence: ConfidenceLevel;
  dataNote: string;
  /** Scoped primary evidence does not make unknown tactical fields known. */
  evidence?: ScopedEvidence[];
}

export type RosterDatabaseEntry = Brawler | BrawlerReference;

export type DraftActionType = 'ban' | 'pick';

export interface DraftStepDef {
  stepIndex: number;
  type: DraftActionType;
  side: TeamSide;
  slotLabel: string;
  pickOrderLabel: string;
}

export interface DraftFormat {
  id: string;
  name: string;
  description: string;
  bansPerTeam: number;
  steps: DraftStepDef[];
  strategicTakeaway: string;
}

export interface StructuredFeedback {
  yourDecision: string;
  outcome: 'strong' | 'viable' | 'mixed' | 'weak';
  identifiedCorrectly: string[];
  overlooked: string[];
  whyItMatters: string;
  alternativeDecisions: string[];
  generalLesson: string;
}

export interface ModuleSection {
  title: string;
  body: string;
  bullets?: string[];
  example?: {
    title: string;
    mapOrMode: string;
    explanation: string;
  };
}

export type ModuleDiagramKind =
  | 'draft-loop'
  | 'map-geometry'
  | 'lane-matchup'
  | 'comp-triangle'
  | 'counter-cycle'
  | 'synergy-web'
  | 'snake-order'
  | 'ban-funnel'
  | 'enemy-read'
  | 'pro-checklist';

export interface KnowledgeCheckQuestion {
  id: string;
  prompt: string;
  options: {
    id: string;
    label: string;
    outcome: 'strong' | 'viable' | 'weak';
    feedback: StructuredFeedback;
  }[];
  topic: TopicId;
}

export interface LearningModule {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  difficulty: DifficultyLevel;
  topics: TopicId[];
  estimatedMinutes: number;
  corePrinciple: string;
  sections: ModuleSection[];
  diagramKind: ModuleDiagramKind;
  diagramCaption: string;
  realisticScenario: {
    title: string;
    modeId: GameModeId;
    mapId: string;
    context: string;
    bluePicks: string[];
    redPicks: string[];
    question: string;
    insight: string;
  };
  knowledgeChecks: KnowledgeCheckQuestion[];
}

export type ChallengeType =
  | 'pick-best'
  | 'find-mistake'
  | 'counter-opponent'
  | 'build-comp'
  | 'adapt-strategy'
  | 'predict-outcome'
  | 'reasoning-exercise';

export interface ChallengeOption {
  id: string;
  label: string;
  sublabel?: string;
  brawlerId?: string;
  outcome: 'strong' | 'viable' | 'weak';
  topicTags: TopicId[];
  mistakeTag?: string;
  feedback: StructuredFeedback;
  /** Optional transparent rubric points used by reasoning exercises. */
  rubricScores?: Record<string, number>;
  assessmentNote?: string;
}

export interface ReasoningRubricCriterion {
  id: string;
  label: string;
  description: string;
  weight: number;
}

export interface ReasoningExercise {
  id: string;
  moduleId: string;
  title: string;
  difficulty: DifficultyLevel;
  topics: TopicId[];
  modeId: GameModeId;
  mapId: string;
  prompt: string;
  context: string;
  bluePicks: string[];
  redPicks: string[];
  bans: string[];
  rubric: ReasoningRubricCriterion[];
  options: ChallengeOption[];
}

export interface TrainingChallenge {
  id: string;
  type: ChallengeType;
  title: string;
  difficulty: DifficultyLevel;
  topics: TopicId[];
  modeId: GameModeId;
  mapId: string;
  prompt: string;
  context: string;
  bluePicks: string[];
  redPicks: string[];
  bans: string[];
  pickSide: TeamSide;
  /** Used for pick-best, find-mistake, counter-opponent, predict-outcome, and stage 1 of adapt-strategy */
  options?: ChallengeOption[];
  /** Used for adapt-strategy: second enemy shift after initial choice */
  adaptationShift?: {
    enemyNewPickId: string;
    shiftNarrative: string;
    newOptions: ChallengeOption[];
  };
  /** Used for build-comp */
  buildTarget?: {
    teamSize: number;
    requiredHint: string;
    evaluativeRules: {
      check: (brawlerIds: string[]) => boolean;
      label: string;
      correctNote: string;
      missNote: string;
    }[];
    exampleGoodComps: { ids: string[]; rationale: string }[];
    generalLesson: string;
  };
  /** Optional curated win-condition breakdown for predict-outcome */
  predictionNote?: string;
}

export interface PickExplanation {
  brawlerId: string;
  side: TeamSide;
  fitLabel: 'Strong Fit' | 'Conditional Fit' | 'Risky Fit';
  mapFitSummary: string;
  threatsAddressed: string[];
  weaknessesIntroduced: string[];
  punishedBy: { brawlerId: string; reason: string }[];
  strategicAlternatives: { brawlerId: string; reason: string }[];
  feedback: StructuredFeedback;
}

export interface DimensionEvaluation {
  id: string;
  label: string;
  blueScore: number;
  redScore: number;
  summary: string;
  factors: ScoreFactor[];
  missingInformation: string[];
  confidence: ConfidenceLevel;
  provisional?: boolean;
}

export interface LanePairing {
  lane: LaneId;
  blueId?: string;
  redId?: string;
  edge: 'blue' | 'red' | 'even';
  /** Assessment from Blue's perspective; Red is the inverse. */
  assessment: 'favorable' | 'unfavorable' | 'conditional' | 'unassigned';
  explanation: string;
  factors: LaneScoreFactor[];
  confidence: ConfidenceLevel;
  provisional: boolean;
}

export interface SynergyEvaluation {
  a: string;
  b: string;
  reason: string;
  bestModes: GameModeId[];
  conditions: string;
  confidence: ConfidenceLevel;
  mapRelevant: boolean;
  contribution: number;
}

export interface CounterEvaluation {
  winner: string;
  winnerSide: TeamSide;
  loser: string;
  reason: string;
  condition: string;
  confidence: ConfidenceLevel;
  kind: 'hard' | 'soft' | 'situational';
  mapRelevant: boolean;
  lane?: LaneId;
  contribution: number;
}

export interface DraftEvaluation {
  mapSuitability: DimensionEvaluation;
  teamComposition: DimensionEvaluation;
  laneMatchups: DimensionEvaluation;
  rangeDistribution: DimensionEvaluation;
  damageProfile: DimensionEvaluation;
  mobility: DimensionEvaluation;
  survivability: DimensionEvaluation;
  controlPotential: DimensionEvaluation;
  synergies: DimensionEvaluation;
  counterRelationships: DimensionEvaluation;
  draftFlexibility: DimensionEvaluation;
  dimensionsList: DimensionEvaluation[];
  blueStrengths: string[];
  blueWeaknesses: string[];
  redStrengths: string[];
  redWeaknesses: string[];
  blueWinConditions: string[];
  redWinConditions: string[];
  blueSynergiesFound: SynergyEvaluation[];
  redSynergiesFound: SynergyEvaluation[];
  counterLinks: CounterEvaluation[];
  lanePairings: LanePairing[];
  laneAssignmentsComplete: boolean;
  analysisStatus: 'provisional' | 'complete';
  dataUncertaintyNote: string;
}

export interface ChallengeAttempt {
  id: string;
  challengeId: string;
  challengeType: ChallengeType;
  difficulty: DifficultyLevel;
  topics: TopicId[];
  outcome: 'strong' | 'viable' | 'weak';
  correctness: 'correct' | 'viable' | 'incorrect';
  /** Null only for migrated records whose original answer was not stored. */
  selectedAnswer: string | null;
  selectedAnswerLabel: string | null;
  explanation: StructuredFeedback | null;
  explanationShown: string | null;
  /** Stable idempotency key; a new intentional retry receives a new key. */
  attemptKey: string;
  stage: 1 | 2;
  mistakeTag?: string;
  /** Null only when a legacy record did not contain a timestamp. */
  timestamp: string | null;
  summary: string;
  legacy?: boolean;
}

export interface SavedDraft {
  id: string;
  name: string;
  createdAt: string;
  modeId: GameModeId;
  mapId: string;
  formatId: string;
  bansBlue: string[];
  bansRed: string[];
  bluePicks: string[];
  redPicks: string[];
  /** Optional only for migration of version-1 drafts; new drafts always include it. */
  laneAssignments?: LaneAssignments;
  notes?: string;
}

export interface LessonProgress {
  /** Null means the event predates the schema or has not happened yet. */
  openedAt: string | null;
  lastOpenedAt: string | null;
  completedAt: string | null;
  knowledgeCheckCompletedAt: string | null;
  understandingDemonstratedAt: string | null;
  masteredAt: string | null;
  lastReviewedAt: string | null;
  reviewDueAt: string | null;
  /** Migrated completion without a reliable completion timestamp. */
  legacyCompleted?: boolean;
}

export interface KnowledgeCheckRecord {
  id: string;
  moduleId: string;
  questionId: string;
  topics: TopicId[];
  selectedAnswer: string | null;
  selectedAnswerLabel: string | null;
  outcome: 'strong' | 'viable' | 'weak';
  explanation: StructuredFeedback | null;
  explanationShown: string | null;
  attemptKey: string;
  timestamp: string | null;
  legacy?: boolean;
}

export interface ReviewHistoryEntry {
  id: string;
  moduleId: string;
  topicId: TopicId;
  score: number;
  outcome: 'strong' | 'viable' | 'weak';
  attemptedAt: string;
  nextReviewAt: string;
}

export interface Milestone {
  id: string;
  label: string;
  earnedAt: string;
}

export interface ProgressHistoryEntry {
  id: string;
  type: 'lesson-opened' | 'lesson-completed' | 'knowledge-check' | 'understanding-demonstrated' | 'review-completed' | 'mastery-earned';
  moduleId?: string;
  topicId?: TopicId;
  timestamp: string;
  detail: string;
}

export interface PlayerProgress {
  /** Storage schema version; migration preserves existing progress. */
  version: number;
  preferredDifficulty: DifficultyLevel;
  completedModuleIds: string[];
  /** Legacy aggregate retained only for backwards-compatible saved data. */
  moduleQuizScores: Record<string, Record<string, 'strong' | 'viable' | 'weak'>>;
  lessonProgress: Record<string, LessonProgress>;
  knowledgeChecks: KnowledgeCheckRecord[];
  attempts: ChallengeAttempt[];
  savedDrafts: SavedDraft[];
  reviewHistory: ReviewHistoryEntry[];
  milestones: Milestone[];
  history: ProgressHistoryEntry[];
  lastVisitedView?: string;
}

export type AppView =
  | 'home'
  | 'academy'
  | 'simulator'
  | 'challenges'
  | 'analysis'
  | 'encyclopedia'
  | 'reasoning'
  | 'dashboard';
