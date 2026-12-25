import { isLaughter } from './laughter';

/**
 * Japanese typed in Latin letters, written back in kana.
 *
 * Google names such a line Japanese and then hands it back untranslated, with or
 * without the source language: "kore wa kateru" comes back as "kore wa kateru".
 * The same line in kana is translated. Measured numbers are in
 * docs/language-identification.md.
 */

const VOWELS = ['a', 'i', 'u', 'e', 'o'];
const ROWS: Record<string, string> = {
  '': 'あいうえお', k: 'かきくけこ', s: 'さしすせそ', t: 'たちつてと', n: 'なにぬねの',
  h: 'はひふへほ', m: 'まみむめも', r: 'らりるれろ', g: 'がぎぐげご', z: 'ざじずぜぞ',
  d: 'だぢづでど', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ',
};
/** Consonant groups that take the i-column kana and a small ya, yu or yo. */
const GLIDES: Record<string, string> = {
  ky: 'き', sy: 'し', ty: 'ち', cy: 'ち', ny: 'に', hy: 'ひ', my: 'み', ry: 'り',
  gy: 'ぎ', zy: 'じ', jy: 'じ', by: 'び', py: 'ぴ', sh: 'し', ch: 'ち', j: 'じ',
};

const SYLLABLES = new Map<string, string>([
  ['ya', 'や'], ['yu', 'ゆ'], ['yo', 'よ'], ['wa', 'わ'], ['wo', 'を'], ['tsu', 'つ'],
  ['fu', 'ふ'], ['fa', 'ふぁ'], ['fi', 'ふぃ'], ['fe', 'ふぇ'], ['fo', 'ふぉ'],
  ['shi', 'し'], ['chi', 'ち'], ['ji', 'じ'], ['she', 'しぇ'], ['che', 'ちぇ'], ['je', 'じぇ'],
]);
for (const [c, kana] of Object.entries(ROWS)) VOWELS.forEach((v, i) => SYLLABLES.set(c + v, kana[i]!));
for (const [c, kana] of Object.entries(GLIDES)) {
  for (const [v, small] of [['a', 'ゃ'], ['u', 'ゅ'], ['o', 'ょ']]) SYLLABLES.set(c + v, kana + small);
}

/** The particles, written with another kana than the one they sound like. */
const PARTICLES = new Map([['wa', 'は'], ['o', 'を'], ['e', 'へ']]);
const LONG: Record<string, string> = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ei', ō: 'ou', â: 'aa', î: 'ii', û: 'uu', ê: 'ei', ô: 'ou' };

function wordToKana(word: string): string | undefined {
  // A drawn-out ending says nothing more: "sugoiiii" is "sugoi".
  const w = word.toLowerCase().replace(/[āīūēōâîûêô]/g, (c) => LONG[c]!).replace(/([a-z])\1{2,}/g, '$1');
  const particle = PARTICLES.get(w);
  if (particle) return particle;
  let out = '';
  for (let i = 0; i < w.length; ) {
    const syllable = [3, 2, 1].map((n) => w.slice(i, i + n)).find((s) => SYLLABLES.has(s));
    if (syllable) {
      out += SYLLABLES.get(syllable)!;
      i += syllable.length;
    } else if (w[i] === 'n' || (w[i] === 'm' && /[bmp]/.test(w[i + 1] ?? ''))) {
      out += 'ん';
      i += 1;
    } else if (/^(?:([kstgdbpjzfrh])\1|tch)/.test(w.slice(i))) {
      out += 'っ';
      i += 1;
    } else {
      return undefined;
    }
  }
  return out;
}

/** The line in kana, or undefined when one of its words cannot be Japanese in Latin letters. */
export function romajiToKana(text: string): string | undefined {
  let words = 0;
  let foreign = false;
  const kana = text.replace(/\p{L}[\p{L}\p{M}]*/gu, (word) => {
    if (isLaughter(word)) return word;
    const w = wordToKana(word);
    words += 1;
    foreign ||= w === undefined;
    return w ?? word;
  });
  if (foreign || words === 0) return undefined;
  // Japanese puts no space between words.
  return kana.replace(/(?<=\p{Script=Hiragana}) +(?=\p{Script=Hiragana})/gu, '');
}

/**
 * Words that Japanese alone writes this way: one names the line. Left out: the words English chat
 * borrowed (kawaii, sugoi, senpai, baka), "so kawaii" is not Japanese.
 */
const JAPANESE_WORDS = new Set([
  'desu', 'desho', 'deshou', 'daro', 'darou', 'nande', 'naze', 'doushite', 'dareka',
  'watashi', 'omae', 'kanojo', 'kyou', 'ashita', 'kinou', 'hontou', 'hontouni', 'zettai', 'totemo', 'chotto', 'hayaku',
  'kudasai', 'onegai', 'nasai', 'kowai', 'nemui', 'yabai', 'sasuga', 'sugiru', 'nihongo', 'eigo', 'haishin',
]);
/** Verb and adjective endings, on a word long enough to carry one: chigaimasu, tanoshikatta, owaranai. */
const JAPANESE_ENDING = /^\p{L}{2,}(?:masu|masen|mashita|deshita|katta|shita|shite|teru|anai)$/u;
/** What people of every language say: Japanese alone on its line, a clue like the ones below in a longer one ("arigato amigo"). */
const GREETINGS = [
  'arigato', 'arigatou', 'ohayo', 'ohayou', 'konnichiwa', 'itadakimasu', 'otsukare', 'otsukaresama', 'oyasumi', 'tadaima',
  'okaeri', 'ganbare', 'ganbatte', 'naruhodo', 'tasukete', 'yoroshiku', 'subarashii',
];
/**
 * Everyday words another language writes too, so two different ones are needed: wa (Dutch), boku (Polish),
 * nani (Hindi), sono (Italian), minna (Estonian), koko (Finnish), sore (Indonesian), kore and suru (Turkish).
 */
const SHARED_WORDS = new Set([
  ...GREETINGS,
  'wa', 'boku', 'nani', 'datta', 'kono', 'gomen', 'doko', 'kore', 'sore', 'sono', 'koko', 'minna', 'suru', 'kare', 'mou',
]);

/**
 * A line of Japanese in Latin letters: every word made of Japanese syllables, laughter aside, and
 * enough of them Japanese for certain. The syllables alone prove nothing: "ma dai" and "ano ginagawa
 * niya" have them too.
 */
export function readsAsRomaji(text: string): boolean {
  const words = (text.toLowerCase().match(/\p{L}[\p{L}\p{M}]*/gu) ?? []).filter((w) => !isLaughter(w));
  const enough =
    words.length === 1
      ? GREETINGS.includes(words[0]!)
      : words.some((w) => JAPANESE_WORDS.has(w) || JAPANESE_ENDING.test(w)) || new Set(words.filter((w) => SHARED_WORDS.has(w))).size >= 2;
  return enough && romajiToKana(text) !== undefined;
}
