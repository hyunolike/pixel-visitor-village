import { describe, expect, it } from 'vitest';
import { christmasTreeLights } from './tree-lights';

describe('Christmas tree light frames', () => {
  it('keeps a bounded set of warm bulbs and one star fixed to the source tree', () => {
    const initial = christmasTreeLights(0);
    expect(initial.filter((light) => light.kind === 'bulb').length).toBeGreaterThanOrEqual(12);
    expect(initial.filter((light) => light.kind === 'bulb').length).toBeLessThanOrEqual(18);
    expect(initial.filter((light) => light.kind === 'star')).toHaveLength(1);
    expect(initial.find((light) => light.kind === 'star')).toMatchObject({ x: 89, y: 24 });
    const anchors = (time: number) =>
      christmasTreeLights(time).map(({ x, y, kind }) => ({ x, y, kind }));
    expect(anchors(30)).toEqual(anchors(0));
    for (const { x, y } of initial) {
      expect(x).toBeGreaterThan(35);
      expect(x).toBeLessThan(145);
      expect(y).toBeGreaterThan(15);
      expect(y).toBeLessThan(140);
    }
  });

  it('never switches all bulbs off or produces more than three simultaneous glints', () => {
    for (let frame = 0; frame <= 1800; frame++) {
      const lights = christmasTreeLights(frame / 30);
      expect(lights.filter((light) => light.glint > 0).length).toBeLessThanOrEqual(3);
      for (const light of lights) {
        expect(light.alpha).toBeGreaterThanOrEqual(0.3);
        expect(light.alpha).toBeLessThanOrEqual(1);
        expect(light.glint).toBeGreaterThanOrEqual(0);
        expect(light.glint).toBeLessThanOrEqual(1);
      }
    }
  });

  it('changes brightness smoothly with different bulb phases and a slow periodic star', () => {
    const a = christmasTreeLights(1);
    const b = christmasTreeLights(1 + 1 / 30);
    expect(christmasTreeLights(2)).not.toEqual(a);
    expect(
      new Set(a.filter((light) => light.kind === 'bulb').map((light) => light.alpha)).size,
    ).toBeGreaterThan(6);
    a.forEach((light, i) => expect(Math.abs(light.alpha - b[i].alpha)).toBeLessThan(0.06));
    const star = (time: number) =>
      christmasTreeLights(time).find((light) => light.kind === 'star')!;
    expect(star(1).alpha).toBeCloseTo(star(5.8).alpha);
    expect(star(1).alpha).not.toBeCloseTo(star(3.4).alpha);
  });

  it('normalizes invalid time and returns deterministic finite frames at long runtimes', () => {
    for (const time of [NaN, Infinity, -Infinity, -1]) {
      expect(christmasTreeLights(time)).toEqual(christmasTreeLights(0));
    }
    for (const time of [0, 42, 99_999, Number.MAX_VALUE]) {
      const frame = christmasTreeLights(time);
      expect(frame).toEqual(christmasTreeLights(time));
      frame.forEach((light) => {
        expect(Number.isFinite(light.alpha)).toBe(true);
        expect(Number.isFinite(light.glint)).toBe(true);
      });
    }
  });
});
