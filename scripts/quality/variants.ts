import { isSameLanguageAsTarget, normalizeElongation } from '~/content/filters';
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
};
