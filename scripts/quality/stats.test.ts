import { describe, expect, it } from 'vitest';
import { agreement, clusterBootstrap, hash, holm, seeded, shuffled, type Difference } from './stats';

const normal = (random: () => number): number => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());

/**
 * A bench run made up: channels of very different sizes, each with its own taste for the change, and lines
 * that are better or worse by 5 points or the same. No effect in all, then `effect` points added to each line.
 */
function madeUp(seed: string, channels: number, effect: number): Difference[] {
  const random = seeded(seed);
  const rows: Difference[] = [];
  for (let c = 0; c < channels; c++) {
    const lines = Math.max(1, Math.round(Math.exp(2 + normal(random))));
    const taste = 0.08 * normal(random);
    const better = Math.min(0.4, Math.max(0, 0.2 - taste));
    for (let i = 0; i < lines; i++) {
      const u = random();
      rows.push({ cluster: `c${c}`, delta: (u < better ? -5 : u < 0.4 ? 5 : 0) + effect });
    }
  }
  return rows;
}

/** The change bad judges love: many lines a little better, a few ruined, nothing gained in all. */
function manySmallGainsFewDisasters(seed: string, channels: number): Difference[] {
  const random = seeded(seed);
  return Array.from({ length: channels }, (_, c) => {
    const lines = Math.max(1, Math.round(Math.exp(2 + normal(random))));
    return Array.from({ length: lines }, () => {
      const u = random();
      return { cluster: `c${c}`, delta: u < 0.4 ? -1 : u < 0.44 ? 10 : 0 };
    });
  }).flat();
}

const RUNS = 1000;
const DRAWS = 1000;
const shareOf = (run: (seed: string) => boolean): number => Array.from({ length: RUNS }, (_, i) => run(`run ${i}`)).filter(Boolean).length / RUNS;

describe('the interval over channels, proved on made-up runs', () => {
  it.each([30, 60])('finds a gain that is not there in at most about 5 %% of runs, with %i channels', (channels) => {
    expect(shareOf((s) => clusterBootstrap(madeUp(s, channels, 0), s, DRAWS).high < 0)).toBeLessThanOrEqual(0.055);
    expect(shareOf((s) => clusterBootstrap(manySmallGainsFewDisasters(s, channels), s, DRAWS).high < 0)).toBeLessThanOrEqual(0.055);
  });

  it('would find them far too often drawing lines instead of channels, so the check above can fail', () => {
    const lineByLine = (s: string): boolean => clusterBootstrap(madeUp(s, 30, 0).map((r, i) => ({ ...r, cluster: `line ${i}` })), s, DRAWS).high < 0;
    expect(shareOf(lineByLine)).toBeGreaterThan(0.08);
  });

  it('finds a known gain, at its size', () => {
    const found = Array.from({ length: RUNS }, (_, i) => clusterBootstrap(madeUp(`run ${i}`, 40, -1), `run ${i}`, DRAWS));
    expect(found.filter((f) => f.high < 0).length / RUNS).toBeGreaterThan(0.9);
    expect(found.filter((f) => f.low <= -1 && f.high >= -1).length / RUNS).toBeGreaterThan(0.9);
    expect(found.reduce((s, f) => s + f.mean, 0) / RUNS).toBeCloseTo(-1, 1);
  });

  it('never calls a known loss a gain', () => {
    expect(shareOf((s) => clusterBootstrap(madeUp(s, 40, 1), s, DRAWS).high < 0)).toBe(0);
  });

  it('keeps the false gains at about 5 % when four variants without effect are read together', () => {
    const anyGain = (s: string): boolean => holm([0, 1, 2, 3].map((v) => clusterBootstrap(madeUp(`${s} ${v}`, 40, 0), s, DRAWS).p)).some((p) => p < 0.05);
    // Two-sided: half of these are losses.
    expect(shareOf(anyGain)).toBeLessThanOrEqual(0.09);
  });

  it('gives the same numbers for the same seed, and a p-value that goes with the interval', () => {
    const rows = madeUp('one', 40, -0.5);
    expect(clusterBootstrap(rows, 'a')).toEqual(clusterBootstrap(rows, 'a'));
    for (let i = 0; i < 50; i++) {
      const r = clusterBootstrap(madeUp(`p ${i}`, 40, -0.6), 'a', 4000);
      if (r.p < 0.045) expect(r.high).toBeLessThan(0);
      if (r.p > 0.055) expect(r.high).toBeGreaterThanOrEqual(0);
    }
  });

  it('says nothing of an empty run', () => {
    expect(clusterBootstrap([], 'a')).toMatchObject({ mean: 0, low: 0, high: 0, p: 1, lines: 0 });
  });
});

describe('the small tools', () => {
  it("corrects as in Holm's own procedure", () => {
    const out = holm([0.01, 0.04, 0.03, 0.005]);
    [0.03, 0.06, 0.06, 0.02].forEach((p, i) => expect(out[i]).toBeCloseTo(p, 10));
    expect(holm([0.8, 0.9])).toEqual([1, 1]);
    expect(holm([0.03])).toEqual([0.03]);
  });

  it('measures agreement beyond chance', () => {
    expect(agreement([-1, 5, 0, -4], [-5, 1, 0, -1])).toEqual({ lines: 4, same: 1, kappa: 1 });
    // Worked by hand: 2 of 4 the same, chance 0.5 * 0.5 + 0.5 * 0.5.
    expect(agreement([-1, -1, 1, 1], [-1, 1, -1, 1])).toEqual({ lines: 4, same: 0.5, kappa: 0 });
  });

  it('draws and splits evenly', () => {
    const halves = Array.from({ length: 2000 }, (_, i) => hash(`channel ${i}`) % 2);
    expect(halves.reduce((s: number, h) => s + h, 0) / 2000).toBeCloseTo(0.5, 1);
    expect(shuffled([1, 2, 3, 4, 5], seeded('a')).sort()).toEqual([1, 2, 3, 4, 5]);
    const random = seeded('b');
    expect(Array.from({ length: 5000 }, random).reduce((s, v) => s + v, 0) / 5000).toBeCloseTo(0.5, 1);
  });
});
