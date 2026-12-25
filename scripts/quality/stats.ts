/** The arithmetic of the translation bench, apart from its files so that a simulation can prove it. */

/** Same seed, same numbers, on any machine (mulberry32 over an FNV-1a hash of the seed). */
export function seeded(seed: string): () => number {
  let a = hash(seed);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** FNV-1a, then the murmur3 finish: without it, names that differ by their last letter land side by side. */
export function hash(text: string): number {
  let h = 0x811c9dc5;
  for (const byte of new TextEncoder().encode(text)) h = Math.imul(h ^ byte, 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

export function shuffled<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export interface Difference {
  cluster: string;
  /** Penalty of B minus penalty of A on one line: below zero, B is better. */
  delta: number;
}

export interface Interval {
  mean: number;
  low: number;
  high: number;
  /** Two-sided, from the same draws as the interval: below 0.05 when the interval leaves zero out. */
  p: number;
  lines: number;
  clusters: number;
}

/**
 * Mean difference per line and its 95 % interval, by drawing whole channels with replacement. The
 * lines of one channel look alike (same language, same jokes, same regulars), so drawing lines one
 * by one would count one channel's luck hundreds of times and call it a gain.
 */
export function clusterBootstrap(rows: readonly Difference[], seed: string, draws = 10_000): Interval {
  const byCluster = new Map<string, { sum: number; n: number }>();
  for (const { cluster, delta } of rows) {
    const c = byCluster.get(cluster) ?? { sum: 0, n: 0 };
    c.sum += delta;
    c.n += 1;
    byCluster.set(cluster, c);
  }
  const clusters = [...byCluster.values()];
  const k = clusters.length;
  if (k === 0) return { mean: 0, low: 0, high: 0, p: 1, lines: 0, clusters: 0 };
  const random = seeded(seed);
  const means = new Float64Array(draws);
  for (let d = 0; d < draws; d++) {
    let sum = 0;
    let n = 0;
    for (let i = 0; i < k; i++) {
      const c = clusters[Math.floor(random() * k)]!;
      sum += c.sum;
      n += c.n;
    }
    means[d] = sum / n;
  }
  means.sort();
  const above = means.filter((m) => m >= 0).length;
  const below = means.filter((m) => m <= 0).length;
  return {
    mean: rows.reduce((s, r) => s + r.delta, 0) / rows.length,
    low: means[Math.floor(0.025 * (draws - 1))]!,
    high: means[Math.ceil(0.975 * (draws - 1))]!,
    p: Math.min(1, (2 * (Math.min(above, below) + 1)) / (draws + 1)),
    lines: rows.length,
    clusters: k,
  };
}

/** Holm's step-down correction: the p-values as they count once this many variants were tried. */
export function holm(ps: readonly number[]): number[] {
  const order = ps.map((p, i) => ({ p, i })).sort((a, b) => a.p - b.p);
  const out = new Array<number>(ps.length);
  let floor = 0;
  order.forEach(({ p, i }, rank) => {
    floor = Math.max(floor, Math.min(1, p * (ps.length - rank)));
    out[i] = floor;
  });
  return out;
}

export interface Agreement {
  lines: number;
  /** Share of lines where both judges prefer the same side, or both neither. */
  same: number;
  /** Cohen's kappa on the same three answers: what is left of `same` once chance is taken out. */
  kappa: number;
}

/** How far two judges agree on which side is better, from their differences on the same lines. */
export function agreement(one: readonly number[], two: readonly number[]): Agreement {
  const n = one.length;
  if (n === 0) return { lines: 0, same: 1, kappa: 1 };
  const share = (values: readonly number[], sign: number): number => values.filter((v) => Math.sign(v) === sign).length / n;
  const same = one.filter((v, i) => Math.sign(v) === Math.sign(two[i]!)).length / n;
  const chance = [-1, 0, 1].reduce((s, sign) => s + share(one, sign) * share(two, sign), 0);
  return { lines: n, same, kappa: chance === 1 ? 1 : (same - chance) / (1 - chance) };
}
