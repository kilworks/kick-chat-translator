import { isSameLanguageAsTarget, normalizeElongation } from '~/content/filters';
import { ABBREVIATIONS, spellOut, spellOutByChannel, spellOutByOwnWord, type AbbreviationLang } from './abbreviations';
import { lowerRuns, sayPhonetic } from './rewrites';
import { unstretch } from './stretched';
import { maskLinks } from '~/shared/links';
import { readsAsRomaji } from '~/shared/romaji';

/** The first question the extension asks about a line, before the service client writes the request. */
export interface Question {
  /** With the marks of its names and links (`⟦1⟧`): a variant leaves those alone. */
  text: string;
  /** Left out, the service guesses the language. */
  sourceLang?: string;
}

/**
 * Japanese in Latin letters, which the service client puts in kana unless another language is announced
 * (translator/google.ts). A variant about the language leaves it alone, or it would change two things at once.
 */
const goesOutInKana = (text: string): boolean => readsAsRomaji(maskLinks(text).text);

export interface Around {
  /** The line as typed in the chat. */
  typed: string;
  target: string;
  /** What the channel declares, when the extension would know it. */
  channelLang?: string;
}

export interface Variant {
  /** One line, for `cli.ts variants`. */
  about: string;
  /** Absent: the extension as it is. The second questions (a line handed back, asked again) stay the extension's. */
  ask?: (question: Question, around: Around) => Question;
}

/**
 * What B can be, by name. A variant is one change, small enough that the result says what caused it.
 * Adding one here changes nothing in the extension. A name is also a folder: small letters, digits, hyphens.
 *
 * `ask` gets the line as the extension is about to send it: links and names already out, abbreviations, slang
 * and capitals already done. A question given back unchanged costs nothing, so say no early. `askedBy`
 * (prepare.ts) shows what one line becomes, for a test of the sentences that must not change.
 */
export const VARIANTS: Record<string, Variant> = {
  same: { about: 'nothing changed: every line must come out the same, or the bench is broken' },
  'flatten-stretched': {
    about: 'stretched letters flattened before the first question ("soooo" as "so"), not only once a line is handed back',
    ask: (q) => ({ ...q, text: normalizeElongation(q.text) }),
  },
  'channel-language': {
    about: "a line whose language nobody could name is announced in the channel's own",
    ask: (q, { target, channelLang }) =>
      q.sourceLang || !channelLang || goesOutInKana(q.text) || isSameLanguageAsTarget(channelLang, target) ? q : { ...q, sourceLang: channelLang },
  },
  'no-source-language': {
    about: 'no source language is ever announced on the first question: what announcing one is worth',
    ask: (q) => (goesOutInKana(q.text) ? q : { text: q.text }),
  },
  // The hypotheses 1 to 4 of docs/translation-research.md. What each may touch: docs/translation-variants.md.
  'phonetic-english': { about: 'English typed as it sounds, spelled out ("finna" as "going to")', ask: sayPhonetic },
  ...Object.fromEntries(
    (Object.keys(ABBREVIATIONS) as AbbreviationLang[]).map((lang): [string, Variant] => [
      `abbreviations-${lang}`,
      { about: `abbreviations spelled out in lines sure to be "${lang}": ${Object.keys(ABBREVIATIONS[lang]).join(', ')}`, ask: spellOut(lang) },
    ]),
  ),
  'abbreviations-own-word': { about: 'the same in a line of no sure language, when it holds a word only one language has ("bcp", "nwm")', ask: spellOutByOwnWord },
  'abbreviations-channel-word': { about: 'the same in a line of no sure language, for "tmb" and other shared words, in the language the channel declares', ask: spellOutByChannel },
  'mixed-capitals': { about: 'three words or more in capitals inside another line, in small letters ("bro LOOK AT THIS GUY")', ask: lowerRuns },
  'stretched-words': { about: 'a closed list of held words at their right length ("goood" as "good"), in en, es, pt, fr, de and tr', ask: unstretch },
};
