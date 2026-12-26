/** Why an abbreviation is spelled out or not, counted over a chat. Nothing is asked of a service, and no line is shown. */
import { ABBREVIATIONS, spellOut, wordsIn, type AbbreviationLang } from './abbreviations';
import { outside } from './files';
import { linesOf, type Met, type PrepareOptions } from './prepare';
import { VARIANTS } from './variants';
import { lowerShouted } from '~/shared/normalize';

export interface WordCount {
  lang: AbbreviationLang;
  word: string;
  /** Lines that hold it. The five below add up to this. */
  lines: number;
  /** Left by the extension, or answered by its own table. */
  notSent: number;
  /** Sent in the language of the word, which the extension (chatSlang.ts) or else `abbreviations-<lang>` spells out, or leaves for want of a sure reading. */
  spelledOut: number;
  leftAsTyped: number;
  /** Sent without a language: nobody could name it. */
  unnamed: number;
  /** Sent as another language. */
  otherLanguage: number;
}

const LANGS = Object.keys(ABBREVIATIONS) as AbbreviationLang[];

const fullForm = (lang: AbbreviationLang, word: string): string => (ABBREVIATIONS[lang] as Record<string, readonly string[]>)[word]![0]!;

export async function countWords(options: Pick<PrepareOptions, 'input' | 'target' | 'set' | 'langIs'>): Promise<{ lines: number; words: WordCount[] }> {
  const counts = new Map(
    LANGS.flatMap((lang) =>
      Object.keys(ABBREVIATIONS[lang]).map((word): [string, WordCount] => [`${lang} ${word}`, { lang, word, lines: 0, notSent: 0, spelledOut: 0, leftAsTyped: 0, unnamed: 0, otherLanguage: 0 }]),
    ),
  );
  const met: Met = { lines: 0, channels: 0, otherSet: 0 };
  for await (const { line, channel } of linesOf({ ...options, input: outside(options.input) }, met)) {
    // Every line, with a word or not: the ones before teach the extension the language of the channel.
    const { sent, question } = await channel.read(line.text, VARIANTS.same!);
    // As the variant gets it, or would have: a line shouted whole is in small letters by then.
    for (const lang of LANGS) {
      const typed = wordsIn(lang, lowerShouted(line.text));
      const asked = question ? wordsIn(lang, question.text) : typed;
      // Said in full by the extension itself: gone from the question, where its full form stands.
      const said = question ? typed.filter((word) => !asked.includes(word) && question.text.toLowerCase().includes(fullForm(lang, word))) : [];
      for (const word of [...asked, ...said]) {
        const count = counts.get(`${lang} ${word}`)!;
        count.lines++;
        if (sent.to !== 'service' || !question) count.notSent++;
        else if (!question.sourceLang) count.unnamed++;
        else if (question.sourceLang.toLowerCase().split('-')[0] !== lang) count.otherLanguage++;
        else if (wordsIn(lang, spellOut(lang)(question).text).includes(word)) count.leftAsTyped++;
        else count.spelledOut++;
      }
    }
  }
  return { lines: met.lines, words: [...counts.values()] };
}

export function printedWords(lines: number, words: readonly WordCount[]): string {
  const row = (cells: readonly (string | number)[]): string => cells.map((cell, i) => (i === 0 ? String(cell).padEnd(12) : String(cell).padStart(15))).join('');
  return [
    `${lines} lines read`,
    row(['word', 'lines', 'spelled out', 'left as typed', 'no language', 'other language', 'not sent']),
    ...words.filter((w) => w.lines > 0).map((w) => row([`${w.lang} ${w.word}`, w.lines, w.spelledOut, w.leftAsTyped, w.unnamed, w.otherLanguage, w.notSent])),
  ].join('\n');
}
