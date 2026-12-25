import { appendFileSync, existsSync, mkdirSync, readFileSync, truncateSync } from 'node:fs';
import { dirname } from 'node:path';
import { realFetch } from './page';
import { askTogether, Channel, type Answer, type Reading, type Wanted } from './replay';
import { allRows, BenchError, outside, readJson, refuseIfJudged, runFiles, writeRows, type ChatLine } from './files';
import { declared, sameSent, variantNamed, type PreparedLine, type Summary } from './prepare';
import { VARIANTS } from './variants';

/** The service said no: nothing more is asked, and nothing is retried. */
export class Refused extends BenchError {}

export interface TranslateOptions {
  runs: string[];
  cache: string;
  /** Milliseconds between an answer and the next request. */
  delay: number;
  /** Lines in one request, at most. */
  batch: number;
  /** Somewhere else than Google, for a rehearsal or a test: `http://localhost:8080`. */
  endpoint?: string;
}

export interface TranslatedLine extends ChatLine {
  /** What the reader sees with each version, null when the line stays as typed. */
  a: string | null;
  b: string | null;
}

export interface TranslateReport {
  runs: {
    dir: string;
    lines: number;
    /** Lines without an answer, left out of the file: run the step again. */
    incomplete: number;
  }[];
  requests: number;
}

/** Requests in a row without an answer before asking whether it is the lines, or a service that is down or refuses without saying so. */
const FAILURES_MAX = 3;
const TIMEOUT_MS = 20_000;
const AGAIN = 'Nothing more was asked. Wait, then run the same command again: it goes on from here.';
const wait = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms));

/** Answers on disk, one line each, written as they come: a run that stops loses nothing. */
class AnswerFile {
  private readonly answers = new Map<string, Answer>();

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
      const { key, translatedText, detectedLang } = row.startsWith(start) ? (JSON.parse(row) as Record<string, unknown>) : {};
      if (typeof key === 'string' && typeof translatedText === 'string' && typeof detectedLang === 'string') this.answers.set(key, { translatedText, detectedLang });
      else ours = false;
    }
    // Before anything is cut: a wrong path here may be the chat itself.
    if (!ours) throw new BenchError(`${path} is not a file of answers: give --cache a file of its own`);
    if (tail) truncateSync(path, Buffer.byteLength(whole));
  }

  readonly get = (key: string): Answer | undefined => this.answers.get(this.from + key);

  add(answers: { key: string; answer: Answer }[]): void {
    let rows = '';
    for (const { key, answer: { translatedText, detectedLang } } of answers) {
      rows += `${JSON.stringify({ key: this.from + key, translatedText, detectedLang })}\n`;
      this.answers.set(this.from + key, { translatedText, detectedLang });
    }
    appendFileSync(this.path, rows);
  }
}

/** One request, never two. The answers in order, blank where there is none; undefined when the whole request failed. */
async function ask(lines: readonly Wanted[], endpoint?: string): Promise<Answer[] | undefined> {
  let requests = 0;
  let refusal: string | undefined;
  const send: typeof fetch = async (input, init) => {
    // The client tries again at once, with its other name or line by line. Here a next request waits its turn.
    if (requests++ > 0) throw new Error('one request at a time');
    const url = new URL(input as string);
    const res = await realFetch(endpoint ? new URL(url.pathname + url.search, endpoint) : url, { ...init, redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const { status } = res;
    // A redirect leads to the page that asks for a proof of being human.
    if (status === 429 || status === 403 || (status >= 300 && status < 400)) refusal = `the service refused (HTTP ${status})`;
    const body = await res.text();
    if (status === 200) {
      try {
        JSON.parse(body);
      } catch {
        refusal = 'the service sent a page instead of an answer, which is how it refuses';
      }
    }
    // Rebuilt: a Response cannot be made with every status there is.
    return new Response(body, { status: status === 200 ? 200 : 503 });
  };
  const answers = await askTogether(lines, send).catch(() => undefined);
  if (refusal) throw new Refused(`${refusal}. ${AGAIN}`);
  return answers;
}

/** Requests of `size` lines at most, each of one pair of languages: the client announces a source only when all share it. */
function grouped(lines: Iterable<Wanted>, size: number): Wanted[][] {
  const byLanguages = new Map<string, Wanted[]>();
  for (const line of lines) {
    const languages = `${line.sourceLangHint ?? 'auto'} ${line.targetLang}`;
    const same = byLanguages.get(languages);
    if (same) same.push(line);
    else byLanguages.set(languages, [line]);
  }
  return [...byLanguages.values()].flatMap((all) => Array.from({ length: Math.ceil(all.length / size) }, (_, i) => all.slice(i * size, (i + 1) * size)));
}

interface Run {
  dir: string;
  summary: Summary;
  prepared: PreparedLine[];
}

/** A kept line read again as each version, after the same lines as when it was prepared. */
async function readBoth({ summary }: Run, line: PreparedLine, answers: AnswerFile): Promise<[Reading, Reading]> {
  const channel = new Channel(summary.target, declared(line.lang, summary.langIs), answers.get);
  const read = async (name: string, was: PreparedLine['a']): Promise<Reading> => {
    channel.goBackTo(line.learnt);
    const reading = await channel.read(line.text, name === 'same' ? VARIANTS.same! : variantNamed(name));
    if (!sameSent(reading.sent, was)) throw new BenchError(`line ${line.id} is not asked as it was prepared: the code changed since. Run prepare again.`);
    return reading;
  };
  return [await read('same', line.a), await read(summary.variant, line.b)];
}

export async function translate(options: TranslateOptions, log: (text: string) => void = () => undefined): Promise<TranslateReport> {
  const runs: Run[] = [];
  for (const path of options.runs) {
    const dir = outside(path);
    refuseIfJudged(dir);
    const files = runFiles(dir);
    runs.push({ dir, summary: readJson<Summary>(files.summary), prepared: await allRows<PreparedLine>(files.prepared) });
  }
  const answers = new AnswerFile(outside(options.cache), options.endpoint);
  const failed = new Set<string>();
  let requests = 0;
  let inARow = 0;
  /** A line the service did answer once. */
  let known: Wanted | undefined;
  const request = async (group: Wanted[]): Promise<Answer[] | undefined> => {
    if (requests++ > 0) await wait(options.delay);
    return ask(group, options.endpoint);
  };
  // Which second question a line needs is known once the first is answered: read, ask, and read again until nothing is missing.
  for (;;) {
    const missing = new Map<string, Wanted>();
    const done: TranslatedLine[][] = [];
    for (const run of runs) {
      const lines: TranslatedLine[] = [];
      for (const line of run.prepared) {
        const [a, b] = await readBoth(run, line, answers);
        const wanted = [...a.wanted, ...b.wanted];
        const unanswered = wanted.filter((w) => !answers.get(w.key));
        known ??= wanted.find((w) => answers.get(w.key));
        for (const w of unanswered) if (!failed.has(w.key)) missing.set(w.key, w);
        const { id, cluster, lang, text } = line;
        if (unanswered.length === 0) lines.push({ id, cluster, lang, text, a: a.shown, b: b.shown });
      }
      done.push(lines);
    }
    if (missing.size === 0) {
      runs.forEach(({ dir }, i) => writeRows(runFiles(dir).translated, done[i]!));
      return { runs: runs.map(({ dir, prepared }, i) => ({ dir, lines: done[i]!.length, incomplete: prepared.length - done[i]!.length })), requests };
    }
    const queue = grouped(missing.values(), options.batch);
    log(`${missing.size} lines to ask in ${queue.length} requests, about ${Math.ceil((queue.length * options.delay) / 60_000)} min`);
    for (let group = queue.shift(); group; group = queue.shift()) {
      const said = await request(group);
      const answered = group.flatMap(({ key }, i) => (said?.[i]?.translatedText.trim() ? [{ key, answer: said[i] }] : []));
      if (answered.length > 0) {
        answers.add(answered);
        known ??= group.find(({ key }) => answers.get(key));
        inARow = 0;
      } else if (++inARow >= FAILURES_MAX) {
        // Some lines never get an answer. A line that had one tells them from a service that stopped answering.
        const alive = known && (await request([known]))?.[0]?.translatedText.trim();
        if (!alive) throw new Refused(`${FAILURES_MAX} requests in a row without an answer. ${AGAIN}`);
        inARow = 0;
      }
      // One line can sink the others with it: they are asked again in smaller groups, down to that line alone.
      const left = group.filter(({ key }) => !answers.get(key));
      if (left.length === 0) continue;
      if (group.length === 1) failed.add(left[0]!.key);
      else if (left.length < group.length) queue.push(...left.map((w) => [w]));
      else queue.push(left.slice(0, left.length >> 1), left.slice(left.length >> 1));
    }
  }
}
