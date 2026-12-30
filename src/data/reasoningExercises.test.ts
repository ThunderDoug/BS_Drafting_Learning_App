import { describe, expect, it } from 'vitest';
import { BRAWLERS_BY_ID } from './brawlers';
import { MAPS_BY_ID } from './maps';
import { LEARNING_MODULES } from './modules';
import { REASONING_EXERCISES } from './reasoningExercises';

describe('transparent reasoning exercises', () => {
  it('has valid module, map, and Brawler references', () => {
    for (const exercise of REASONING_EXERCISES) {
      expect(LEARNING_MODULES.some((module) => module.id === exercise.moduleId)).toBe(true);
      expect(MAPS_BY_ID[exercise.mapId]).toBeDefined();
      for (const id of [...exercise.bluePicks, ...exercise.redPicks, ...exercise.bans]) {
        expect(BRAWLERS_BY_ID[id]).toBeDefined();
      }
      for (const option of exercise.options) {
        if (option.brawlerId) expect(BRAWLERS_BY_ID[option.brawlerId]).toBeDefined();
      }
    }
  });

  it('uses 100-point rubrics and keeps every rubric award within its criterion weight', () => {
    for (const exercise of REASONING_EXERCISES) {
      expect(exercise.rubric.reduce((sum, criterion) => sum + criterion.weight, 0)).toBe(100);
      expect(exercise.options.length).toBeGreaterThanOrEqual(3);
      expect(exercise.options.some((option) => option.outcome === 'viable')).toBe(true);
      for (const option of exercise.options) {
        for (const criterion of exercise.rubric) {
          const score = option.rubricScores?.[criterion.id];
          expect(score).toBeTypeOf('number');
          expect(score!).toBeGreaterThanOrEqual(0);
          expect(score!).toBeLessThanOrEqual(criterion.weight);
        }
        expect(option.feedback.generalLesson.length).toBeGreaterThan(0);
      }
    }
  });
});
