import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { langOfTag } from '~/shared/languages';
import { BenchError, chatLines, outside, refuseIfJudged, runFiles, variantsFile, writeJson, writeRows, type ChatLine } from './files';
import { Channel, type Learnt, type Reading, type Sent } from './replay';
import { hash } from './stats';
import { VARIANTS, type Around, type Variant } from './variants';

export type SetName = 'tune' | 'test';

/** Which half a channel belongs to, for good: never a setting, or the split could be drawn until it pleases. */
export const setOf = (cluster: string): SetName => (hash(`kct-quality ${cluster}`) % 2 === 0 ? 'tune' : 'test');

interface Common {
  input: string;
  target: string;
  set: SetName;
  langIs: 'channel' | 'line';
  /** For each variant. */
  maxLines: number;
  seed: string;
}

export interface PrepareOptions extends Common {
  /** Each variant gets its own folder in there. */
  out: string;
  variants: string[];
}

export interface PreparedLine extends ChatLine {
  a: Sent;
  b: Sent;
  learnt: Learnt;
}

export interface Summary extends Common {
  variant: string;
  /** Lines of the set, and what became of them. */
  lines: number;
  channels: number;
  leftByBoth: number;
  sentTheSame: number;
  different: number;
  /** Of `different`, those that go on. */
  kept: number;
  /** Lines of the other set, not read. */
  otherSet: number;
}

export function variantNamed(name: string): Variant {
  const variant = Object.hasOwn(VARIANTS, name) ? VARIANTS[name] : undefined;
  if (!variant) throw new BenchError(`no variant "${name}". There are: ${Object.keys(VARIANTS).join(', ')}`);
  return variant;
}

export const declared = (lang: string, langIs: Common['langIs']): string | undefined => (langIs === 'channel' ? langOfTag(lang) : undefined);

const LANGUAGE_CODE = /^[a-z]{2,3}(?:[-_][a-z0-9]+)*$/i;

const alike = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
export const sameSent = (a: Sent, b: Sent): boolean => alike(a, b);

/** What B sends for a line A just read. The line goes through again only when the variant changed its question. */
async function sentBy(variant: Variant, a: Reading, channel: Channel, before: Learnt, typed: string): Promise<Sent> {
  const { question } = a;
  const { target, channelLang } = channel;
  if (!question || !variant.ask || alike(variant.ask(question, { typed, target, channelLang }), question)) return a.sent;
  channel.goBackTo(before);
  return (await channel.read(typed, variant)).sent;
}

/** One line alone, as the extension sends it today and as `variant` would. For the tests of a variant. */
export async function askedBy(variant: Variant, typed: string, { target, channelLang }: Omit<Around, 'typed'>): Promise<{ a: Sent; b: Sent }> {
  const channel = new Channel(target, channelLang, () => undefined);
  const before = channel.learnt();
  const a = await channel.read(typed, VARIANTS.same!);
  return { a: a.sent, b: await sentBy(variant, a, channel, before, typed) };
}

interface Kept {
  at: number;
  /** Drawn from the seed and the line alone: variants that change the same line keep it together, and share its answers. */
  draw: number;
  line: PreparedLine;
}

/** The `max` lines with the lowest draw. */
const lowest = (kept: Kept[], max: number): Kept[] => kept.sort((x, y) => x.draw - y.draw || x.at - y.at).slice(0, max);

/** What `linesOf` met on its way. */
export interface Met {
  lines: number;
  channels: number;
  otherSet: number;
}

/** The lines of one set, each with its channel, as it was before the line. Refuses an input that says two things at once. */
export async function* linesOf(common: Pick<Common, 'input' | 'target' | 'set' | 'langIs'>, met: Met): AsyncGenerator<{ line: ChatLine; channel: Channel }> {
  const channels = new Map<string, { lang: string; channel: Channel }>();
  const ids = new Set<string>();
  for await (const line of chatLines(common.input)) {
    if (setOf(line.cluster) !== common.set) {
      met.otherSet++;
      continue;
    }
    if (ids.has(line.id)) throw new BenchError(`two lines have the id ${line.id}`);
    ids.add(line.id);
    // The extension announces what it is given, known to it or not. A name such as "Spanish" would reach the service.
    if (common.langIs === 'channel' && line.lang && !LANGUAGE_CODE.test(line.lang)) throw new BenchError(`line ${line.id}: "lang" is no language code, such as "es"`);
    let known = channels.get(line.cluster);
    if (!known) channels.set(line.cluster, (known = { lang: line.lang, channel: new Channel(common.target, declared(line.lang, common.langIs), () => undefined) }));
    if (common.langIs === 'channel' && known.lang !== line.lang) {
      throw new BenchError(`channel ${line.cluster} has lines in ${known.lang} and ${line.lang}: if "lang" is the language of each line, pass --lang-is line`);
    }
    met.lines = ids.size;
    met.channels = channels.size;
    yield { line, channel: known.channel };
  }
}

export async function prepare(options: PrepareOptions): Promise<Summary[]> {
  const { out, variants, ...common } = { ...options, input: outside(options.input), out: outside(options.out) };
  if (variants.length === 0) throw new BenchError('no variant to prepare');
  const runs = [...new Set(variants)].map((name) => {
    const variant = variantNamed(name);
    const dir = outside(join(out, name));
    refuseIfJudged(dir);
    const summary: Summary = { ...common, variant: name, lines: 0, channels: 0, leftByBoth: 0, sentTheSame: 0, different: 0, kept: 0, otherSet: 0 };
    return { dir, variant, summary, kept: [] as Kept[] };
  });
  const met: Met = { lines: 0, channels: 0, otherSet: 0 };
  for await (const { line, channel } of linesOf(common, met)) {
    const learnt = channel.learnt();
    const a = await channel.read(line.text, VARIANTS.same!);
    for (const run of runs) {
      const b = await sentBy(run.variant, a, channel, learnt, line.text);
      if (sameSent(a.sent, b)) {
        if (b.to === 'nobody') run.summary.leftByBoth++;
        else run.summary.sentTheSame++;
        continue;
      }
      run.summary.different++;
      run.kept.push({ at: met.lines, draw: hash(`sample ${common.seed} ${line.id}`), line: { ...line, a: a.sent, b, learnt } });
      if (run.kept.length >= 2 * common.maxLines + 1000) run.kept = lowest(run.kept, common.maxLines);
    }
  }
  // Away first: stopped half way, the folder holds no run rather than old and new ones mixed.
  rmSync(variantsFile(out), { force: true });
  const summaries = runs.map(({ dir, summary, kept }) => {
    const files = runFiles(dir);
    const lines = lowest(kept, common.maxLines).sort((x, y) => x.at - y.at).map((k) => k.line);
    // What the later steps made of another preparation must not pass for this one's.
    for (const old of [files.translated, files.items, files.key, files.report]) rmSync(old, { force: true });
    const full: Summary = { ...summary, ...met, kept: lines.length };
    writeRows(files.prepared, lines);
    writeJson(files.summary, full);
    return full;
  });
  writeJson(variantsFile(out), runs.map((r) => r.summary.variant));
  return summaries;
}
