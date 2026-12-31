import { describe, expect, it } from 'vitest';
import { BRAWLERS } from './brawlers';
import { ROSTER_DATABASE, ROSTER_REFERENCE, isDetailedBrawler } from './roster';

describe('brawler roster database', () => {
  it('contains 111 unique community reference names and preserves unknown fields', () => {
    expect(ROSTER_REFERENCE).toHaveLength(111);
    expect(new Set(ROSTER_REFERENCE.map((entry) => entry.name)).size).toBe(111);
    expect(ROSTER_REFERENCE.some((entry) => entry.name === 'Buzz Lightyear')).toBe(false);
    for (const entry of ROSTER_REFERENCE) {
      expect(entry.entryType).toBe('reference');
      expect(entry.profile).toBeNull();
      expect(entry.role).toBeNull();
      expect(entry.bestModes).toBeNull();
      expect(entry.strongMatchups).toBeNull();
      expect(entry.synergies).toBeNull();
      expect(entry.lastVerifiedAt).toBeNull();
      expect(entry.confidenceLevel).toBe('low');
      expect(entry.verificationStatus).toBe('unverified');
    }
  });

  it('deduplicates detailed profiles and gives every entry provenance', () => {
    expect(ROSTER_DATABASE).toHaveLength(111);
    expect(new Set(ROSTER_DATABASE.map((entry) => entry.id)).size).toBe(111);
    expect(ROSTER_DATABASE.filter(isDetailedBrawler)).toHaveLength(BRAWLERS.length);
    for (const entry of ROSTER_DATABASE) {
      expect(entry.dataSource.length).toBeGreaterThan(0);
      expect(['low', 'moderate', 'high']).toContain(entry.confidenceLevel);
      expect(['verified', 'unverified']).toContain(entry.verificationStatus);
    }
  });

  it('keeps official scoped evidence separate from unknown tactical profiles', () => {
    for (const name of ['Thunder Frogs', 'Rey', 'Ruby']) {
      const entry = ROSTER_REFERENCE.find((item) => item.name === name);
      expect(entry?.evidence?.length).toBe(1);
      expect(entry?.evidence?.[0].date).toBe('2026-11-11');
      expect(entry?.evidence?.[0].status).toBe('verified');
      expect(entry?.profile).toBeNull();
      expect(entry?.strongMatchups).toBeNull();
      expect(entry?.confidenceLevel).toBe('low');
      expect(entry?.verificationStatus).toBe('unverified');
    }
  });

  it('does not mark baseline qualitative profiles as verified', () => {
    for (const entry of BRAWLERS) {
      expect(entry.verificationStatus).toBe('unverified');
      expect(entry.lastVerifiedAt).toBeNull();
      expect(entry.confidenceLevel).toBe('low');
    }
  });
});
