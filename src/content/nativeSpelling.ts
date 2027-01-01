import { MAX_TEXT_LENGTH } from '~/shared/constants';
import { send } from '~/shared/messages';
import { isSameLanguageAsTarget } from './filters';
import { bare, LETTERS, type Letters } from './spellingLetters';
import { SPELLING_WAKE } from './spellingWake';

/**
 * Greek and Bulgarian typed in Latin letters, Hungarian and Czech typed without accents, written as they should be
 * before the line goes to the engine: "den katalava tipota" leaves as "δεν κατάλαβα τίποτα". The message on screen is
 * never touched, and langDetect.ts knows nothing of this. Numbers and licence: docs/native-spelling.md.
 *
 * A line is rewritten only with two different words of proof: words at least 20 times more frequent in that language
 * than in any other. French was measured too and gained nothing. A line that has its accents, or its alphabet, is left as
 * typed; a Hungarian one still gets its language from its proofs, "nem értem ennek a szabályait" was announced as French.
 *
 * The tables are heavy (130 to 320 KB): the worker hands one over the first time a line holds one of its most frequent
 * markers, or in a channel of that language. Most tabs never load any.
 */

const CODES = Object.keys(SPELLING_WAKE);
const WAKE = CODES.map((lang) => [lang, new Set(SPELLING_WAKE[lang]!.split(' '))] as const);

/** What must stay as typed around the words: a link, a name, a tag, a command, a file, a placeholder. */
const LEFT_ALONE = String.raw`https?:\/\/\S+|⟦\d+⟧|(?<![\p{L}\p{N}])[@#!$/][\p{L}\p{N}_]+|[\p{L}\p{N}]+(?:[._@\\][\p{L}\p{N}]+)+|[\p{L}\p{N}]*_[\p{L}\p{N}_]*`;
const TOKEN = new RegExp(String.raw`(${LEFT_ALONE})|[\p{L}\p{N}]+(?:['’]\p{L}+)?`, 'gu');
/** "monkaS", "xQc": a capital inside the word is a name's or an emote's. */
const ODD_CAPITALS = /\p{Ll}\p{Lu}|^\p{Lu}{2,}\p{Ll}/u;

interface Table {
  /** The written word for one as typed, in small letters. */
  written: (typed: string) => string | undefined;
  markers: ReadonlySet<string>;
  /** Typed like an English word that is far more frequent, or like a word of games. */
  english: ReadonlySet<string>;
  /** Hungarian and Czech: the frequent words that have nothing to write out. */
  known: ReadonlySet<string>;
}

/** The words of a line that may be rewritten, as typed. */
function* wordsOf(text: string): Generator<string> {
  for (const [word, alone] of text.matchAll(TOKEN)) if (alone === undefined && !/^\p{N}+$/u.test(word) && !ODD_CAPITALS.test(word)) yield word;
}

/**
 * The most frequent word that can be typed this way in Latin letters. Every written word begins as its typing does, so
 * the sorted list is narrowed letter by letter: no list of all the typings (90,000 for Greek) is ever built.
 */
function byTyping(words: string[], letters: Letters): Table['written'] {
  const ranks = new Map<string, number>();
  words.forEach((word, rank) => {
    if (!ranks.has(bare(word))) ranks.set(bare(word), rank);
  });
  const sorted = [...ranks.keys()].sort((a, b) => (a < b ? -1 : 1));
  const units = Object.entries(letters).flatMap(([unit, typings]) => typings.split(' ').map((typed) => [unit, typed] as const));
  const firstFrom = (prefix: string): number => {
    let low = 0;
    let high = sorted.length;
    while (low < high) {
      const mid = (low + high) >> 1;
      if (sorted[mid]! < prefix) low = mid + 1;
      else high = mid;
    }
    return low;
  };
  return (typed) => {
    let best = Infinity;
    const follow = (at: number, prefix: string, last: string): void => {
      if (at === typed.length) return void (best = Math.min(best, ranks.get(prefix) ?? Infinity));
      for (const [unit, as] of units) {
        // Two letters that make a pair are read as the pair, never one by one.
        if (!typed.startsWith(as, at) || (last.length === 1 && last + unit[0]! in letters)) continue;
        const next = prefix + unit;
        if (sorted[firstFrom(next)]?.startsWith(next)) follow(at + as.length, next, unit);
      }
    };
    follow(0, '', '');
    return words[best];
  };
}

/** A table as its file writes it: a comment, then the words, the markers, the English words and the known ones, a line each. */
export function readTable(lang: string, file: string): Table | undefined {
  const [, words = '', markers = '', english = '', known = ''] = file.split('\n');
  if (!words || !markers) return undefined;
  const list = words.split(' ');
  const letters = LETTERS[lang];
  const typed = letters ? undefined : new Map(list.map((word) => [bare(word), word]));
  return {
    written: letters ? byTyping(list, letters) : (word) => typed!.get(word),
    markers: new Set(markers.split(' ')),
    english: new Set(english.split(' ')),
    known: new Set(known.split(' ')),
  };
}

const like = (typed: string, written: string): string => {
  if (typed.length > 1 && typed === typed.toUpperCase()) return written.toUpperCase();
  return /^\p{Lu}/u.test(typed) ? written[0]!.toUpperCase() + written.slice(1) : written;
};

/** Said in a chat of any language: they tell nothing of the line. */
const ANYWHERE = new Set('gg ggs ggwp haha hahaha lmao lmfao lol omg pog wp wtf xd xdd'.split(' '));

/**
 * Greek negations typed without their vowel. Left as typed, the line may be translated without its "not". They prove
 * nothing ("mn" is "mano" in Portuguese, "mine" in Romanian) and are written only in a line proved Greek without them.
 */
const NEGATIONS: Readonly<Record<string, string>> = { dn: 'δεν', mn: 'μην' };
/** "5 mn", "2.5k mn", "5’ mn": minutes or millions. */
const NUMBER_BEFORE = /\p{N}[km+'’′"€$£%]{0,3}\s*$/iu;
const COUNTS =
  'ενα δυο τρια τεσσερα τεσερα πεντε εξι επτα εφτα οκτω οχτω εννια ενια εννεα δεκα εντεκα ενδεκα δωδεκα δεκατρια δεκατεσσερα δεκαπεντε δεκαεξι δεκαεπτα ' +
  'δεκαεφτα δεκαοκτω δεκαοχτω δεκαεννια εικοσι τριαντα σαραντα πενηντα εξηντα εβδομηντα ογδοντα ενενηντα εκατο εκατον ' +
  'διακοσια τριακοσια τετρακοσια πεντακοσια εξακοσια επτακοσια εφτακοσια οκτακοσια οχτακοσια εννιακοσια χιλια εναμιση εναμισι μιση μισο λιγα μερικα πολλα πολα ποσα τοσα καμποσα καθε';
/** The same counted in words, however they are typed: "exi" is six here, though the table reads the commoner "έχει". */
const COUNT_BEFORE = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${COUNTS.replace(/[αεο]υ|[αεο]ι|μπ|ντ|\p{L}/gu, (unit) => `(?:${LETTERS.el![unit]!.replaceAll(' ', '|')})`).replaceAll(' ', '|')})\\s+$`,
  'iu',
);
/** "o mn", "ta dn": a noun or a name. Not after "tou" or "to", which end the phrase before a negation too. */
const ARTICLE_BEFORE = /(?<![\p{L}\p{N}])(?:o|oi|t[wo]n|ta)\s+$/iu;

/** The negation `word` stands for at `at`: a Greek word always follows one, and "mn" after a number counts something. */
function negation(word: string, at: number, text: string, table: Table): string | undefined {
  const small = word.toLowerCase();
  if (!Object.hasOwn(NEGATIONS, small)) return undefined;
  const next = /^\s+([\p{L}\p{N}]+)/u.exec(text.slice(at + word.length, at + word.length + 40))?.[1];
  if (!next || /^\p{N}+$/u.test(next) || ODD_CAPITALS.test(next)) return undefined;
  const after = next.toLowerCase();
  if (ANYWHERE.has(after) || table.english.has(after) || table.written(after) === undefined) return undefined;
  const before = text.slice(Math.max(0, at - 40), at);
  if (ARTICLE_BEFORE.test(before) || (small === 'mn' && (NUMBER_BEFORE.test(before) || COUNT_BEFORE.test(before)))) return undefined;
  return NEGATIONS[small];
}

/** A line and its answer with the negations as short in both: the service may hand "δεν" back as "den" where "dn" was typed. */
export const shortNegations = (line: string): string => line.replace(/(?<![\p{L}\p{N}])(?:den|m[ihy]n)(?![\p{L}\p{N}])/giu, (word) => word[0]! + word[2]!);

/** `text` with the words of `table` written out, and the short negations of a line known to be Greek. The line around them does not move. */
function rewrite(text: string, table: Table, greek = false): { text: string; changed: number } {
  let changed = 0;
  const out = text.replace(TOKEN, (word: string, alone: string | undefined, at: number) => {
    const small = word.toLowerCase();
    if (alone !== undefined || /^\p{N}+$/u.test(word) || ODD_CAPITALS.test(word) || table.english.has(small)) return word;
    const written = (greek ? negation(word, at, text, table) : undefined) ?? table.written(small);
    if (written === undefined) return word;
    changed += 1;
    return like(word, written);
  });
  return { text: out, changed };
}

/** A letter and its accent. Not the invisible sign after an emoji (❤️), a mark too. */
const ACCENTED = /\p{L}[\u0300-\u036f]|[łıđ]/u;
/** The author writes the letters of the language already: what they left bare, they meant so. */
const writesIt = (text: string, lang: string): boolean => (LETTERS[lang] ? /[\p{Script=Greek}\p{Script=Cyrillic}]/u : ACCENTED).test(LETTERS[lang] ? text : text.normalize('NFD'));

export interface NativeSpelling {
  language: string;
  /** The same line, or the form of it that goes to the engine, with its words written out. */
  write: (text: string) => string;
}

/** Its proofs were counted on lines with their accents too: they name the language of a line that has nothing to write out. */
const NAMES_ALONE = 'hu';

const mostly = (words: readonly string[], are: (word: string) => boolean): boolean => words.filter(are).length > words.length / 2;

/**
 * Whether the line is in the language, and not another one that quotes two of its words ("he always says nem tudom but he
 * is the best"). In another alphabet, 60 % of its words are to be written out. In the same one, more than half are words
 * of the language.
 */
const mostlyIn = (words: readonly string[], lang: string, table: Table, changed: number): boolean =>
  LETTERS[lang]
    ? changed >= words.length * 0.6
    : mostly([...new Set(words.map(bare))].filter((w) => !ANYWHERE.has(w)), (w) => table.markers.has(w) || table.known.has(w) || table.written(w) !== undefined);

/** The line in the language of `table`, when it is surely in it and there is something to do for it. */
export function spelledIn(text: string, lang: string, table: Table, shortForms = true): NativeSpelling | undefined {
  // Accents typed apart from their letter cut every word in pieces.
  text = text.normalize('NFC');
  const words = [...wordsOf(text)].map((w) => w.toLowerCase());
  const typed = lang === NAMES_ALONE ? words.map(bare) : words;
  if (new Set(typed.filter((w) => table.markers.has(w))).size < 2) return undefined;
  const { changed } = writesIt(text, lang) ? { changed: 0 } : rewrite(text, table);
  if (!mostlyIn(words, lang, table, changed)) return undefined;
  if (changed === 0) return lang === NAMES_ALONE ? { language: lang, write: (line) => line } : undefined;
  return {
    language: lang,
    write: (line) => {
      const { text: out } = rewrite(line.normalize('NFC'), table, shortForms && lang === 'el');
      return out.length > MAX_TEXT_LENGTH ? line : out;
    },
  };
}

/** How often a table that did not come is asked for in a page. */
const TRIES = 3;
/** A line waits this long for its table. Past it, the line leaves as typed and the table serves the next ones. */
const WAIT_MS = 1500;

const tries = new Map<string, number>();
const tables = new Map<string, Table>();
const asked = new Map<string, Promise<void>>();

/** One question for all the lines that wait. A worker that has no table to give is not asked by every line. */
function load(lang: string): Promise<void> {
  let answer = asked.get(lang);
  if (!answer) {
    if ((tries.get(lang) ?? 0) >= TRIES) return Promise.resolve();
    tries.set(lang, (tries.get(lang) ?? 0) + 1);
    answer = send({ type: 'spelling.table', lang })
      .then((res) => {
        const table = res.type === 'spelling.table' && res.payload ? readTable(lang, res.payload) : undefined;
        if (table) tables.set(lang, table);
      })
      .catch(() => undefined)
      .then(() => void asked.delete(lang));
    asked.set(lang, answer);
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  const late = new Promise<void>((resolve) => (timer = setTimeout(resolve, WAIT_MS)));
  return Promise.race([answer, late]).finally(() => clearTimeout(timer));
}

/**
 * The language and the true spelling of a line typed without its letters, or undefined: nearly every line, after one look
 * at its words. `channel` is the language of the channel; without `shortForms`, the Greek negations typed "dn" and "mn" stay. Not for a reader of the language, who reads the line as it is.
 */
export async function nativeSpelling(text: string, target: string, channel?: string, shortForms = true): Promise<NativeSpelling | undefined> {
  const words = [...wordsOf(text)].map((w) => bare(w.toLowerCase()));
  if (words.length < 2) return undefined;
  for (const [lang, wake] of WAKE) {
    if (isSameLanguageAsTarget(lang, target) || (lang !== NAMES_ALONE && writesIt(text, lang))) continue;
    if (!tables.has(lang)) {
      if (channel !== lang && !words.some((w) => wake.has(w))) continue;
      await load(lang);
    }
    const table = tables.get(lang);
    const found = table && spelledIn(text, lang, table, shortForms);
    if (found) return found;
  }
  return undefined;
}

/** Tests only: as in a tab just opened. */
export function forgetTables(): void {
  tables.clear();
  tries.clear();
  asked.clear();
}
