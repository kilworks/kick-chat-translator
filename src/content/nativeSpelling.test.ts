import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));

import { LANG_CORPUS } from './langCorpus';
import { LANG_CHAT } from './langChatCorpus';
import { LANG_CHAT2 } from './langChatCorpus2';
import { LANG_CHAT3 } from './langChatCorpus3';
import { LANG_CHAT_DIX } from './langChatDixCorpus';
import { LANG_CHAT_PAIRE } from './langChatPaireCorpus';
import { LANG_CHAT_PAIRE_REGLAGE } from './langChatPaireReglageCorpus';
import { LANG_CHAT_NL } from './langChatNonLatin';
import { forgetTables, nativeSpelling, readTable, spelledIn } from './nativeSpelling';
import { bare, LETTERS } from './spellingLetters';
import { SPELLING_WAKE } from './spellingWake';

const file = (lang: string): string => readFileSync(resolve(import.meta.dirname, `../../public/spelling/${lang}.txt`), 'utf8');
const CODES = ['el', 'bg', 'hu', 'cs'];
const TABLES = new Map(CODES.map((lang) => [lang, readTable(lang, file(lang))!]));
const written = (lang: string, line: string): string | undefined => spelledIn(line, lang, TABLES.get(lang)!)?.write(line);
/** What any table makes of a line. */
const touched = (line: string): string[] => CODES.filter((lang) => (written(lang, line) ?? line) !== line);

describe('a line typed without its letters', () => {
  // Every line here was written for the test.
  it.each([
    ['el', 'den katalava tipota apo afto', 'δεν κατάλαβα τίποτα από αυτό'],
    ['el', 'Ti kaneis re file, eisai kala?', 'Τι κάνεις ρε φίλε, είσαι καλά?'],
    ['el', '8a paiksoume avrio to vradi', 'θα παίξουμε αύριο το βράδυ'],
    ['bg', 'ne znam kakvo da pravq sega', 'не знам какво да правя сега'],
    ['bg', 'zashto nqma zvuk, neshto stana li', 'защо няма звук, нещо стана ли'],
    ['bg', 'NE MOGA DA GO NAPRAVQ', 'НЕ МОГА ДА ГО НАПРАВЯ'],
    ['hu', 'nem ertem a szabalyokat', 'nem értem a szabályokat'],
    ['hu', 'jo ejszakat mindenkinek, holnap jovok', 'jó éjszakát mindenkinek, holnap jövök'],
    ['cs', 'nevim proc to nefunguje, muzes to zkusit znovu', 'nevím proč to nefunguje, můžeš to zkusit znovu'],
  ])('%s: %s', (lang, typed, plain) => {
    expect(written(lang, typed)).toBe(plain);
    expect(touched(typed)).toEqual([lang]);
  });

  it('is left as typed with a single proof', () => {
    for (const line of ['einai good game', 'kakvo is this', 'lol nem', 'jsem a fan', 'tenyleg', 'kalimera']) expect(touched(line), line).toEqual([]);
  });

  it('is left as typed when it has its alphabet or its accents already', () => {
    for (const line of ['δεν ξέρω, den katalava tipota', 'не знам kakvo da pravq sega', 'nem értem a szabalyokat', 'nevím proc to nefunguje']) expect(touched(line), line).toEqual([]);
  });

  it('keeps names, links, commands, files and placeholders as typed', () => {
    expect(written('el', 'den katalava tipota @tipota_99 !kala #einai https://example.com/einai tipota.txt ⟦2⟧ monkaS')).toBe(
      'δεν κατάλαβα τίποτα @tipota_99 !kala #einai https://example.com/einai tipota.txt ⟦2⟧ monkaS',
    );
    expect(written('hu', 'nem ertem @szabaly_1 miert megy all in')).toBe('nem értem @szabaly_1 miért megy all in');
  });

  it('is written out beside an emoji', () => {
    expect(written('cs', 'nevim proc to nefunguje \u2764\uFE0F')).toBe('nevím proč to nefunguje \u2764\uFE0F');
  });

  // Each was a word of the language: a letter, a ball, a "before", a "mid" spelled in Greek.
  it('leaves the words of games as typed', () => {
    expect(written('hu', 'nem ertem melyik level ez, nincs ult')).toBe('nem értem melyik level ez, nincs ult');
    expect(written('cs', 'nevim proc ti nejde mic')).toBe('nevím proč ti nejde mic');
    expect(written('el', 'einai pro file, den to pistevo, pame mid')).toBe('είναι pro φίλε, δεν το πιστεύω, πάμε mid');
    expect(written('bg', 'ne znam zashto pravish rush, nqma chest')).toBe('не знам защо правиш rush, няма chest');
  });

  it('leaves the words chat types bare on purpose', () => {
    expect(written('hu', 'nem ertem, meg mindig itt vagy')).toBe('nem értem, meg mindig itt vagy');
  });

  it('names a Hungarian line that has its accents, and changes nothing in it', () => {
    const line = 'nem értem ennek a kártyajátéknak a szabályait';
    expect(spelledIn(line, 'hu', TABLES.get('hu')!)?.language).toBe('hu');
    expect(written('hu', line)).toBe(line);
  });
});

describe('ordinary lines of the other languages', () => {
  // 42 languages, Tatoeba sentences and chat lines, each once. Not the corpora 4 to 12, which only their own tests may read.
  const lines = [
    ...new Map(
      [LANG_CORPUS, LANG_CHAT, LANG_CHAT2, LANG_CHAT3, LANG_CHAT_DIX, LANG_CHAT_PAIRE, LANG_CHAT_PAIRE_REGLAGE, LANG_CHAT_NL].flatMap(
        (corpus: Readonly<Record<string, readonly string[]>>) =>
          Object.entries(corpus).flatMap(([lang, said]) => said.map((line) => [`${lang} ${line}`, [lang, line] as const] as const)),
      ),
    ).values(),
  ];

  it('none is taken for one of the four, with its accents or without', () => {
    const taken: string[] = [];
    let read = 0;
    for (const [lang, line] of lines) {
      for (const typed of new Set([line, bare(line)])) {
        read += 1;
        for (const code of CODES) if (code !== lang && spelledIn(typed, code, TABLES.get(code)!)) taken.push(`${code} ${lang} ${typed}`);
      }
    }
    expect(taken).toEqual([]);
    expect([lines.length, read]).toEqual([6280, 9468]);
  });

  // Neighbours, and languages typed in Latin letters too, written to be close.
  it.each([
    'ne znam sto da radim sada, kako si ti brate', 'nemam pojma sta je ovo bilo', 'ne vem kaj je to, kako si danes', 'neviem preco to nejde, uz som skusal vsetko',
    'nie wiem dlaczego to nie dziala, juz probowalem', 'ya ne znayu chto eto takoe, kak dela', 'privet vsem, chto segodnya budet', 'ne znayu pochemu tak, ladno',
    'ya ne ponimayu shcho ce take', 'nu stiu ce sa fac, nu merge', 'nuk e di pse nuk punon', 'tu mi fai ridere, ma che ne so', 'il est mou ton pote, tu es ou',
    'to je ta prava stvar', 'men det er jo ikke min tur', 'das ist mir egal, hat er gesagt', 'ben de seni ozledim, nasilsin', 'olen itse asiassa samaa mielta',
    'ma ei tea miks see ei toota', 'es nezinu kapec tas nestrada', 'nezinau kodel tai neveikia', 'kenapa kamu tidak mau ikut main', 'hindi ko alam kung bakit ganon',
    'khong biet tai sao luon', 'no se que pasa hoy con el chat', 'nao sei o que ta acontecendo', 'is he going to pou that in the tis pot', 'ha ez volt a plan then ok',
  ])('leaves "%s" as typed', (line) => {
    expect(touched(line)).toEqual([]);
  });

  it('and enough lines of the four are, once typed bare', () => {
    const latin = (line: string, lang: string): string => {
      const letters = LETTERS[lang];
      if (!letters) return bare(line);
      return bare(line.toLowerCase()).replace(/\p{L}/gu, (c) => letters[c]?.split(' ')[0] ?? c);
    };
    const found = Object.fromEntries(
      CODES.map((lang) => {
        const own = lines.filter(([l]) => l === lang).map(([, line]) => latin(line, lang));
        return [lang, [own.filter((line) => (written(lang, line) ?? line) !== line).length, own.length]];
      }),
    );
    expect(found).toEqual({ el: [61, 130], bg: [68, 130], hu: [83, 155], cs: [50, 155] });
  });
});

describe('the tables', () => {
  beforeEach(() => {
    forgetTables();
    sendMock.mockReset();
    sendMock.mockImplementation(({ lang }: { lang: string }) => Promise.resolve({ type: 'spelling.table', payload: file(lang) }));
  });

  it('are not asked for by a chat that needs none', async () => {
    for (const line of LANG_CHAT.en!.concat(LANG_CHAT.es!, LANG_CHAT.de!)) await nativeSpelling(line, 'fr');
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('are asked for once, by the first line with a marker, which already gets it', async () => {
    const [first, second] = await Promise.all([nativeSpelling('den katalava tipota', 'fr'), nativeSpelling('den einai kala', 'fr')]);
    expect(first?.write('den katalava tipota')).toBe('δεν κατάλαβα τίποτα');
    expect(second?.language).toBe('el');
    expect(sendMock.mock.calls).toEqual([[{ type: 'spelling.table', lang: 'el' }]]);
  });

  it('come with a channel of the language', async () => {
    await nativeSpelling('gg wp everyone', 'fr', 'cs');
    expect(sendMock.mock.calls).toEqual([[{ type: 'spelling.table', lang: 'cs' }]]);
  });

  it('are not for a reader of the language', async () => {
    expect(await nativeSpelling('den katalava tipota', 'el')).toBeUndefined();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it('leave the line as typed when they do not come, and are asked for three times at most', async () => {
    sendMock.mockRejectedValue(new Error('no worker'));
    for (let i = 0; i < 5; i++) expect(await nativeSpelling('den katalava tipota', 'fr')).toBeUndefined();
    expect(sendMock).toHaveBeenCalledTimes(3);
  });

  it('serve the next lines when the worker was only starting', async () => {
    sendMock.mockRejectedValueOnce(new Error('no worker'));
    expect(await nativeSpelling('den katalava tipota', 'fr')).toBeUndefined();
    expect((await nativeSpelling('den katalava tipota', 'fr'))?.language).toBe('el');
  });

  it('do not hold a line when the worker never answers', async () => {
    vi.useFakeTimers();
    try {
      sendMock.mockReturnValue(new Promise(() => undefined));
      const line = nativeSpelling('den katalava tipota', 'fr');
      await vi.advanceTimersByTimeAsync(1500);
      expect(await line).toBeUndefined();
    } finally {
      vi.useRealTimers();
    }
  });

  it('are not read from an empty file', () => {
    expect(readTable('el', '')).toBeUndefined();
  });

  it('name their source and their licence, and the short lists come from them', () => {
    for (const lang of CODES) {
      expect(file(lang).split('\n')[0]).toContain('CC BY-SA 4.0');
      expect(file(lang).split('\n')[2]!.startsWith(`${SPELLING_WAKE[lang]} `)).toBe(true);
    }
    expect(readFileSync(resolve(import.meta.dirname, '../../public/spelling/LICENSE.txt'), 'utf8')).toContain('creativecommons.org/licenses/by-sa/4.0');
  });
});
