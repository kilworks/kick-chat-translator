import { createHash } from 'node:crypto';
import { createReadStream, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

/** Something the person running the bench can fix. Never quotes a chat line. */
export class BenchError extends Error {}

const REPOSITORY = realpathSync(resolve(import.meta.dirname, '../..'));

/** `path` or the closest folder above it that is there. */
export function nearest(path: string, present: (path: string) => boolean = existsSync, up: (path: string) => string = dirname): string {
  let known = path;
  while (!present(known)) {
    const above = up(known);
    // The top of a drive is above itself.
    if (above === known) throw new BenchError(`${known} does not exist`);
    known = above;
  }
  return known;
}

/**
 * `path`, unless it is inside a git checkout: this repository, which is public, one of its worktrees or any
 * other. Chat lines belong to other people, and what sits in a checkout ends up committed one day.
 */
export function outside(path: string): string {
  const full = resolve(path);
  // Links count as there, and are followed: what matters is where the bytes go.
  const known = nearest(full, (p) => lstatSync(p, { throwIfNoEntry: false }) !== undefined);
  if (!existsSync(known)) throw new BenchError(`${known} is a link that leads nowhere`);
  const real = join(realpathSync(known), relative(known, full));
  const from = relative(REPOSITORY, real);
  const beside = from === '..' || from.startsWith(`..${sep}`) || isAbsolute(from);
  if (!beside) throw new BenchError(`${path} is inside the repository, which is public: keep the bench files elsewhere`);
  for (let folder = real; ; folder = dirname(folder)) {
    if (existsSync(join(folder, '.git'))) throw new BenchError(`${path} is inside a git checkout (${folder}): keep the bench files elsewhere`);
    if (folder === dirname(folder)) return full;
  }
}

/** The lines of a file, cut at line feeds alone: Node's own reader also cuts at U+2028 and U+2029, which JSON leaves as they are. */
async function* linesOf(path: string): AsyncGenerator<string> {
  let rest = '';
  for await (const chunk of createReadStream(path, 'utf8')) {
    const lines = (rest + (chunk as string)).split('\n');
    rest = lines.pop()!;
    yield* lines;
  }
  yield rest;
}

export async function* readRows(path: string): AsyncGenerator<{ row: unknown; at: number }> {
  if (!existsSync(path)) throw new BenchError(`${path} does not exist`);
  let at = 0;
  for await (const text of linesOf(path)) {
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

/** Asked again of the file itself: its folder may be fine and the file a link into a checkout. */
function write(path: string, text: string): void {
  outside(path);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

export function writeJson(path: string, value: unknown): void {
  write(path, `${JSON.stringify(value, null, 2)}\n`);
}

export function writeRows(path: string, rows: readonly unknown[]): void {
  write(path, rows.map((r) => `${JSON.stringify(r)}\n`).join(''));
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

/** The variants `prepare` last wrote in a folder. Older ones may still have theirs beside them. */
export const variantsFile = (out: string): string => join(out, 'variants.json');

/** The runs of `paths`: a run's own folder, or the one `prepare` was given, for every variant it prepared last. */
export function runsIn(paths: readonly string[]): string[] {
  const runs = paths.flatMap((path) => {
    const dir = outside(path);
    if (existsSync(runFiles(dir).summary)) return [dir];
    if (!existsSync(variantsFile(dir))) throw new BenchError(`${path} holds no run: run prepare first`);
    return readJson<string[]>(variantsFile(dir)).map((name) => join(dir, name));
  });
  if (runs.length === 0) throw new BenchError('--run is missing');
  return [...new Set(runs)];
}
