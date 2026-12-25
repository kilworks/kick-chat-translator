import { rmSync } from 'node:fs';
import { Arm, type Sent } from './replay';
import { langOfTag } from '~/shared/languages';
import { BenchError, chatLines, outside, refuseIfJudged, runFiles, writeJson, writeRows, type ChatLine } from './files';
import { hash, seeded } from './stats';
import { VARIANTS, type Variant } from './variants';

export type SetName = 'tune' | 'test';

/** Which half a channel belongs to, for good: never a setting, or the split could be drawn until it pleases. */
export const setOf = (cluster: string): SetName => (hash(`kct-quality ${cluster}`) % 2 === 0 ? 'tune' : 'test');

export interface PrepareOptions {
  input: string;
  out: string;
  variant: string;
  target: string;
  set: SetName;
  langIs: 'channel' | 'line';
  maxLines: number;
  seed: string;
}

export interface PreparedLine extends ChatLine {
  a: Sent;
  b: Sent;
}

export interface Summary extends PrepareOptions {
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

/** The two versions of the extension on one channel. */
export function armsFor(line: ChatLine, o: Pick<PrepareOptions, 'variant' | 'target' | 'langIs'>, answers: (key: string) => string | undefined): [Arm, Arm] {
  const channelLang = o.langIs === 'channel' ? langOfTag(line.lang) : undefined;
  return [new Arm(VARIANTS.same!, o.target, channelLang, answers), new Arm(variantNamed(o.variant), o.target, channelLang, answers)];
}

export const sameSent = (a: Sent, b: Sent): boolean => JSON.stringify(a) === JSON.stringify(b);

export async function prepare(options: PrepareOptions): Promise<Summary> {
  const o = { ...options, input: outside(options.input), out: outside(options.out) };
  variantNamed(o.variant);
  refuseIfJudged(o.out);
  const summary: Summary = { ...o, lines: 0, channels: 0, leftByBoth: 0, sentTheSame: 0, different: 0, kept: 0, otherSet: 0 };
  const channels = new Map<string, { lang: string; arms: [Arm, Arm] }>();
  const ids = new Set<string>();
  const random = seeded(`sample ${o.seed}`);
  // A uniform draw of `maxLines` out of however many come, without holding them all.
  const kept: { order: number; line: PreparedLine }[] = [];
  for await (const line of chatLines(o.input)) {
    if (setOf(line.cluster) !== o.set) {
      summary.otherSet++;
      continue;
    }
    if (ids.has(line.id)) throw new BenchError(`two lines have the id ${line.id}`);
    ids.add(line.id);
    summary.lines++;
    let channel = channels.get(line.cluster);
    if (!channel) channels.set(line.cluster, (channel = { lang: line.lang, arms: armsFor(line, o, () => undefined) }));
    if (o.langIs === 'channel' && channel.lang !== line.lang) {
      throw new BenchError(`channel ${line.cluster} has lines in ${channel.lang} and ${line.lang}: if "lang" is the language of each line, pass --lang-is line`);
    }
    const a = (await channel.arms[0].read(line.text)).sent;
    const b = (await channel.arms[1].read(line.text)).sent;
    if (sameSent(a, b)) {
      if (a.to === 'nobody') summary.leftByBoth++;
      else summary.sentTheSame++;
      continue;
    }
    const entry = { order: summary.different++, line: { ...line, a, b } };
    if (kept.length < o.maxLines) kept.push(entry);
    else {
      const at = Math.floor(random() * summary.different);
      if (at < o.maxLines) kept[at] = entry;
    }
  }
  summary.channels = channels.size;
  summary.kept = kept.length;
  const files = runFiles(o.out);
  // What the later steps made of another preparation must not pass for this one's.
  for (const old of [files.translated, files.items, files.key, files.report]) rmSync(old, { force: true });
  writeRows(files.prepared, kept.sort((x, y) => x.order - y.order).map((k) => k.line));
  writeJson(files.summary, summary);
  return summary;
}
