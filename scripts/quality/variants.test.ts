import { describe, expect, it } from 'vitest';
import './page';
import { ABBREVIATIONS, type AbbreviationLang } from './abbreviations';
import { ORDINARY } from './ordinary';
import { askedBy } from './prepare';
import { skeleton, STRETCHED } from './stretched';
import { VARIANTS } from './variants';

// Every line here is made up.
const HYPOTHESES = Object.keys(VARIANTS).filter((name) => /^(?:phonetic|abbreviations|mixed|stretched)-/.test(name));
const targetFor = (name: string): string => (/-es$/.test(name) ? 'fr' : 'es');

/** What a variant makes of a line, through the whole preparation. */
async function becomes(name: string, typed: string, target = targetFor(name)): Promise<string> {
  const { b } = await askedBy(VARIANTS[name]!, typed, { target });
  if (b.to !== 'service') throw new Error(`"${typed}" was not sent`);
  return b.text;
}
/** The variant alone, on a line whose language is known. */
const rewritten = (name: string, text: string, sourceLang: string): string => VARIANTS[name]!.ask!({ text, sourceLang }, { typed: text, target: targetFor(name) }).text;

describe('ordinary sentences', () => {
  it('has thirty of them for each hypothesis', () => {
    expect(Object.keys(ORDINARY).sort()).toEqual([...HYPOTHESES].sort());
    for (const lines of Object.values(ORDINARY)) expect(new Set(lines).size).toBe(30);
  });

  describe.each(HYPOTHESES)('%s', (name) => {
    it.each(ORDINARY[name]!)('leaves "%s"', async (line) => {
      // A reader of a language the line is not in, or it would not be sent at all.
      const outcomes = await askedBy(VARIANTS[name]!, line, { target: 'ja' });
      expect(outcomes.b).toEqual(outcomes.a);
      // Or it proves nothing: the variant has to have been asked, on a line it could have changed.
      expect(outcomes.a).toMatchObject({ to: 'service' });
      const lang = /^abbreviations-(\w+)$/.exec(name)?.[1] ?? (name === 'phonetic-english' ? 'en' : undefined);
      if (lang) expect(outcomes.a).toMatchObject({ sourceLang: lang });
      if (name === 'stretched-words') expect(Object.keys(STRETCHED)).toContain((outcomes.a as { sourceLang: string }).sourceLang);
    });
  });
});

describe('phonetic-english', () => {
  it.each([
    ['bro is finna lose this round again', 'bro is going to lose this round again'],
    ['I finna go to bed after this game', "I'm going to go to bed after this game"],
    ['he is tryna win with one hand', 'he is trying to win with one hand'],
    ['i boutta throw my keyboard out of the window', "I'm about to throw my keyboard out of the window"],
    ['imma be honest with you this is bad', "I'm going to be honest with you this is bad"],
    ['he will prolly win the next round', 'he will probably win the next round'],
    ['wat are you doing with that sword', 'what are you doing with that sword'],
    ['why am i boutta cry right now', 'why am i about to cry right now'],
    ['imma boutta throw my keyboard out of the window', "I'm about to throw my keyboard out of the window"],
    ['Imma be honest with you this is bad', "I'm going to be honest with you this is bad"],
    ['Imma teaches the new players every week', 'Imma teaches the new players every week'],
  ])('%s', async (typed, sent) => {
    expect(await becomes('phonetic-english', typed)).toBe(sent);
  });

  it('is for a reader of another language, and for English lines only', () => {
    const ask = (text: string, target: string): string => VARIANTS['phonetic-english']!.ask!({ text }, { typed: text, target }).text;
    expect(ask('he is tryna win with one hand', 'en')).toBe('he is tryna win with one hand');
    expect(ask('wat ben je aan het doen met dat zwaard', 'fr')).toBe('wat ben je aan het doen met dat zwaard');
    expect(ask('jag vill finna en bra kopp kaffe i staden', 'fr')).toBe('jag vill finna en bra kopp kaffe i staden');
  });
});

describe('abbreviations', () => {
  const entries = Object.entries(ABBREVIATIONS).flatMap(([lang, words]) => Object.entries<readonly [string, string, string]>(words).map(([word, entry]) => [lang as AbbreviationLang, word, entry] as const));

  it('gives two different pages for each word', () => {
    for (const [, word, [full, ...pages]] of entries) {
      expect(full, word).not.toBe(word);
      expect(new Set(pages.map((page) => new URL(page).href)).size, word).toBe(2);
    }
  });

  it('says each word in full, with or without a first capital, and only in its language', () => {
    for (const [lang, word, [full]] of entries) {
      // Two halves of a statement, which "xq" needs.
      const said = (w: string): string => `aaa aaa ${w} bbb`;
      for (const typed of [word, word[0]!.toLocaleUpperCase(lang) + word.slice(1)]) expect(rewritten(`abbreviations-${lang}`, said(typed), lang), typed).toBe(said(full));
      expect(rewritten(`abbreviations-${lang}`, said(word), lang === 'es' ? 'pt' : 'es')).toBe(said(word));
    }
  });

  it.each([
    ['es', 'no puedo jugar hoy xq tengo que trabajar', 'no puedo jugar hoy porque tengo que trabajar'],
    ['es', 'a mi hermano tmb le gusta mucho este juego', 'a mi hermano también le gusta mucho este juego'],
    ['pt', 'eu tbm quero jogar hj com vocês', 'eu também quero jogar hoje com vocês'],
    ['pt', 'a vdd é que ninguém sabe qm ganhou ontem', 'a verdade é que ninguém sabe quem ganhou ontem'],
    ['fr', 'dcp on recommence la mission depuis le début', 'du coup on recommence la mission depuis le début'],
    ['fr', 'il est bcp trop fort pour nous ce soir', 'il est beaucoup trop fort pour nous ce soir'],
    ['pl', 'nwm kto wygrał wczorajszy mecz', 'nie wiem kto wygrał wczorajszy mecz'],
    ['tr', 'bişi sormak istiyorum ama kimse cevap vermiyor', 'bir şey sormak istiyorum ama kimse cevap vermiyor'],
    ['nl', 'ik ga sws morgen weer kijken naar de uitzending', 'ik ga sowieso morgen weer kijken naar de uitzending'],
    ['de', 'ich wollte eig gestern früher schlafen gehen', 'ich wollte eigentlich gestern früher schlafen gehen'],
    ['hu', 'sztem a második ellenfél nehezebb, mint az első', 'szerintem a második ellenfél nehezebb, mint az első'],
  ])('%s: %s', async (lang, typed, sent) => {
    expect(await becomes(`abbreviations-${lang}`, typed, 'ja')).toBe(sent);
  });

  it.each([
    ['fr', 'mon forfait MTN ne marche pas ce soir'],
    ['es', 'el TMB de barcelona llega tarde otra vez'],
    ['nl', 'deze VGM is echt heel mooi vandaag'],
  ])('leaves a name in capitals (%s: %s)', (lang, line) => {
    expect(rewritten(`abbreviations-${lang}`, line, lang)).toBe(line);
  });

  it.each([
    ['no lo sé xq no vi el partido', 'no lo sé porque no vi el partido'],
    ['hola xq no respondes', 'hola xq no respondes'],
    ['hola loco xq no haces directo', 'hola loco xq no haces directo'],
    ['xq no juegas con nosotros?', 'por qué no juegas con nosotros?'],
    ['¿xq no juegas con nosotros?', '¿por qué no juegas con nosotros?'],
    ['pero bro, xq no juegas?', 'pero bro, por qué no juegas?'],
    ['no juegas, xq?', 'no juegas, por qué?'],
    ['no se xq lo hace', 'no se por qué lo hace'],
    ['me voy xq es tarde. juegas mañana?', 'me voy porque es tarde. juegas mañana?'],
    // Nothing says which of the two it is.
    ['xq no juegas con nosotros', 'xq no juegas con nosotros'],
    ['no vienes xq estas malo?', 'no vienes xq estas malo?'],
    ['me voy xq', 'me voy xq'],
  ])('reads "xq" from its sentence: %s', (typed, sent) => {
    expect(rewritten('abbreviations-es', typed, 'es')).toBe(sent);
  });

  it('gives "tqt" the rules of "tkt"', () => {
    const say = (text: string): string => rewritten('abbreviations-fr', text, 'fr');
    expect(say('tqt pas, on va gagner')).toBe("ne t'inquiète pas, on va gagner");
    expect(say('tqt pas grave')).toBe("ne t'inquiète pas, pas grave");
    // Never half done: what "tkt" leaves, "tqt" leaves too.
    expect(say('on va gagner, te tqt pas')).toBe('on va gagner, te tqt pas');
  });

  it('takes the dot of a German abbreviation, never the end of a sentence', () => {
    const say = (text: string): string => rewritten('abbreviations-de', text, 'de');
    expect(say('morgen bzw. Freitag, evtl. auch später')).toBe('morgen beziehungsweise Freitag, eventuell auch später');
    expect(say('Tränke, Waffen usw. Dann geht es los')).toBe('Tränke, Waffen und so weiter. Dann geht es los');
    expect(say('Tränke, Waffen usw. und dann los')).toBe('Tränke, Waffen und so weiter und dann los');
    expect(say('ich komme evtl. 5 Minuten später')).toBe('ich komme eventuell 5 Minuten später');
    expect(say('so war es eigentlich. Dann kam er, bzw sie')).toBe('so war es eigentlich. Dann kam er, beziehungsweise sie');
  });

  it('leaves a line the service client would refuse', () => {
    const wall = 'tmb '.repeat(200).trim();
    expect(rewritten('abbreviations-es', wall, 'es')).toBe(wall);
  });
});

describe('mixed-capitals', () => {
  it.each([
    ['bro LOOK AT THIS GUY he is lost', 'bro look at this guy he is lost'],
    ["he said I DON'T CARE ABOUT YOU and left", "he said i don't care about you and left"],
    ['esta partida ES LA MEJOR DE TODAS amigo', 'esta partida es la mejor de todas amigo'],
    ['look at x.com/ABC it is THE BEST CLIP EVER', 'look at ⟦2⟧ it is the best clip ever'],
  ])('%s', async (typed, sent) => {
    expect(await becomes('mixed-capitals', typed, 'fr')).toBe(sent);
  });

  it('lowers a Turkish line as Turkish', () => {
    expect(rewritten('mixed-capitals', 'abi BU ADAM ÇILGIN YA', 'tr')).toBe('abi bu adam çılgın ya');
  });

  it('leaves two words, short acronyms in a row, and marks', () => {
    for (const line of ['she said GOOD LUCK and left', 'on GTA RP NYC tonight', 'he met ⟦1⟧ GOOD ⟦2⟧ LUCK today', 'with 32 GB RAM DDR5 HDMI']) {
      expect(rewritten('mixed-capitals', line, 'en')).toBe(line);
    }
  });
});

describe('stretched-words', () => {
  it('has no two words of a list that read the same once held', () => {
    for (const [lang, words] of Object.entries(STRETCHED)) {
      expect(words.map(skeleton).filter((s, i, all) => all.indexOf(s) !== i), lang).toEqual([]);
      expect(words.filter((word) => word !== word.toLocaleLowerCase(lang)), lang).toEqual([]);
    }
  });

  it('gives each word its right length, wherever it was held', () => {
    for (const [lang, words] of Object.entries(STRETCHED)) {
      for (const word of words) {
        for (const at of Array.from(word).keys()) {
          const held = word.slice(0, at) + word[at]!.repeat(4) + word.slice(at + 1);
          expect(rewritten('stretched-words', `aa ${held}, bb`, lang), held).toBe(`aa ${word}, bb`);
        }
      }
    }
  });

  it.each([
    ['this new song is sooo goood and I love it', 'this new song is so good and I love it'],
    ['Noooo he lost the last round again', 'No he lost the last round again'],
    ['la partida estuvo muuuy bueeena esta noche', 'la partida estuvo muy buena esta noche'],
    ['ce match était trooop bieeen ce soir', 'ce match était trop bien ce soir'],
  ])('%s', async (typed, sent) => {
    expect(await becomes('stretched-words', typed, 'ja')).toBe(sent);
  });

  it.each([
    ['es', 'nooo se me ha cortado el wifi', 'nooo se me ha cortado el wifi'],
    ['es', 'nooo ⟦2⟧ se ha ido del equipo', 'nooo ⟦2⟧ se ha ido del equipo'],
    ['es', 'nooo 😭 se me ha cortado el wifi', 'nooo 😭 se me ha cortado el wifi'],
    ['es', 'siiii vamos a ganar', 'siiii vamos a ganar'],
    ['pt', 'nãooo caiu a minha internet', 'nãooo caiu a minha internet'],
    ['es', 'nooo, se me ha cortado el wifi', 'no, se me ha cortado el wifi'],
    ['fr', 'nooon il a encore perdu', 'non il a encore perdu'],
  ])('never turns a sentence into its opposite (%s: %s)', (lang, typed, sent) => {
    expect(rewritten('stretched-words', typed, lang)).toBe(sent);
  });

  it('leaves a word that is not in the list, or that is shorter than the one in it', () => {
    for (const line of ['do not looose the round', 'he is a goddd at this', 'goood bless you all', 'he is going tooo the store', 'aaaah that hurts', 'say hi to @soooo and #goood']) {
      expect(rewritten('stretched-words', line, 'en')).toBe(line);
    }
    expect(rewritten('stretched-words', 'sooo gut', 'nl')).toBe('sooo gut');
  });
});
