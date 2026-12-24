/**
 * Normalize chat text so cosmetic variations collapse to the same cache key.
 * Chat repeats heavily ("WWWW"/"wwww", "loooool"/"lool", trailing punctuation).
 * Collapsing them multiplies the cache hit-rate — the #1 lever against rate-limits.
 * Shared by the SW IndexedDB cache and the content-side memory cache so both
 * agree on what counts as "the same message".
 */

/** U+0307 COMBINING DOT ABOVE, built from its code point so the source stays ASCII. */
const COMBINING_DOT_ABOVE = String.fromCharCode(0x0307);

/**
 * Lowercase for comparison. JS lowercases Turkish capital I-with-dot to a plain
 * "i" followed by a combining dot, and how many of those a string carries depends
 * on how it was capitalised, so the same word in two cases stops comparing equal.
 * Dropping the mark restores that. It deliberately does NOT fold dotless i onto
 * plain i: those are separate letters, and folding them would be wrong in every
 * other language.
 */
export function foldCase(text: string): string {
  return text.toLowerCase().split(COMBINING_DOT_ABOVE).join('');
}

/**
 * A line of several words typed all in capitals, in lower case for the engine, which
 * reads capitals as titles and acronyms ("ALL U" came back as "TOUS VOUS"). Blind
 * judged on 170 real chat lines in six languages: better 104 times, worse 32. One
 * word alone stays as typed (22 against 13, a toss-up). `lang` settles the Turkish i.
 */
export function lowerShouted(text: string, lang?: string): string {
  if (text !== text.toUpperCase() || (text.match(/\p{L}+/gu)?.length ?? 0) < 2) return text;
  return lang === 'tr' || lang === 'az' ? text.toLocaleLowerCase(lang) : foldCase(text);
}

export function normalizeForKey(text: string): string {
  return foldCase(text.trim())
    .normalize('NFKC')
    .replace(/\s+/g, ' ')
    // Digits are not elongation: collapsing them made "1000" and "100" one key, and
    // both caches replayed the first line's translation with the wrong number.
    .replace(/(\P{N})\1{2,}/gu, '$1$1')
    // Strip ALL trailing AND leading punctuation/symbols — "¿hola!" = "hola" = "hola."
    .replace(/^[\s\p{P}\p{S}]+|[\s\p{P}\p{S}]+$/gu, '');
}

/** A question mark among the punctuation normalizeForKey strips at the ends (an opening one counts too). */
const ASKED = /^[\s\p{P}\p{S}]*[¿?？؟]|[?？؟][\s\p{P}\p{S}]*$/u;

/** The punctuation and symbols normalizeForKey strips before and after the words. */
const ENDS = /^([\s\p{P}\p{S}]*)[^]*?([\s\p{P}\p{S}]*)$/u;
/** A smile or a frown typed with signs, mirrored ones included, and the bare brackets Russian speakers use. */
const FACE = /[:;=]['-]?[()[\]|/\\<>*]+|[()[\]]+['-]?[:;=]|\){2,}|\({2,}/gu;

/**
 * The end signs that change what a line says: a face, and the sign, currency or percent of the number
 * they touch. Stripped with the rest, "+1 for him" replayed the translation of "-1 for him", "20 €" the
 * one of "$20", and "i love it :)" showed ":(".
 */
function tellingSigns(text: string): string {
  const [, before = '', after = ''] = ENDS.exec(text.normalize('NFKC').trim()) ?? [];
  const words = text.normalize('NFKC').trim().slice(before.length);
  const lead = /^\p{N}/u.test(words) ? (/(?:[+<>~\u2212-]|\p{Sc} ?)+$/u.exec(before)?.[0] ?? '') : '';
  const body = words.slice(0, words.length - after.length);
  const tail = /\p{N}$/u.test(body) ? (/^\s*[\p{Sc}%+]+/u.exec(after)?.[0] ?? '') : '';
  // One bracket more or less is the same face.
  const faces = (s: string): string => (s.match(FACE) ?? []).join('').replace(/(.)\1+/gu, '$1');
  const signs = [lead, tail, faces(before) + faces(after)].map((s) => s.replace(/\s/g, ''));
  return signs.some(Boolean) ? `|${signs.join('|')}` : '';
}

/**
 * A question and the same words said as a statement translate differently, so they
 * never share an answer, and neither do lines whose end signs say something else.
 * The other end punctuation changes nothing worth a request.
 */
export function cacheKey(text: string, targetLang: string): string {
  return `${targetLang}::${normalizeForKey(text)}${ASKED.test(text) ? '?' : ''}${tellingSigns(text)}`;
}
