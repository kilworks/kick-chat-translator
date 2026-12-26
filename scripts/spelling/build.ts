/**
 * Builds the tables of src/content/nativeSpelling.ts: public/spelling/*.txt and src/content/spellingWake.ts.
 *
 *   git clone --depth 1 https://github.com/hermitdave/FrequencyWords
 *   npx tsx scripts/spelling/build.ts <FrequencyWords>/content/2018
 *
 * Source: FrequencyWords by Hermit Dave, commit 525f9b560de45753a5ea01069454e72e9aa541c6, the 50,000 most frequent words
 * of each language in OpenSubtitles 2018. Its words are under CC BY-SA 4.0, and so are the tables made from them:
 * public/spelling/LICENSE.txt. This script is under the licence of the repository.
 *
 * What a table holds, and why these numbers: docs/native-spelling.md.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { bare, LETTERS, type Letters } from '../../src/content/spellingLetters.ts';

const WORDS = 20_000;
const MARKERS = 4_000;
/** Greek and Bulgarian have several ways to type most words, and each is a marker. */
const TYPED_MARKERS = 5_000;
/** A marker is this many times more frequent in its language than in any other. */
const APART = 20;
/** A word typed as an English one, or as a word of the language with no accent, stays unless this many times rarer. */
const RATHER = 10;
/** Words of a language written in Latin letters that count as known in a line, the most frequent ones. */
const KNOWN = 10_000;
/** Words of the content script that make it fetch a table. */
const WAKE = 300;
/** Written without spaces or with thousands of characters: nothing to compare. `ze_*` are bilingual subtitles. */
const NOT_COMPARED = /^(?:ja|ko|th|z.*)$/;

/** Words chat types without their accent on purpose, counted on real lines that carry accents elsewhere. */
const MEANT_BARE: Record<string, string> = {
  hu:
    'a adtak agyam ah akar alma am arany as bal balra bele dolgozok e el ennek fel fos fu gomb gyereket ha haza he hello helyen helyet hova hu huzni i irom ' +
    'jolvan kor lehetnek ma meg megy mennek mer mert mindig mod modot mondanak mulva neked nevet no oh on ot papa rank szint szinten szoba szokott szoktak ' +
    'tart teli to tudnak ugye ugyis vad vagy vedd velem vennem zero',
  cs:
    'a ale ano at bez co dal dej dne dneska dolu domu energii filmu for hezky hore i je jedna jedny ji jim jine jo konci lasko let lidi mali mi min minule ' +
    'mne moc mody moji more my ne noci o pane papa party pod policii pomoc posteli prdeli prej radu roku rychle sama sami ses si sou stalo stromu tak tedka ' +
    'ty tyhle uvidime vede vi vyhral zemi zle',
};

/**
 * Words of games and streams, which subtitles hardly hold: written out, "level" was a Hungarian letter ("levél"), "pro" a Greek
 * "before" and "mic" a Czech ball. Not the ones that are everyday words when typed bare: min and meta in Greek, sus and go in
 * Bulgarian, mate in Czech.
 */
const GAME_WORDS = new Set(
  (
    'ad ads ak ammo ban bans bet bets bits boy bro chest dash elo flash hi host hud kek key king level levels low mic mid mids mod mode mods mp pad plat pro race ' +
    'ram ranked rap ray red rotate rush rust sad site song songs spin spins star tank ult valo wins'
  ).split(' '),
);

type Frequencies = Map<string, number>;

const source = process.argv[2];
if (!source || !existsSync(source)) throw new Error('usage: npx tsx scripts/spelling/build.ts <FrequencyWords>/content/2018');

function read(lang: string): Frequencies {
  const counts: Frequencies = new Map();
  for (const line of readFileSync(join(source!, lang, `${lang}_50k.txt`), 'utf8').split('\n')) {
    const at = line.lastIndexOf(' ');
    const n = Number(line.slice(at + 1));
    if (at < 1 || !Number.isInteger(n)) continue;
    const word = line.slice(0, at).trim().toLowerCase().replace(/ς/g, 'σ');
    counts.set(word, (counts.get(word) ?? 0) + n);
  }
  return counts;
}

/** Shares of the whole instead of counts: the lists are not the same size. */
function shares(counts: Frequencies): Frequencies {
  let total = 0;
  for (const n of counts.values()) total += n;
  return new Map([...counts].map(([word, n]) => [word, n / total]));
}

function withoutAccents(counts: Frequencies): Frequencies {
  const out: Frequencies = new Map();
  for (const [word, n] of counts) out.set(bare(word), (out.get(bare(word)) ?? 0) + n);
  return out;
}

const byFrequency = (counts: Frequencies): [string, number][] => [...counts].sort((a, b) => b[1] - a[1]);

/** Every way to type a word in Latin letters, 200 at most. */
function typings(word: string, letters: Letters): string[] {
  const w = bare(word);
  let out = [''];
  const parts: string[][] = [];
  for (let i = 0; i < w.length; ) {
    const unit = w.slice(i, i + 2) in letters && w.length > i + 1 ? w.slice(i, i + 2) : w[i]!;
    if (!(unit in letters)) return [];
    parts.push(letters[unit]!.split(' '));
    i += unit.length;
  }
  for (const part of parts.reverse()) out = part.flatMap((p) => out.map((rest) => p + rest)).slice(0, 200);
  return out;
}

const languages = readdirSync(source).filter((l) => !NOT_COMPARED.test(l) && existsSync(join(source, l, `${l}_50k.txt`)));
const counts = new Map(languages.map((l) => [l, read(l)]));
const typedElsewhere = new Map([...counts].map(([l, c]) => [l, shares(c)]));
const bareElsewhere = new Map([...counts].map(([l, c]) => [l, shares(withoutAccents(c))]));

/** Russian and Ukrainian, as their chat types them: they share the words in й, "davay" and "moy" prove no Bulgarian. */
const CYRILLIC: Letters = { ...LETTERS.bg, е: 'e ye', ё: 'e yo', щ: 'sh sch shch', ъ: ' y', ы: 'y i', ь: ' i y', э: 'e', і: 'i', ї: 'i yi', є: 'e ye', ґ: 'g', ј: 'j', љ: 'lj l', њ: 'nj n', ќ: 'kj k', ѓ: 'gj g', џ: 'dj dz', ѕ: 'dz' };
const cyrillicTyped = ['ru', 'uk'].map((lang) => {
  const out: Frequencies = new Map();
  for (const [word, share] of byFrequency(typedElsewhere.get(lang)!).slice(0, WORDS)) {
    for (const typed of new Set(typings(word, CYRILLIC))) out.set(typed, (out.get(typed) ?? 0) + share);
  }
  return out;
});

const ownWords = (candidates: Iterable<readonly [string, number]>, lang: string, others: Map<string, Frequencies>, most = MARKERS): string[] => {
  const rest = languages.filter((l) => l !== lang).map((l) => others.get(l)!);
  const out: string[] = [];
  for (const [typed, share] of candidates) {
    if (typed.length < 2 || GAME_WORDS.has(typed) || rest.some((o) => (o.get(typed) ?? 0) * APART >= share)) continue;
    out.push(typed);
    if (out.length === most) break;
  }
  return out;
};

const en = typedElsewhere.get('en')!;
const finalSigma = (word: string): string => word.replace(/σ$/, 'ς');
const HEADER = '# Made from FrequencyWords (Hermit Dave, OpenSubtitles 2018) by scripts/spelling/build.ts. CC BY-SA 4.0, see LICENSE.txt.';
const wake: Record<string, string> = {};
mkdirSync('public/spelling', { recursive: true });

for (const lang of ['el', 'bg', 'hu', 'cs']) {
  const own = typedElsewhere.get(lang)!;
  const letters = LETTERS[lang];
  const written = new Map<string, readonly [word: string, share: number]>();
  for (const [word, share] of byFrequency(own).slice(0, WORDS)) {
    const forms = letters ? typings(word, letters) : bare(word) === word ? [] : [bare(word)];
    for (const typed of forms) if (!written.has(typed)) written.set(typed, [word, share]);
  }
  let words: string[];
  let markers: string[];
  let english: string[] = [];
  let known: string[] = [];
  if (letters) {
    english = [...written].filter(([typed, [, share]]) => GAME_WORDS.has(typed) || (en.get(typed) ?? 0) > RATHER * share).map(([typed]) => typed);
    words = [...new Set([...written.values()].map(([word]) => finalSigma(word)))];
    const shared = (typed: string, word: string, share: number): boolean => word.includes('й') && cyrillicTyped.some((o) => (o.get(typed) ?? 0) * APART >= share);
    const proofs = [...written].filter(([typed, [word, share]]) => !shared(typed, word, share));
    markers = ownWords(proofs.map(([typed, [, share]]) => [typed, share] as const).sort((a, b) => b[1] - a[1]), lang, typedElsewhere, TYPED_MARKERS);
  } else {
    const meant = new Set(MEANT_BARE[lang]!.split(' '));
    const stays = (typed: string): boolean => typed.length < 2 || meant.has(typed) || GAME_WORDS.has(typed);
    words = [...written]
      .filter(([typed, [, share]]) => !stays(typed) && share >= RATHER * (own.get(typed) ?? 0) && (en.get(typed) ?? 0) <= RATHER * share)
      .map(([, [word]]) => word);
    markers = ownWords(byFrequency(bareElsewhere.get(lang)!).slice(0, 30_000).filter(([typed]) => /^\p{L}+$/u.test(typed)), lang, bareElsewhere);
    // What the words and the markers do not say already, less what English says as often ("is", "my").
    const said = new Set([...markers, ...words.map(bare)]);
    known = byFrequency(bareElsewhere.get(lang)!)
      .slice(0, KNOWN)
      .filter(([typed, share]) => !said.has(typed) && /^\p{L}+$/u.test(typed) && (en.get(typed) ?? 0) <= share)
      .map(([typed]) => typed);
  }
  writeFileSync(`public/spelling/${lang}.txt`, [HEADER, words.join(' '), markers.join(' '), english.join(' '), known.join(' '), ''].join('\n'));
  wake[lang] = markers.slice(0, WAKE).join(' ');
  console.info(lang, 'words', words.length, 'markers', markers.length, 'english', english.length, 'known', known.length);
}

writeFileSync(
  'src/content/spellingWake.ts',
  `// Generated by scripts/spelling/build.ts from FrequencyWords (Hermit Dave). CC BY-SA 4.0, see public/spelling/LICENSE.txt.
/** The ${WAKE} most frequent markers of each table of public/spelling: one in a line is worth fetching the table. */
export const SPELLING_WAKE: Readonly<Record<string, string>> = {
${Object.entries(wake).map(([l, w]) => `  ${l}: '${w}',`).join('\n')}
};
`,
);
