import { describe, expect, it } from 'vitest';
import { christmasTreeLights } from './tree-lights';
import { koreanDay } from './visitor-notice';
import {
  YearEndFireworks,
  fireworkSparks,
  litBulbs,
  newYearGuests,
  yearEndState,
  yearSignLayout,
} from './year-end';

describe('year-end dates', () => {
  it('counts down from December 26 and celebrates only January 1', () => {
    expect(yearEndState('2026-12-25')).toEqual({ phase: 'none' });
    expect(yearEndState('2026-12-26')).toEqual({ phase: 'countdown', days: 6 });
    expect(yearEndState('2026-12-31')).toEqual({ phase: 'countdown', days: 1 });
    expect(yearEndState('2027-01-01')).toEqual({ phase: 'new-year', year: 2027 });
    expect(yearEndState('2027-01-02')).toEqual({ phase: 'none' });
    expect(yearEndState('2027-11-30')).toEqual({ phase: 'none' });
    expect(yearEndState('')).toEqual({ phase: 'none' });
  });
  it('switches at Korean midnight', () => {
    const at = (iso: string) => yearEndState(koreanDay(new Date(iso)));
    expect(at('2026-12-31T14:59:59Z')).toEqual({ phase: 'countdown', days: 1 });
    expect(at('2026-12-31T15:00:00Z')).toEqual({ phase: 'new-year', year: 2027 });
    expect(at('2027-01-01T15:00:00Z')).toEqual({ phase: 'none' });
  });
  it('only welcomes a zodiac guest that has artwork', () => {
    expect(newYearGuests(2027)).toEqual(['sheep']);
    expect(newYearGuests(2028)).toEqual([]);
  });
});

describe('visitor-lit tree', () => {
  it('adds bulbs at the approved visitor steps', () => {
    for (const [count, lit] of [
      [0, 4],
      [1, 5],
      [2, 6],
      [3, 7],
      [5, 8],
      [8, 9],
      [11, 9],
      [12, 10],
      [99, 15],
      [100, 16],
      [5000, 16],
    ])
      expect(litBulbs(count)).toBe(lit);
    expect(litBulbs(NaN)).toBe(4);
  });
  it('keeps earlier bulbs unchanged while more light up, always with the star', () => {
    const full = christmasTreeLights(1.2);
    let previous: ReturnType<typeof christmasTreeLights> = [];
    for (let lit = 4; lit <= 16; lit++) {
      const lights = christmasTreeLights(1.2, lit);
      expect(lights.filter((light) => light.kind === 'bulb')).toHaveLength(lit);
      expect(lights.filter((light) => light.kind === 'star')).toHaveLength(1);
      for (const light of previous) expect(lights).toContainEqual(light);
      for (const light of lights) expect(full).toContainEqual(light);
      previous = lights;
    }
  });
});

describe('new year sky', () => {
  it('fires one bounded burst at a time every 6 to 12 active seconds', () => {
    for (const random of [() => 0, () => 0.5, () => 0.999]) {
      const model = new YearEndFireworks(random);
      model.step(60);
      expect(model.current).toBeNull();
      model.setEnabled(true);
      let shown = 0,
        waiting = 0;
      for (let i = 0; i < 30 * 60; i++) {
        model.step(1 / 30);
        const burst = model.current;
        if (burst) {
          if (waiting) {
            expect(waiting / 30).toBeGreaterThan(5.8);
            expect(waiting / 30).toBeLessThan(12.2);
            waiting = 0;
          }
          shown++;
          expect(burst.age).toBeLessThan(1.6);
          for (const [w, h] of [
            [150, 210],
            [500, 240],
            [1, 1],
          ]) {
            const sparks = fireworkSparks(burst, w, h);
            expect(sparks.length).toBeLessThanOrEqual(24);
            for (const spark of sparks) {
              expect(spark.x).toBeGreaterThanOrEqual(0);
              expect(spark.x).toBeLessThan(w);
              expect(spark.y).toBeGreaterThanOrEqual(0);
              expect(spark.y).toBeLessThanOrEqual(h * 0.32);
              expect(spark.alpha).toBeGreaterThanOrEqual(0);
              expect(spark.alpha).toBeLessThanOrEqual(1);
            }
          }
        } else waiting++;
      }
      expect(shown).toBeGreaterThan(0);
      model.setEnabled(false);
      expect(model.current).toBeNull();
    }
  });
  it('ignores invalid time and long frame gaps', () => {
    const model = new YearEndFireworks(() => 0);
    model.setEnabled(true);
    for (const dt of [NaN, -1, Infinity, 0, 100]) model.step(dt);
    expect(model.current).toBeNull();
  });
  it('places the year above the star or on both sides, and hides it without room', () => {
    // 300×420 native scenery: tree top at y 65.
    const roomy = yearSignLayout(150, 210, { x: 75, base: 168, size: 111 })!;
    expect(roomy).toMatchObject({ split: false, scale: 2 });
    expect(roomy.y).toBeGreaterThanOrEqual(26);
    expect(roomy.y + 7 * roomy.scale).toBeLessThan(65);
    // Illustrated scenery has a taller tree.
    expect(yearSignLayout(179, 210, { x: 89.5, base: 151, size: 121.8 })).toMatchObject({
      split: true,
      scale: 2,
    });
    // A wide 700×300 host has no room for large numerals but fits the smaller ones.
    expect(yearSignLayout(350, 150, { x: 175, base: 120, size: 103.5 })).toMatchObject({
      split: true,
      scale: 2,
    });
    expect(yearSignLayout(150, 30, { x: 75, base: 24, size: 20.7 })).toBeNull();
    expect(yearSignLayout(1, 1, { x: 0.5, base: 0.8, size: 0.69 })).toBeNull();
  });
});
