import { readsTheSame } from '~/content/filters';
import { allRows, digest, outside, readJson, refuseIfJudged, runFiles, writeJson, writeRows } from './files';
import type { Summary } from './prepare';
import { seeded, shuffled } from './stats';
import type { TranslatedLine } from './translate';

export interface Item {
  item: string;
  /** Of the channel, or of the line, as the input says. */
  lang: string;
  target: string;
  source: string;
  x: string | null;
  y: string | null;
}

/** What an item is. The judges never see it. */
export type KeyEntry =
  | { kind: 'pair'; id: string; a: 'x' | 'y' }
  | { kind: 'damaged'; damaged: 'x' | 'y' }
  | { kind: 'same' };
export interface Key {
  /** Of the translations the items were made from. */
  translations: string;
  /** Too few lines to hide controls among: nobody can judge this run. */
  tooFew?: true;
  items: Record<string, KeyEntry>;
}

/** One control of each kind for this many real items, and never fewer than the minimum. */
const ITEMS_PER_CONTROL = 10;
const CONTROLS_MIN = 10;

/** A line with a translation to make a control of: today's, or the variant's where today leaves the line as typed. */
type Shown = TranslatedLine & { said: string };

/** The translation spoiled in a way nobody can miss, or undefined where this way does not apply. */
const DAMAGES: ((line: Shown, other: Shown) => string | undefined)[] = [
  (_line, other) => other.said,
  (line) => {
    const words = line.said.split(/\s+/);
    return words.length >= 6 ? words.slice(0, Math.floor(words.length / 2)).join(' ') : undefined;
  },
  (line) => line.text,
];

function damage(line: Shown, others: readonly Shown[], kind: number, random: () => number): string | undefined {
  for (let i = 0; i < 200; i++) {
    const other = others[Math.floor(random() * others.length)]!;
    // The kind it was given first, then another line's translation, which any line can take.
    const spoiled = DAMAGES[i === 0 ? kind % DAMAGES.length : 0]!(line, other);
    if (spoiled && !readsTheSame(spoiled, line.said) && (i === 0 || !readsTheSame(other.text, line.text))) return spoiled;
  }
  return undefined;
}

export async function judgeItems(options: { run: string; seed: string }): Promise<{ pairs: number; shownTheSame: number; controls: number; tooFew: boolean }> {
  const files = runFiles(outside(options.run));
  refuseIfJudged(outside(options.run));
  const { target } = readJson<Summary>(files.summary);
  const lines = await allRows<TranslatedLine>(files.translated);
  const random = seeded(`judge ${options.seed}`);
  const pairs = lines.filter((l) => l.a !== l.b);
  const made: { item: Omit<Item, 'item'>; key: KeyEntry }[] = [];
  const side = (): 'x' | 'y' => (random() < 0.5 ? 'x' : 'y');
  const add = (line: TranslatedLine, at: 'x' | 'y', first: string | null, second: string | null, key: KeyEntry): void => {
    made.push({ item: { lang: line.lang, target, source: line.text, x: at === 'x' ? first : second, y: at === 'x' ? second : first }, key });
  };
  for (const line of pairs) {
    const a = side();
    add(line, a, line.a, line.b, { kind: 'pair', id: line.id, a });
  }
  const controls = pairs.length === 0 ? 0 : Math.max(CONTROLS_MIN, Math.ceil(pairs.length / ITEMS_PER_CONTROL));
  if (controls > 0) {
    const shown = lines.flatMap((l): Shown[] => (l.a ?? l.b) === null ? [] : [{ ...l, said: (l.a ?? l.b)! }]);
    // Lines the judge does not see elsewhere come first.
    const pool = [...shuffled(shown.filter((l) => l.a === l.b), random), ...shuffled(shown.filter((l) => l.a !== l.b), random)];
    for (let i = 0; i < controls; i++) {
      const spoiled = pool[(2 * i) % pool.length];
      const spoilt = spoiled && damage(spoiled, pool, i, random);
      if (!spoilt) {
        writeRows(files.items, []);
        writeJson(files.key, { translations: digest(files.translated), tooFew: true, items: {} } satisfies Key);
        return { pairs: pairs.length, shownTheSame: lines.length - pairs.length, controls: 0, tooFew: true };
      }
      const damaged = side();
      add(spoiled, damaged, spoilt, spoiled.said, { kind: 'damaged', damaged });
      const twin = pool[(2 * i + 1) % pool.length]!;
      add(twin, 'x', twin.said, twin.said, { kind: 'same' });
    }
  }
  const items: Item[] = [];
  const key: Key = { translations: digest(files.translated), items: {} };
  shuffled(made, random).forEach((m, i) => {
    const item = `i${String(i + 1).padStart(5, '0')}`;
    items.push({ item, ...m.item });
    key.items[item] = m.key;
  });
  writeRows(files.items, items);
  writeJson(files.key, key);
  return { pairs: pairs.length, shownTheSame: lines.length - pairs.length, controls, tooFew: false };
}
