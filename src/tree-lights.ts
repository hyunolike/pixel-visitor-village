export interface TreeLight {
  readonly kind: 'bulb' | 'star';
  readonly x: number;
  readonly y: number;
  readonly alpha: number;
  readonly glint: number;
}

// Hand-placed on the authored 180×180 Christmas tree: open foliage between its painted ornaments.
// These anchors intentionally do not apply to the procedural fallback tree.
const bulbs = [
  [79, 48],
  [101, 54],
  [62, 76],
  [108, 66],
  [121, 68],
  [101, 89],
  [72, 93],
  [45, 98],
  [129, 93],
  [86, 91],
  [39, 117],
  [68, 125],
  [86, 133],
  [66, 136],
  [140, 128],
  [101, 124],
] as const;

// Spread each newly lit bulb across the tree instead of filling it from the top.
const lightingOrder = [1, 7, 8, 12, 2, 14, 4, 5, 10, 15, 0, 11, 9, 13, 6, 3] as const;

/** Fixed native-art coordinates; `lit` reveals more of the same bulbs without moving any. */
export function christmasTreeLights(
  elapsed: number,
  lit: number = bulbs.length,
): readonly TreeLight[] {
  const time = Number.isFinite(elapsed) ? Math.max(0, elapsed) : 0;
  const lights: TreeLight[] = bulbs.map(([x, y], i) => {
    const period = 2.8 + (i % 7) * 0.4;
    const pulse = 0.5 + Math.sin(((time / period) % 1) * Math.PI * 2 + i * 2.399) * 0.5;
    // A narrow, evenly staggered window permits at most three glints among 16 bulbs.
    const phase = (((time / 8.8) % 1) + i / bulbs.length) % 1;
    const glint = Math.max(0, 1 - Math.abs(phase - 0.5) / 0.07) ** 2;
    return { kind: 'bulb', x, y, alpha: 0.6 + pulse * pulse * 0.4, glint };
  });
  const starPulse = 0.5 + Math.sin(((time / 4.8) % 1) * Math.PI * 2) * 0.5;
  const shown = lightingOrder.slice(0, lit);
  const visible = lights.filter((_, i) => shown.some((index) => index === i));
  visible.push({ kind: 'star', x: 89, y: 24, alpha: 0.5 + starPulse * 0.35, glint: 0 });
  return visible;
}
