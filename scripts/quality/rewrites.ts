/** Two rewrites of the line itself: English typed as it sounds, and the shouted part of a line. */
import { hasNonEnglishLetter } from '~/content/filters';
import { detectLanguage } from '~/content/langDetect';
import { MAX_TEXT_LENGTH } from '~/shared/constants';
import { foldCase } from '~/shared/normalize';
import type { Around, Question } from './variants';

/** The line's own words: a name or a link travels as a mark, `⟦1⟧`. */
const words = (text: string): string => text.replace(/⟦\d+⟧/g, ' ').trim();
const free = (word: string): string => String.raw`(?<![\p{L}\p{N}@#_'’./-])${word}(?![\p{L}\p{N}_’'/-]|\.[\p{L}\p{N}])`;

/** What follows "Imma" at the start of a line, where a phone puts the capital itself. Before anything else it may be the name. */
const GOING_TO = 'be|go|need|get|do|take|let|try|have|just|say|tell|start|stop|make|play|see|watch|head|keep|give|buy|leave|finna|boutta|tryna';

/**
 * Each with what must not stand around it. `Imma` is a first name and `wat` a temple or a stew: with a word that says
 * so next to them, they stay, and so does `imma` with no word after it. Left out: `dat` (its lines read as Dutch),
 * `dis` (to disrespect) and `ion` (a particle).
 *
 * "what do I finna do" has its verb already, which "going to" would not follow: it stays as typed. Not so when that verb
 * is "be", or has its own words: "all I can do is tryna", "I don't think he finna".
 */
const HELPER = String.raw`(?<!\p{L})(?:do|does|did|can|cannot|could|should|would|will|wo|must|may|might|shall)(?:n?['’]?t)?\s+`;
const NOT_ASKED = String.raw`(?<!${HELPER}|(?<!\p{L})(?:am|was)\s+)`;
/** "he and I finna": the verb is not the speaker's alone. "I'm tired and I finna sleep" is, and so is "Tom and I", which nothing tells apart. */
const I = String.raw`(?<!(?<!\p{L})(?:he|she|him|her|you|u|they|them|me|(?:my|your|his|her|our|the)\s+\p{L}+)\s+(?:and|or)\s+)I`;
const NEW_CLAUSE = String.raw`(?:be|is|are)\s|(?:think|know|say|see|hope|guess)\s+(?:he|she|it|we|you|they)\s`;
const NO_HELPER = String.raw`(?<!${HELPER}(?:(?!${NEW_CLAUSE})[^\s.,!?]+\s+){0,2})`;
/** After "wat is", what makes it a question. "wat is my favorite dish" may be the stew. */
const ASKS = String.raw`\s+(?:this|that|it|he|she|going\s+on|happening|wrong)(?!\p{L})`;
const PHONETIC: readonly (readonly [RegExp, string])[] = ([
  // "I finna go" drops the verb too.
  [String.raw`${NOT_ASKED}(?:${I}|imma)\s+finna`, "I'm going to"],
  [String.raw`${NOT_ASKED}(?:${I}|imma)\s+boutta`, "I'm about to"],
  [String.raw`${NOT_ASKED}(?:${I}|imma)\s+tryna`, "I'm trying to"],
  [`${NO_HELPER}finna`, 'going to'],
  [`${NO_HELPER}boutta`, 'about to'],
  [`${NO_HELPER}tryna`, 'trying to'],
  [String.raw`${NOT_ASKED}(?<!(?<!\p{L})(?:to|with|for|from|by|about|ask|asked|tell|told|saw|met|meet|miss|love)\s+)imma(?=\s+[\p{L}\p{N}])(?!\s+(?:is|was|has|had|and|or|said|says|in|on|at)(?!\p{L}))`, "I'm going to"],
  ['prolly', 'probably'],
  [String.raw`(?<!(?<!\p{L})(?:a|the|this|that|some|(?<!(?<!\p{L})(?:oh|omg)\s+)my|our|her|his|their|misir|key|sega|shiro|doro|angkor|beef|chicken|lentil|spicy|buddhist|thai|old|ethiopian|visit|went\s+to|(?:a|an|the|this|that)\s+\p{L}+)\s+)wat(?!\s+(?:pho|arun|phra|po|saket|(?:is|was)(?!${ASKS})|temple|stew|and|or|with)(?!\p{L}))`, 'what'],
] as const).map(([word, plain]) => [new RegExp(free(word), 'giu'), plain]);

/** The same lines as the abbreviations of the extension: English, for a reader of another language. */
export function sayPhonetic(q: Question, { target }: Around): Question {
  const line = words(q.text);
  if (target === 'en' || detectLanguage(line) !== 'en' || hasNonEnglishLetter(line)) return q;
  let { text } = q;
  for (const [re, plain] of PHONETIC) {
    text = text.replace(re, (typed, at: number, all: string) => {
      // A name in the middle of a sentence has its capital: "I love Imma", "we saw Wat Pho".
      if (/^[A-Z][a-z]+$/.test(typed) && /[\p{L},]\s*$/u.test(all.slice(0, at))) return typed;
      return typed === 'Imma' && !new RegExp(String.raw`^\s+(?:${GOING_TO})(?!\p{L})`, 'iu').test(all.slice(at + typed.length)) ? typed : plain;
    });
  }
  return text === q.text || text.length > MAX_TEXT_LENGTH ? q : { ...q, text };
}

const CAPITALS = String.raw`(?<![\p{L}\p{N}\p{M}@#_/.-])\p{Lu}[\p{Lu}\p{M}]*(?:['’-]\p{Lu}+)*(?![\p{L}\p{N}\p{M}_/-]|\.\p{L})`;
/** Three words or more, with at most a comma, a "!" or a "?" between two: a name, a link or a number ends the run. */
const SHOUTED_RUN = new RegExp(String.raw`${CAPITALS}(?:[\s,!?]+${CAPITALS}){2,}`, 'gu');

const TURKISH = /[ÇĞİÖŞÜƏ]/u;

/**
 * The extension lowers a line typed wholly in capitals. This is the shouted part of any other line: "bro LOOK AT THIS GUY".
 * One word at least must be longer than an acronym usually is, so "GTA RP NYC" stays. So does one word said over and
 * over: "COPIUM COPIUM COPIUM" is an emote.
 */
export function lowerRuns(q: Question): Question {
  const text = q.text.replace(SHOUTED_RUN, (run) => {
    if (!/\p{Lu}{4}/u.test(run)) return run;
    const said = run.split(/[\s,!?]+/u);
    if (new Set(said).size === 1) return run;
    if (q.sourceLang !== 'tr' && q.sourceLang !== 'az') return foldCase(run);
    // An "I" is "ı" there, but "i" in "NVIDIA" and in "BIR", typed without its dot. Only another Turkish letter of the word tells.
    return said.some((word) => word.includes('I') && !TURKISH.test(word)) ? run : run.toLocaleLowerCase(q.sourceLang);
  });
  return text === q.text ? q : { ...q, text };
}
