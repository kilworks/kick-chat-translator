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
 * so next to them, they stay. Left out: `dat` (its lines read as Dutch), `dis` (to disrespect) and `ion` (a particle).
 */
const NOT_ASKED = String.raw`(?<!(?<!\p{L})(?:am|was)\s+)`;
const PHONETIC: readonly (readonly [RegExp, string])[] = ([
  // "I finna go" drops the verb too.
  [String.raw`${NOT_ASKED}(?:I|imma)\s+finna`, "I'm going to"],
  [String.raw`${NOT_ASKED}(?:I|imma)\s+boutta`, "I'm about to"],
  [String.raw`${NOT_ASKED}(?:I|imma)\s+tryna`, "I'm trying to"],
  ['finna', 'going to'],
  ['boutta', 'about to'],
  ['tryna', 'trying to'],
  [String.raw`imma(?!\s+(?:is|was|has|had|and|or|said|says|in|on|at)(?!\p{L}))`, "I'm going to"],
  ['prolly', 'probably'],
  [String.raw`(?<!(?<!\p{L})(?:a|the|this|that|some|doro|angkor|beef|chicken|lentil|spicy|buddhist|thai|old|ethiopian)\s+)wat(?!\s+(?:pho|arun|phra|po|saket|is|was|temple|stew|and|or|with)(?!\p{L}))`, 'what'],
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

const CAPITALS = String.raw`(?<![\p{L}\p{N}\p{M}@#_/.-])\p{Lu}[\p{Lu}\p{M}]*(?:['’]\p{Lu}+)*(?![\p{L}\p{N}\p{M}_/-]|\.\p{L})`;
/** Three words or more, with at most a comma, a "!" or a "?" between two: a name, a link or a number ends the run. */
const SHOUTED_RUN = new RegExp(String.raw`${CAPITALS}(?:[\s,!?]+${CAPITALS}){2,}`, 'gu');

/**
 * The extension lowers a line typed wholly in capitals. This is the shouted part of any other line: "bro LOOK AT THIS GUY".
 * One word at least must be longer than an acronym usually is, so "GTA RP NYC" stays.
 */
export function lowerRuns(q: Question): Question {
  const text = q.text.replace(SHOUTED_RUN, (run) => {
    if (!/\p{Lu}{4}/u.test(run)) return run;
    return q.sourceLang === 'tr' || q.sourceLang === 'az' ? run.toLocaleLowerCase(q.sourceLang) : foldCase(run);
  });
  return text === q.text ? q : { ...q, text };
}
