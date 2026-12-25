import { createHash } from 'node:crypto';
import { createReadStream, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { createInterface } from 'node:readline';

/** Something the person running the bench can fix. Never quotes a chat line. */
export class BenchError extends Error {}

const REPOSITORY = realpathSync(resolve(import.meta.dirname, '../..'));

/** `path`, unless it is inside the repository, which is public: chat lines belong to other people. */
export function outside(path: string): string {
  const full = resolve(path);
  let known = full;
  while (!existsSync(known)) known = dirname(known);
  const real = join(realpathSync(known), relative(known, full));
  const from = relative(REPOSITORY, real);
  if (from === '' || !(from.startsWith('..') || resolve(from) === from)) throw new BenchError(`${path} is inside the repository, which is public: keep the bench files elsewhere`);
  return full;
}

export async function* readRows(path: string): AsyncGenerator<{ row: unknown; at: number }> {
  if (!existsSync(path)) throw new BenchError(`${path} does not exist`);
  let at = 0;
  for await (const text of createInterface({ input: createReadStream(path, 'utf8'), crlfDelay: Infinity })) {
    at++;
    if (!text.trim()) continue;
    let row: unknown;
    try {
      row = JSON.parse(text.replace(/^\uFEFF/, ''));
    } catch {
      throw new BenchError(`${path}, line ${at}: not JSON`);
    }
    yield { row, at };
  }
}

export async function allRows<T>(path: string): Promise<T[]> {
  const out: T[] = [];
  for await (const { row } of readRows(path)) out.push(row as T);
  return out;
}

export function readJson<T>(path: string): T {
  if (!existsSync(path)) throw new BenchError(`${path} does not exist: run the step before`);
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

export function writeJson(path: string, value: unknown): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

export function writeRows(path: string, rows: readonly unknown[]): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, rows.map((r) => `${JSON.stringify(r)}\n`).join(''));
}

export const digest = (path: string): string => createHash('sha256').update(readFileSync(path)).digest('hex');

export interface ChatLine {
  id: string;
  cluster: string;
  lang: string;
  text: string;
}

export async function* chatLines(path: string): AsyncGenerator<ChatLine> {
  for await (const { row, at } of readRows(path)) {
    const { id, cluster, lang, text } = (row ?? {}) as Record<string, unknown>;
    if (typeof id !== 'string' || typeof cluster !== 'string' || typeof lang !== 'string' || typeof text !== 'string') {
      throw new BenchError(`${path}, line ${at}: id, cluster, lang and text must all be strings`);
    }
    yield { id, cluster, lang, text };
  }
}

/** The files of one run, all in its folder. */
export const runFiles = (dir: string) => ({
  summary: join(dir, 'summary.json'),
  prepared: join(dir, 'prepared.jsonl'),
  translated: join(dir, 'translated.jsonl'),
  items: join(dir, 'items.jsonl'),
  key: join(dir, 'key.json'),
  judgments: join(dir, 'judgments'),
  report: join(dir, 'report.json'),
});

/** The judges' files of a run, in order. */
export function judgmentsOf(dir: string): string[] {
  const { judgments } = runFiles(dir);
  return existsSync(judgments) ? readdirSync(judgments).filter((f) => f.endsWith('.jsonl')).sort().map((f) => join(judgments, f)) : [];
}

/** Before a step rewrites what the judges read: their answers would be scored against something they never saw. */
export function refuseIfJudged(dir: string): void {
  if (judgmentsOf(dir).length > 0) throw new BenchError(`${runFiles(dir).judgments} holds judgments of the items there now: use another folder, or move them away`);
}

/** The runs of `paths`: a run's own folder, or the one `prepare` was given, for every variant in it. */
export function runsIn(paths: readonly string[]): string[] {
  const runs = paths.flatMap((path) => {
    const dir = outside(path);
    if (existsSync(runFiles(dir).summary)) return [dir];
    const inside = existsSync(dir) ? readdirSync(dir).sort().map((name) => join(dir, name)).filter((d) => existsSync(runFiles(d).summary)) : [];
    if (inside.length === 0) throw new BenchError(`${path} holds no run: run prepare first`);
    return inside;
  });
  if (runs.length === 0) throw new BenchError('--run is missing');
  return [...new Set(runs)];
}
