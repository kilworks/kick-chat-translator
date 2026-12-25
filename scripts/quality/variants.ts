import { isSameLanguageAsTarget, normalizeElongation } from '~/content/filters';

/** The first question the extension asks about a line, before the service client writes the request. */
export interface Question {
  /** With the marks of its names and links (`⟦1⟧`): a variant leaves those alone. */
  text: string;
  /** Left out, the service guesses the language. */
  sourceLang?: string;
}

export interface Around {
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
 * Adding one here changes nothing in the extension.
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
      q.sourceLang || !channelLang || isSameLanguageAsTarget(channelLang, target) ? q : { ...q, sourceLang: channelLang },
  },
  'no-source-language': {
    about: 'no source language is ever announced on the first question: what announcing one is worth',
    ask: ({ text }) => ({ text }),
  },
};
