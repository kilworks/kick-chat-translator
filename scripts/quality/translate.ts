import { appendFileSync, existsSync, mkdirSync, readFileSync, truncateSync } from 'node:fs';
import { dirname } from 'node:path';
import { realFetch } from './page';
import { requestKey, type Arm } from './replay';
import { allRows, BenchError, chatLines, outside, readJson, runFiles, writeRows, type ChatLine } from './files';
import { armsFor, sameSent, setOf, type PreparedLine, type Summary } from './prepare';

/** The service said no: nothing more is asked, and nothing is retried. */
export class Refused extends BenchError {}

export interface TranslateOptions {
  input: string;
  run: string;
  cache: string;
  /** Milliseconds between an answer and the next request. */
  delay: number;
  /** Somewhere else than Google, for a rehearsal or a test. */
  endpoint?: string;
}

export interface TranslatedLine extends ChatLine {
  /** What the reader sees with each version, null when the line stays as typed. */
  a: string | null;
  b: string | null;
}

export interface TranslateReport {
  lines: number;
  /** Lines without an answer, left out of the file: run the step again. */
  incomplete: number;
  requests: number;
}

/** Lines in a row without an answer before the service is taken for down, or for refusing without saying so. */
const FAILURES_MAX = 3;
const TIMEOUT_MS = 20_000;
const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Answers on disk, one line each, written as they come: a run that stops loses nothing. */
class AnswerFile {
  private readonly answers = new Map<string, string>();

  /** `from`: the service that answers, when it is not Google. A rehearsal's answers must never pass for Google's. */
  constructor(
    private readonly path: string,
    private readonly from = '',
  ) {
    if (!existsSync(path)) {
      mkdirSync(dirname(path), { recursive: true });
      return;
    }
    const text = readFileSync(path, 'utf8');
    // A run killed while writing leaves half a line, which the next answer would be glued to.
    const whole = text.slice(0, text.lastIndexOf('\n') + 1);
    const tail = text.slice(whole.length);
    const start = '{"key":';
    let ours = tail.startsWith(start) || start.startsWith(tail);
    for (const row of whole.split('\n')) {
      if (!row) continue;
      const { key, body } = row.startsWith(start) ? (JSON.parse(row) as { key: unknown; body: unknown }) : {};
      if (typeof key === 'string' && typeof body === 'string') this.answers.set(key, body);
      else ours = false;
    }
    // Before anything is cut: a wrong path here may be the chat itself.
    if (!ours) throw new BenchError(`${path} is not a file of answers: give --cache a file of its own`);
    if (tail) truncateSync(path, Buffer.byteLength(whole));
  }

  readonly get = (key: string): string | undefined => this.answers.get(this.from + key);

  add(key: string, body: string): void {
    appendFileSync(this.path, `${JSON.stringify({ key: this.from + key, body })}\n`);
    this.answers.set(this.from + key, body);
  }
}

/** The body of a real answer. Undefined: nothing usable this time. Throws `Refused` when the service turns us away. */
async function ask(url: string, endpoint?: string): Promise<string | undefined> {
  const address = endpoint ? `${endpoint}${new URL(url).search}` : url;
  let status: number;
  let body: string;
  try {
    const res = await realFetch(address, { credentials: 'omit', redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    status = res.status;
    body = await res.text();
  } catch {
    return undefined;
  }
  // A redirect leads to the page that asks for a proof of being human.
  if (status === 429 || status === 403 || (status >= 300 && status < 400)) throw new Refused(`the service refused (HTTP ${status}). Nothing more was asked. Wait, then run the same command again: it goes on from here.`);
  if (status !== 200) return undefined;
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    throw new Refused('the service sent a page instead of an answer, which is how it refuses. Nothing more was asked. Wait, then run the same command again.');
  }
  // Same test as the extension's client: a blank translation is no answer.
  const segments: unknown = Array.isArray(data) ? data[0] : undefined;
  const said = Array.isArray(segments) && segments.some((s) => Array.isArray(s) && typeof s[0] === 'string' && s[0].trim());
  return said ? body : undefined;
}

export async function translate(options: TranslateOptions, log: (text: string) => void = () => undefined): Promise<TranslateReport> {
  const files = runFiles(outside(options.run));
  const input = outside(options.input);
  const answers = new AnswerFile(outside(options.cache), options.endpoint);
  const summary = readJson<Summary>(files.summary);
  const prepared = new Map((await allRows<PreparedLine>(files.prepared)).map((l) => [l.id, l]));
  const wanted = new Map<string, number>();
  for (const { cluster } of prepared.values()) wanted.set(cluster, (wanted.get(cluster) ?? 0) + 1);

  /** The kept lines read again with the answers in hand, the lines before them included: the extension learns from those. */
  const replay = async (): Promise<{ done: TranslatedLine[]; missing: Map<string, string> }> => {
    const done: TranslatedLine[] = [];
    const missing = new Map<string, string>();
    const left = new Map(wanted);
    const channels = new Map<string, [Arm, Arm]>();
    let found = 0;
    for await (const line of left.size > 0 ? chatLines(input) : []) {
      const todo = left.get(line.cluster);
      if (!todo || setOf(line.cluster) !== summary.set) continue;
      let arms = channels.get(line.cluster);
      if (!arms) channels.set(line.cluster, (arms = armsFor(line, summary, answers.get)));
      const a = await arms[0].read(line.text);
      const b = await arms[1].read(line.text);
      const was = prepared.get(line.id);
      if (!was) continue;
      if (was.text !== line.text || !sameSent(a.sent, was.a) || !sameSent(b.sent, was.b)) {
        throw new BenchError(`line ${line.id} is not asked as it was prepared: the input or the code changed since. Run prepare again.`);
      }
      const urls = [...a.missing, ...b.missing];
      for (const url of urls) missing.set(requestKey(url), url);
      const { id, cluster, lang, text } = line;
      if (urls.length === 0) done.push({ id, cluster, lang, text, a: a.shown, b: b.shown });
      if (todo > 1) left.set(cluster, todo - 1);
      else {
        left.delete(cluster);
        channels.delete(cluster);
      }
      if (++found === prepared.size) break;
    }
    if (found < prepared.size) throw new BenchError(`${prepared.size - found} prepared lines are no longer in the input. Run prepare again.`);
    return { done, missing };
  };

  // Which second question a line needs is known once the first is answered: read, ask, and read again until nothing is missing.
  const failed = new Set<string>();
  let requests = 0;
  let inARow = 0;
  for (;;) {
    const { done, missing } = await replay();
    const todo = [...missing].filter(([key]) => !failed.has(key));
    if (todo.length === 0) {
      writeRows(files.translated, done);
      return { lines: done.length, incomplete: prepared.size - done.length, requests };
    }
    log(`${todo.length} requests to make, about ${Math.ceil((todo.length * options.delay) / 60_000)} min`);
    for (const [key, url] of todo) {
      if (requests++ > 0) await wait(options.delay);
      const body = await ask(url, options.endpoint);
      if (body !== undefined) {
        answers.add(key, body);
        inARow = 0;
        continue;
      }
      failed.add(key);
      if (++inARow >= FAILURES_MAX) throw new Refused(`${FAILURES_MAX} requests in a row without an answer. Nothing more was asked. Wait, then run the same command again: it goes on from here.`);
    }
  }
}
