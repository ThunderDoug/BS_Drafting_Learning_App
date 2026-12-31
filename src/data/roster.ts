import { Brawler, BrawlerReference, RosterDatabaseEntry, ScopedEvidence } from '../types/domain';
import { BRAWLERS, BRAWLERS_BY_ID } from './brawlers';

/**
 * Community roster reconciliation fetched on 2026-12-30. The category contains
 * separate Buzz and Buzz Lightyear titles; only Buzz Lightyear is excluded because
 * the researched category marks it as Removed. This is not an official playable-roster
 * API and is deliberately not used for scoring.
 */
export const ROSTER_REFERENCE_SOURCE =
  'Fandom Category:Brawlers community reconciliation, accessed 2026-12-30; not an authoritative playable-roster source.';

const OFFICIAL_NOVEMBER_2026 = 'https://supercell.com/brawlstars/en/blog/game-updates/release-notes-november-2026/';

/** Primary evidence is scoped to facts explicitly present in the official notes. */
const OFFICIAL_REFERENCE_EVIDENCE: Record<string, ScopedEvidence[]> = {
  'Thunder Frogs': [{
    source: OFFICIAL_NOVEMBER_2026,
    date: '2026-11-11',
    scope: 'roster-identity',
    confidence: 'high',
    status: 'verified',
    note: 'Official notes introduce Thunder Frogs as Legendary Artillery and list kit names/mechanics. Numeric conflicts are not imported.',
  }],
  Rey: [{
    source: OFFICIAL_NOVEMBER_2026,
    date: '2026-11-11',
    scope: 'kit-mechanics',
    confidence: 'high',
    status: 'verified',
    note: 'Official notes introduce Rey as Mythic Marksman and describe his kit and Ruby synergy. Tactical ratings remain unknown.',
  }],
  Ruby: [{
    source: OFFICIAL_NOVEMBER_2026,
    date: '2026-11-11',
    scope: 'kit-mechanics',
    confidence: 'high',
    status: 'verified',
    note: 'Official notes introduce Ruby as Mythic Damage Dealer and describe her kit and Rey synergy. Tactical ratings remain unknown.',
  }],
};

export const ROSTER_REFERENCE_NAMES = [
  '8-Bit', 'Alli', 'Amber', 'Angelo', 'Ash', 'Barley', 'Bea', 'Belle', 'Berry',
  'Bibi', 'Bo', 'Bolt', 'Bonnie', 'Brock', 'Bull', 'Buster', 'Buzz', 'Byron',
  'Carl', 'Charlie', 'Chester', 'Chuck', 'Clancy', 'Colette', 'Colt', 'Cordelius',
  'Cosmo', 'Crow', 'Damian', 'Darryl', 'Doug', 'Draco', 'Dynamike', 'Edgar',
  'El Primo', 'Emz', 'Eve', 'Fang', 'Finx', 'Frank', 'Gale', 'Gene', 'Gigi',
  'Glowy', 'Gray', 'Griff', 'Grom', 'Gus', 'Hank', 'Jacky', 'Jae-yong', 'Janet',
  'Jessie', 'Juju', 'Kaze', 'Kenji', 'Kit', 'Larry & Lawrie', 'Leon', 'Lily',
  'Lola', 'Lou', 'Lumi', 'Maisie', 'Mandy', 'Max', 'Meeple', 'Meg', 'Melodie',
  'Mico', 'Mina', 'Moe', 'Mortis', 'Mr. P', 'Najia', 'Nani', 'Nita', 'Nori',
  'Ollie', 'Otis', 'Pam', 'Pearl', 'Penny', 'Pierce', 'Piper', 'Poco', 'R-T',
  'Rey', 'Rico', 'Rosa', 'Ruby', 'Ruffs', 'Sam', 'Sandy', 'Shade', 'Shelly',
  'Sirius', 'Spike', 'Sprout', 'Squeak', 'Starr Nova', 'Stu', 'Surge', 'Tara',
  'Thunder Frogs', 'Tick', 'Trunk', 'Vince', 'Wendy', 'Willow', 'Ziggy',
] as const;

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function initials(name: string): string {
  const words = name.replace(/&/g, ' ').split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0]).join('').toUpperCase() || name.slice(0, 2).toUpperCase();
}

function makeReference(name: string): BrawlerReference {
  return {
    entryType: 'reference',
    id: slugify(name),
    name,
    initials: initials(name),
    role: null,
    damageType: null,
    rangeBand: null,
    attackShape: null,
    bestModes: null,
    viableModes: null,
    favoredMapTraits: null,
    vulnerableMapTraits: null,
    profile: null,
    strengths: null,
    weaknesses: null,
    strongMatchups: null,
    weakMatchups: null,
    synergies: null,
    commonMistakes: null,
    strategicNotes: null,
    firstPickSafety: null,
    preferredLane: null,
    crest: null,
    dataSource: ROSTER_REFERENCE_SOURCE,
    lastVerifiedAt: null,
    confidenceLevel: 'low',
    verificationStatus: 'unverified',
    dataConfidence: 'low',
    dataNote: 'Roster name only. Tactical fields are unknown and must not be inferred or scored.',
    evidence: OFFICIAL_REFERENCE_EVIDENCE[name] ?? [],
  };
}

export const ROSTER_REFERENCE: BrawlerReference[] = ROSTER_REFERENCE_NAMES.map(makeReference);

/** Detailed profiles take precedence over same-named unverified references. */
export const ROSTER_DATABASE: RosterDatabaseEntry[] = [
  ...BRAWLERS,
  ...ROSTER_REFERENCE.filter((entry) => !BRAWLERS_BY_ID[entry.id]),
];

export const ROSTER_BY_ID: Record<string, RosterDatabaseEntry> = Object.fromEntries(
  ROSTER_DATABASE.map((entry) => [entry.id, entry])
);

export function isDetailedBrawler(entry: RosterDatabaseEntry): entry is Brawler {
  return entry.entryType === 'detailed';
}
