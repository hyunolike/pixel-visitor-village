import type { HolidayKind } from './holiday-cameo';

export type YearEndState =
  | { readonly phase: 'none' }
  | { readonly phase: 'countdown'; readonly days: number }
  | { readonly phase: 'new-year'; readonly year: number };

/** `day` is a Korean calendar day (YYYY-MM-DD), as returned by koreanDay. */
export function yearEndState(day: string): YearEndState {
  const [year, month, date] = day.split('-').map(Number);
  if (month === 12 && date >= 26 && date <= 31) return { phase: 'countdown', days: 32 - date };
  if (month === 1 && date === 1) return { phase: 'new-year', year };
  return { phase: 'none' };
}

/** Zodiac visitors need their own artwork; years without it have no decorative guest. */
export function newYearGuests(year: number): readonly HolidayKind[] {
  return year === 2027 ? ['sheep'] : [];
}

const BASE_BULBS = 4;
const BULB_STEPS = [1, 2, 3, 5, 8, 12, 18, 25, 35, 50, 70, 100] as const;

/** Today's cumulative visitors light the tree one bulb at a time, up to its fixed 16. */
export function litBulbs(count: number): number {
  return BASE_BULBS + BULB_STEPS.filter((step) => count >= step).length;
}

export interface Firework {
  readonly x: number;
  readonly y: number;
  readonly color: number;
  readonly age: number;
}
export interface Spark {
  readonly x: number;
  readonly y: number;
  readonly size: number;
  readonly alpha: number;
}
const FIREWORK_SECONDS = 1.6;
const RISE_SECONDS = 0.35;

/** Active animation time only: the owner stops stepping while paused or offscreen. */
export class YearEndFireworks {
  private enabled = false;
  private remaining = 0;
  private burst: Firework | null = null;
  constructor(private random: () => number = () => Math.random()) {}
  get current(): Firework | null {
    return this.burst;
  }
  setEnabled(enabled: boolean) {
    if (this.enabled === enabled) return;
    this.enabled = enabled;
    this.burst = null;
    this.rest();
  }
  step(seconds: number) {
    if (!this.enabled || !Number.isFinite(seconds) || seconds <= 0) return;
    const dt = Math.min(0.1, seconds);
    if (this.burst) {
      const age = this.burst.age + dt;
      this.burst = age < FIREWORK_SECONDS ? { ...this.burst, age } : null;
      if (!this.burst) this.rest();
      return;
    }
    this.remaining -= dt;
    if (this.remaining > 0) return;
    this.burst = {
      x: this.random(),
      y: this.random(),
      color: Math.floor(this.random() * 3) % 3,
      age: 0,
    };
  }
  private rest() {
    this.remaining = 6 + this.random() * 6;
  }
}

/** Native canvas pixels, always inside the upper sky. */
export function fireworkSparks(burst: Firework, width: number, height: number): readonly Spark[] {
  const w = Math.max(1, width);
  const h = Math.max(1, height);
  const cx = w * (0.14 + burst.x * 0.72);
  const cy = h * (0.11 + burst.y * 0.08);
  const spark = (x: number, y: number, size: number, alpha: number): Spark => ({
    x: Math.max(0, Math.min(Math.ceil(w) - 1, Math.floor(x))),
    y: Math.max(0, Math.floor(Math.min(h * 0.3, y))),
    size,
    alpha,
  });
  if (burst.age < RISE_SECONDS) {
    const y = h * 0.3 + (cy - h * 0.3) * (burst.age / RISE_SECONDS);
    return [spark(cx, y, 1, 0.9), spark(cx, y + 2, 1, 0.5), spark(cx, y + 4, 1, 0.25)];
  }
  const progress = Math.min(1, (burst.age - RISE_SECONDS) / (FIREWORK_SECONDS - RISE_SECONDS));
  const radius = Math.min(16, w * 0.1, h * 0.07) * (1 - (1 - progress) ** 2);
  const fall = progress * progress * h * 0.03;
  return Array.from({ length: 24 }, (_, i) => {
    const outer = i < 16;
    const angle = outer ? (i / 16) * Math.PI * 2 : ((i - 15.5) / 8) * Math.PI * 2;
    const reach = radius * (outer ? 1 : 0.5);
    return spark(
      cx + Math.cos(angle) * reach,
      cy + Math.sin(angle) * reach + fall,
      outer && i % 2 === 0 && progress < 0.5 ? 2 : 1,
      1 - progress ** 3,
    );
  });
}

export interface YearSign {
  readonly split: boolean;
  readonly scale: number;
  readonly y: number;
  /** Left edge of each of the four digits. */
  readonly xs: readonly number[];
}
const DIGIT_WIDTH = 5;
const DIGIT_HEIGHT = 7;
const SKY_TOP = 26; // Below the HTML scene label.

/** Above the tree's star, or either side of it when the tree reaches higher. */
export function yearSignLayout(
  width: number,
  height: number,
  tree: { x: number; base: number; size: number },
): YearSign | null {
  const starTop = tree.base - tree.size * (1 - 14 / 180);
  const room = starTop - 3 - SKY_TOP;
  for (const scale of [3, 2]) {
    const total = (DIGIT_WIDTH * 4 + 3) * scale;
    if (DIGIT_HEIGHT * scale > room || total > width * 0.42) continue;
    const left = Math.round(tree.x - total / 2);
    return {
      split: false,
      scale,
      y: Math.round(SKY_TOP + (room - DIGIT_HEIGHT * scale) / 2),
      xs: [0, 1, 2, 3].map((i) => left + i * (DIGIT_WIDTH + 1) * scale),
    };
  }
  const gap = tree.size * (22 / 180) + 4;
  for (const scale of width >= 300 ? [3, 2] : [2]) {
    const pair = (DIGIT_WIDTH * 2 + 1) * scale;
    const bottom = height * 0.3 - DIGIT_HEIGHT * scale;
    if (bottom < SKY_TOP || tree.x - gap - pair < 2 || tree.x + gap + pair > width - 2) continue;
    const middle = tree.base - tree.size * (1 - 24 / 180) - (DIGIT_HEIGHT * scale) / 2;
    const left = Math.round(tree.x - gap - pair);
    const right = Math.round(tree.x + gap);
    const next = (DIGIT_WIDTH + 1) * scale;
    return {
      split: true,
      scale,
      y: Math.round(Math.max(SKY_TOP, Math.min(bottom, middle))),
      xs: [left, left + next, right, right + next],
    };
  }
  return null;
}

const digitRows = [
  '01110100011000110001100011000101110',
  '00100011000010000100001000010001110',
  '01110100010000100010001000100011111',
  '11110000010000101110000010000111110',
  '00010001100101010010111110001000010',
  '11111100001111000001000011000101110',
  '01110100001000011110100011000101110',
  '11111000010001000100010000100001000',
  '01110100011000101110100011000101110',
  '01110100011000101111000010000101110',
] as const;

/** Original 5×7 numerals as lit cells in native digit coordinates. */
export function digitCells(digit: number): readonly { x: number; y: number }[] {
  return [...digitRows[digit]].flatMap((cell, i) =>
    cell === '1' ? [{ x: i % DIGIT_WIDTH, y: Math.floor(i / DIGIT_WIDTH) }] : [],
  );
}
