import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, join } from 'node:path';
import { allRows, BenchError, digest, judgmentsOf, outside, readJson, readRows, runFiles, writeJson } from './files';
import type { Key, KeyEntry } from './judge';
import type { PreparedLine, Summary } from './prepare';
import { agreement, clusterBootstrap, holm, type Agreement, type Difference, type Interval } from './stats';
import type { TranslatedLine } from './translate';

/** docs/translation-quality.md, "The rule". Fixed: never changed for a test set that was read. */
export const POINTS = { minor: 1, major: 5, critical: 10 } as const;
export const CONTROLS_PASSED = 0.9;
export const CHANNELS_MIN = 30;
export const WORSE_PER_BETTER = 1 / 3;
export const UNANSWERED_MAX = 0.01;

interface Counts {
  better: number;
  worse: number;
  unchanged: number;
}

export interface RunReport extends Counts {
  variant: string;
  target: string;
  set: string;
  /** Lines kept by prepare that got no answer: in none of the numbers. */
  unanswered: number;
  /** B minus A, penalty points per line asked differently. Below zero, B is better. */
  difference: Interval;
  /** The same, spread over every line the extension read. */
  overTheWholeChat: number;
  /**
   * For 1,000 lines the extension read: how many are asked differently, and the points saved, above zero when B is
   * better. Absent when the run was too small to judge, and from a report written before this was.
   */
  perThousand?: { asked: number; saved: number; low: number; high: number };
  /** After Holm's correction for the runs scored together. */
  pHolm: number;
  byLang: Record<string, Counts>;
  judges: { name: string; damagedCaught: number; sameLeftAlone: number }[];
  /** Of the first two judges, on the lines shown differently. */
  agreement?: Agreement;
  adopt: boolean;
  /** Which parts of the rule failed. */
  because: string[];
}

export interface Report {
  readOn: string;
  runs: RunReport[];
}

type Sides = Record<'x' | 'y', number>;

function penalty(side: unknown, where: string): number {
  if (typeof side !== 'object' || side === null || Array.isArray(side)) throw new BenchError(`${where}: x and y must be objects such as {"major": 1}, empty when there is no error`);
  let sum = 0;
  for (const [severity, count] of Object.entries(side)) {
    if (!Object.hasOwn(POINTS, severity) || !Number.isInteger(count) || (count as number) < 0) {
      throw new BenchError(`${where}: only minor, major and critical, each with a whole number`);
    }
    sum += POINTS[severity as keyof typeof POINTS] * (count as number);
  }
  return sum;
}

/** A judge's penalties for every item, no more and no less. */
async function readJudge(path: string, key: Key['items']): Promise<Map<string, Sides>> {
  const out = new Map<string, Sides>();
  for await (const { row, at } of readRows(path)) {
    const { item, x, y } = (row ?? {}) as Record<string, unknown>;
    const where = `${path}, line ${at}`;
    if (typeof item !== 'string' || !Object.hasOwn(key, item)) throw new BenchError(`${where}: no such item`);
    if (out.has(item)) throw new BenchError(`${where}: ${item} is judged twice`);
    out.set(item, { x: penalty(x, where), y: penalty(y, where) });
  }
  const missing = Object.keys(key).length - out.size;
  if (missing > 0) throw new BenchError(`${path}: ${missing} items are not judged`);
  return out;
}

/** The share of controls of each kind the judge got right. */
function controls(judge: Map<string, Sides>, key: Key['items']): { damagedCaught: number; sameLeftAlone: number } {
  const right = { damaged: [] as boolean[], same: [] as boolean[] };
  for (const [item, k] of Object.entries<KeyEntry>(key)) {
    const { x, y } = judge.get(item)!;
    if (k.kind === 'damaged') right.damaged.push(k.damaged === 'x' ? x > y : y > x);
    else if (k.kind === 'same') right.same.push(x === y);
  }
  const share = (all: boolean[]): number => (all.length === 0 ? 1 : all.filter(Boolean).length / all.length);
  return { damagedCaught: share(right.damaged), sameLeftAlone: share(right.same) };
}

interface Read {
  summary: Summary;
  rows: (Difference & { lang: string })[];
  judges: RunReport['judges'];
  agreement?: Agreement;
  unanswered: number;
  tooFew: boolean;
}

async function readRun(dir: string): Promise<Read> {
  const files = runFiles(dir);
  const summary = readJson<Summary>(files.summary);
  const lines = await allRows<TranslatedLine>(files.translated);
  const { translations, tooFew = false, items: key } = readJson<Key>(files.key);
  if (digest(files.translated) !== translations) throw new BenchError(`${dir}: the translations changed since judge-items. Run it again in a new folder, and judge again.`);
  const unanswered = summary.kept - lines.length;
  if (tooFew) return { summary, rows: [], judges: [], unanswered, tooFew };
  const pairs = Object.entries(key).flatMap(([item, k]) => (k.kind === 'pair' ? [{ item, id: k.id, a: k.a }] : []));
  const judged = new Set(pairs.map((p) => p.id));
  const paths = judgmentsOf(dir);
  const needed = pairs.length === 0 ? 0 : summary.set === 'test' ? 2 : 1;
  if (paths.length < needed) throw new BenchError(`${files.judgments}: ${needed} judge file(s) needed, ${paths.length} found`);
  const deltas: Map<string, number>[] = [];
  const judges: RunReport['judges'] = [];
  for (const path of paths) {
    const name = basename(path);
    const judge = await readJudge(path, key);
    const passed = controls(judge, key);
    if (Math.min(passed.damagedCaught, passed.sameLeftAlone) < CONTROLS_PASSED) {
      throw new BenchError(
        `${name} failed its controls (damaged caught ${percent(passed.damagedCaught)}, same left alone ${percent(passed.sameLeftAlone)}, ${percent(CONTROLS_PASSED)} needed): this judge is not read, and nothing was scored`,
      );
    }
    judges.push({ name: name.replace(/\.jsonl$/, ''), ...passed });
    deltas.push(new Map(pairs.map(({ item, id, a }) => {
      const { x, y } = judge.get(item)!;
      return [id, a === 'x' ? y - x : x - y];
    })));
  }
  const rows = lines.map(({ id, cluster, lang }) => ({
    cluster,
    lang,
    delta: judged.has(id) ? deltas.reduce((s, d) => s + d.get(id)!, 0) / deltas.length : 0,
  }));
  const of = (d: Map<string, number>): number[] => pairs.map((p) => d.get(p.id)!);
  return { summary, rows, judges, unanswered, tooFew, ...(deltas.length >= 2 ? { agreement: agreement(of(deltas[0]!), of(deltas[1]!)) } : {}) };
}

function count(rows: readonly { delta: number }[]): Counts {
  return {
    better: rows.filter((r) => r.delta < 0).length,
    worse: rows.filter((r) => r.delta > 0).length,
    unchanged: rows.filter((r) => r.delta === 0).length,
  };
}

function perThousand({ mean, low, high }: Interval, { different, lines }: Summary): NonNullable<RunReport['perThousand']> {
  const asked = (1000 * different) / lines;
  // Subtracted from zero, or no gain at all would be minus zero.
  return { asked, saved: 0 - mean * asked, low: 0 - high * asked, high: 0 - low * asked };
}

/** One reading of a test set. Its channels are spent, whatever file they come from next. */
interface TestReading {
  channels: string[];
  report: Report;
}

/** Where the readings of test sets are kept, one file for every bench on this computer. */
export const READINGS = join(homedir(), '.kct-quality', 'test-readings.json');

export async function score(options: { runs: string[]; seed: string; draws?: number; now?: Date; readings?: string }): Promise<{ report: Report; readBefore: boolean }> {
  const dirs = [...new Set(options.runs.map(outside))];
  if (dirs.length === 0) throw new BenchError('score needs at least one --run');
  const summaries = dirs.map((d) => readJson<Summary>(runFiles(d).summary));
  if (new Set(summaries.map((s) => `${s.set} ${s.input}`)).size > 1) throw new BenchError('runs scored together must come from the same input and the same set');
  const { set } = summaries[0]!;
  const file = options.readings ?? READINGS;
  const readings = set === 'test' && existsSync(file) ? readJson<TestReading[]>(file) : [];
  // Those of every line that went on, answered or not, judged or not.
  const now = new Set<string>();
  if (set === 'test') {
    for (const dir of dirs) for (const { cluster } of await allRows<PreparedLine>(runFiles(dir).prepared)) now.add(cluster);
    // Read once: asked again, with these runs or others, the first reading is the answer.
    const before = readings.find((r) => r.channels.some((c) => now.has(c)));
    if (before) return { report: before.report, readBefore: true };
  }

  // Every check of every run comes before the first number.
  const read: Read[] = [];
  for (const dir of dirs) read.push(await readRun(dir));
  // One run too small stays in, not adopted: left out once seen, it would weaken Holm's correction for the others.
  const widest = Math.max(...read.map((r) => new Set(r.rows.map((l) => l.cluster)).size));
  if (set === 'test' && widest < CHANNELS_MIN) throw new BenchError(`${widest} channels at most, ${CHANNELS_MIN} needed. The test set was not read.`);

  const intervals = read.map((r) => clusterBootstrap(r.rows, `score ${options.seed}`, options.draws));
  const corrected = holm(intervals.map((i) => i.p));
  const runs = read.map(({ summary, rows, judges, agreement: agreed, unanswered, tooFew }, i): RunReport => {
    const difference = intervals[i]!;
    const counts = count(rows);
    const because = [
      ...(tooFew ? ['too few lines to judge'] : []),
      // The lines an engine fails on may be the ones a variant spoils.
      ...(unanswered <= summary.kept * UNANSWERED_MAX ? [] : [`${unanswered} of ${summary.kept} lines have no answer`]),
      ...(difference.high < 0 ? [] : ['the interval is not wholly below zero']),
      ...(counts.worse <= counts.better * WORSE_PER_BETTER ? [] : ['more than one line made worse for three made better']),
      ...(corrected[i]! < 0.05 ? [] : ["not significant after Holm's correction"]),
      ...(difference.clusters >= CHANNELS_MIN ? [] : [`${difference.clusters} channels, ${CHANNELS_MIN} needed`]),
      ...(set === 'test' ? [] : ['this is the tuning set: only the test set decides']),
    ];
    const langs = [...new Set(rows.map((l) => l.lang))].sort();
    return {
      variant: summary.variant,
      target: summary.target,
      set,
      unanswered,
      ...counts,
      difference,
      overTheWholeChat: summary.lines === 0 ? 0 : (difference.mean * summary.different) / summary.lines,
      ...(tooFew || summary.lines === 0 ? {} : { perThousand: perThousand(difference, summary) }),
      pHolm: corrected[i]!,
      byLang: Object.fromEntries(langs.map((lang) => [lang, count(rows.filter((l) => l.lang === lang))])),
      judges,
      ...(agreed ? { agreement: agreed } : {}),
      adopt: because.length === 0,
      because,
    };
  });
  const report: Report = { readOn: (options.now ?? new Date()).toISOString(), runs };
  if (set === 'test') writeJson(file, [...readings, { channels: [...now], report } satisfies TestReading]);
  dirs.forEach((dir, i) => writeJson(runFiles(dir).report, runs[i]));
  return { report, readBefore: false };
}

const percent = (share: number): string => `${(share * 100).toFixed(0)} %`;

export function printed({ readOn, runs }: Report): string {
  const each = runs
    .map((r) => {
      const d = r.difference;
      return [
        `${r.variant}, into ${r.target}, ${r.set} set, read on ${readOn.slice(0, 10)}`,
        `  difference B - A   ${d.mean.toFixed(3)} points a line, 95 % between ${d.low.toFixed(3)} and ${d.high.toFixed(3)} (p ${d.p.toFixed(4)}, Holm ${r.pHolm.toFixed(4)})`,
        `  over the whole chat ${r.overTheWholeChat.toFixed(4)} points a line`,
        ...(r.perThousand ? [`  per 1,000 read     ${r.perThousand.asked.toFixed(2)} asked differently, ${saved(r.perThousand)}`] : []),
        `  lines              ${d.lines} from ${d.clusters} channels: ${r.better} better, ${r.worse} worse, ${r.unchanged} unchanged${r.unanswered > 0 ? `, ${r.unanswered} left out without an answer` : ''}`,
        ...Object.entries(r.byLang).map(([lang, c]) => `    ${lang.padEnd(6)} ${c.better} better, ${c.worse} worse, ${c.unchanged} unchanged`),
        ...r.judges.map((j) => `  judge ${j.name}: ${percent(j.damagedCaught)} of the damaged caught, ${percent(j.sameLeftAlone)} of the same left alone`),
        ...(r.agreement ? [`  judges agree on ${percent(r.agreement.same)} of ${r.agreement.lines} lines, kappa ${r.agreement.kappa.toFixed(2)}`] : []),
        r.adopt ? '  ADOPT' : `  not adopted: ${r.because.join('; ')}`,
      ].join('\n');
    })
    .join('\n\n');
  return runs.length > 1 ? `${each}\n\n${ranked(runs)}` : each;
}

const saved = ({ saved: mean, low, high }: NonNullable<RunReport['perThousand']>): string =>
  `${mean.toFixed(2)} points saved, 95 % between ${low.toFixed(2)} and ${high.toFixed(2)}`;

/** By what each gives the reader of a whole chat, where a great effect on ten lines counts for little. It decides nothing. */
function ranked(runs: readonly RunReport[]): string {
  const rows = [...runs].sort((x, y) => (y.perThousand?.saved ?? -Infinity) - (x.perThousand?.saved ?? -Infinity));
  return [
    'Points saved per 1,000 lines read, most first',
    ...rows.map((r) => `  ${`${r.variant} (${r.target})`.padEnd(34)} ${r.perThousand ? saved(r.perThousand) : 'not judged'}${r.adopt ? ', ADOPT' : ''}`),
  ].join('\n');
}
