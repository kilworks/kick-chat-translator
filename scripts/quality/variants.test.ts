import { describe, expect, it } from 'vitest';
import './page';
import { ABBREVIATIONS, OWN, SHARED, type AbbreviationLang } from './abbreviations';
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
      if (name === 'abbreviations-channel-word') {
        for (const channelLang of Object.keys(SHARED)) {
          const { a, b } = await askedBy(VARIANTS[name]!, line, { target: 'ja', channelLang });
          expect(b, channelLang).toEqual(a);
        }
      }
      // Or it proves nothing: the variant has to have been asked, on a line it could have changed.
      expect(outcomes.a).toMatchObject({ to: 'service' });
      const lang = /^abbreviations-(\w+)$/.exec(name)?.[1] ?? (/^abbreviations-.*-word$/.test(name) ? 'auto' : undefined) ?? (name === 'phonetic-english' ? 'en' : undefined);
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
    ['wat is this game about guys', 'what is this game about guys'],
    ['bro wat was that play guys', 'bro what was that play guys'],
    ['oh my wat are you doing with that sword', 'oh my what are you doing with that sword'],
    ['why am i boutta cry right now', 'why am i about to cry right now'],
    ['imma boutta throw my keyboard out of the window', "I'm about to throw my keyboard out of the window"],
    ['Imma be honest with you this is bad', "I'm going to be honest with you this is bad"],
    ['Imma teaches the new players every week', 'Imma teaches the new players every week'],
    ['he and I finna win this one tonight', 'he and I going to win this one tonight'],
    ["I'm so tired and I finna go to bed", "I'm so tired and I'm going to go to bed"],
    ['my brother and I boutta win this round', 'my brother and I about to win this round'],
    ['do you think I finna win this round', "do you think I'm going to win this round"],
    // The helper belongs to the words before, or to "be".
    ["I don't think he finna win this game", "I don't think he going to win this game"],
    ['all I can do is tryna survive this round', 'all I can do is trying to survive this round'],
    ['he might be tryna win this round', 'he might be trying to win this round'],
  ])('%s', async (typed, sent) => {
    expect(await becomes('phonetic-english', typed)).toBe(sent);
  });

  it.each([
    'what do I finna do in this round',
    'what does he finna do in this round',
    'why do these guys tryna push alone',
    "they don't boutta win this round",
    "you can't tryna win alone",
    'what do imma say to my team',
    "he won't tryna fight that guy",
    "he won't finna lose this game",
    'you might tryna push this guy',
    'you cannot tryna win alone',
    // The word itself is what is talked about.
    'why do you say finna all the time',
    "I don't know what finna means in this chat",
  ])('leaves a question or a denial already built on another verb: %s', async (line) => {
    expect(await becomes('phonetic-english', line)).toBe(line);
  });

  it.each([
    'love you so much imma',
    'can you ask imma to play with us',
    'I played with imma last night and won',
    'there is a beautiful wat near the river',
    'we all love imma, she is so kind',
    'say hello to imma when you see her',
    'we went to wat rong khun last year',
    'you should visit wat rong khun next year',
    'misir wat was that good last night',
    'her wat was that good last night',
    'misir wat is my favorite dish of all',
    'my wat was that good yesterday evening',
  ])('leaves a name in small letters: %s', async (line) => {
    expect(await becomes('phonetic-english', line)).toBe(line);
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
      const said = (w: string): string => `me voy ${w} bbb`;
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
    ['es', 'quedamos en la esq a las ocho amigo'],
    ['es', 'vivo en rivadavia esq callao'],
    ['fr', 'une Mtn Dew et au lit les gars'],
    ['fr', 'je fais du mtn bike demain'],
    // Many of them, and the full form is of one.
    ['fr', 'les msg de mon frère sont trop bien ce soir'],
    ['fr', 'il y a plein de msg dans ce chat'],
    ['pt', 'recebi muitas msg do meu irmão hoje'],
  ])('leaves another word spelled the same (%s: %s)', (lang, line) => {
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
    ['no tengo ni idea xq se fue', 'no tengo ni idea xq se fue'],
    ['no tengo ni idea xq se fue tan temprano', 'no tengo ni idea xq se fue tan temprano'],
    ['no recuerdo xq dejaron de jugar', 'no recuerdo xq dejaron de jugar'],
    ['tu hermano xq no juega hoy', 'tu hermano xq no juega hoy'],
    ['no sé muy bien xq se fue', 'no sé muy bien xq se fue'],
    ['no se ni xq juego a esto', 'no se ni xq juego a esto'],
    ['vamos a ver xq no funciona', 'vamos a ver xq no funciona'],
    ['a mi no me dijo xq se fue', 'a mi no me dijo xq se fue'],
    ['no le dicen nada xq es nuevo', 'no le dicen nada porque es nuevo'],
    ['no tienes xq aguantar esto', 'no tienes xq aguantar esto'],
    ['no me gusta el xq de todo esto', 'no me gusta el xq de todo esto'],
    ['no te entiendo xq hablas muy bajito', 'no te entiendo xq hablas muy bajito'],
    ['te pregunto xq me interesa mucho', 'te pregunto xq me interesa mucho'],
    ['no se entiende xq lo hizo', 'no se entiende xq lo hizo'],
    ['gana el que más sabe xq estudia', 'gana el que más sabe xq estudia'],
    ['no puedo ver el directo xq estoy en clase', 'no puedo ver el directo porque estoy en clase'],
    // "no tener por qué", in any tense: the verb after it has no person.
    ['no tenía xq hacerlo de esa forma', 'no tenía xq hacerlo de esa forma'],
    ['no tuvo xq irse tan pronto', 'no tuvo xq irse tan pronto'],
    ['no tendrías xq pagar por eso', 'no tendrías xq pagar por eso'],
    ['no había xq decírselo así', 'no había xq decírselo así'],
    ['no tenía xq no hacerlo', 'no tenía xq no hacerlo'],
    ['siempre hay un xq para todo', 'siempre hay un xq para todo'],
    ['no jugué nada xq ayer estaba malo', 'no jugué nada porque ayer estaba malo'],
    ['estoy feliz xq carlos ganó la partida', 'estoy feliz porque carlos ganó la partida'],
    // "se" of the verb after it, not "sé".
    ['no se oye nada xq tiene el micro apagado', 'no se oye nada porque tiene el micro apagado'],
    ['no se ve bien xq el stream va mal', 'no se ve bien porque el stream va mal'],
    ['no se puede jugar xq hay lag', 'no se puede jugar porque hay lag'],
    ['no se muy bien xq se fue', 'no se muy bien xq se fue'],
    ['no se bro xq se fue', 'no se bro xq se fue'],
    ['no se la verdad xq se fue', 'no se la verdad xq se fue'],
    ['no se como ni xq lo hizo', 'no se como ni xq lo hizo'],
    ['no se me ocurre xq lo hizo', 'no se me ocurre xq lo hizo'],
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

  it.each(['das stimmt eig. Du hast recht', 'ich komme evtl. Morgen wird es knapp', 'das stimmt eig. ⟦1⟧ hat recht'])(
    'leaves a German dot that a capital or a name follows, a new sentence or a noun: %s',
    (line) => {
      expect(rewritten('abbreviations-de', line, 'de')).toBe(line);
    },
  );

  it.each([
    ['tmb', 'es', 'grande bro tmb te sigo', 'grande bro también te sigo'],
    ['tbm', 'pt-BR', 'gg tbm', 'gg também'],
  ])('lets the channel say whose "%s" it is', async (_word, channelLang, typed, sent) => {
    const asked = (lang?: string) => askedBy(VARIANTS['abbreviations-channel-word']!, typed, { target: 'en', ...(lang ? { channelLang: lang } : {}) });
    const { a, b } = await asked(channelLang);
    expect(a).toEqual({ to: 'service', text: typed, sourceLang: 'auto' });
    expect(b).toEqual({ to: 'service', text: sent, sourceLang: 'auto' });
    for (const lang of [undefined, 'fr', 'en']) {
      const other = await asked(lang);
      expect(other.b, lang).toEqual(other.a);
    }
  });

  it('takes a word of one language alone as the proof of it', () => {
    const say = (text: string, sourceLang?: string): string => VARIANTS['abbreviations-own-word']!.ask!({ text, ...(sourceLang ? { sourceLang } : {}) }, { typed: text, target: 'en' }).text;
    expect(say('gg bcp')).toBe('gg beaucoup');
    // The word proves the language for the others of the line too.
    expect(say('gwn wrm')).toBe('gewoon waarom');
    // A line somebody named is the business of the variant of its language.
    expect(say('gg bcp', 'fr')).toBe('gg bcp');
    expect(say('gg bcp', 'en')).toBe('gg bcp');
    // Two languages in one line prove neither, and a word of two languages proves nothing.
    expect(say('bcp knk')).toBe('bcp knk');
    expect(say('gg tmb')).toBe('gg tmb');
    // Catalan types "xq" too.
    expect(say('no jugo xq plou')).toBe('no jugo xq plou');
    expect(say('BCP plan')).toBe('BCP plan');
  });

  it('claims no word twice, and leaves each variant its own lines', () => {
    const own = Object.values(OWN).flat();
    const shared = Object.values(SHARED).flat();
    expect(new Set([...own, ...shared]).size).toBe(own.length + shared.length);
    // No other list of this page has a word said to be of one language.
    for (const [lang, words] of Object.entries(OWN)) {
      for (const [other, list] of Object.entries(ABBREVIATIONS)) if (other !== lang) for (const word of words) expect(Object.keys(list)).not.toContain(word);
    }
    const line = { text: 'tmb bcp' };
    expect(VARIANTS['abbreviations-channel-word']!.ask!(line, { typed: line.text, target: 'en', channelLang: 'es' })).toEqual(line);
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
    ['mec TU VAS PEUT-ÊTRE GAGNER CETTE FOIS', 'mec tu vas peut-être gagner cette fois', 'es'],
  ])('%s', async (typed, sent, target = 'fr') => {
    expect(await becomes('mixed-capitals', typed, target)).toBe(sent);
  });

  it('lowers a Turkish line as Turkish', () => {
    expect(rewritten('mixed-capitals', 'abi BU ADAM ÇILGIN YA', 'tr')).toBe('abi bu adam çılgın ya');
  });

  it.each(['yeni ekran kartım geldi NVIDIA RTX SUPER', 'yeni kartım NVIDIA RTX ÇOK GÜZEL', 'bugün BIR DAHA OYNAMAM dedi ama oynadı'])(
    'leaves a Turkish run whose I may be the English one: %s',
    (line) => {
      expect(rewritten('mixed-capitals', line, 'tr')).toBe(line);
    },
  );

  it('leaves one word said over and over, an emote more often than not', () => {
    for (const line of ['here we go again COPIUM COPIUM COPIUM', 'he lost COPIUM, COPIUM! COPIUM again']) expect(rewritten('mixed-capitals', line, 'en')).toBe(line);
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
    ['goood morning everyone in the chat', 'good morning everyone in the chat'],
    ['nice, goood game bro', 'nice, good game bro'],
    ['Goood luck in the finals tonight', 'Good luck in the finals tonight'],
  ])('%s', async (typed, sent) => {
    expect(await becomes('stretched-words', typed, 'ja')).toBe(sent);
  });

  it.each([
    ['es', 'nooo se me ha cortado el wifi', 'nooo se me ha cortado el wifi'],
    ['en', 'nooo one more round please bro', 'nooo one more round please bro'],
    ['en', 'nooo stop the game right now', 'nooo stop the game right now'],
    ['es', 'nooo ⟦2⟧ se ha ido del equipo', 'nooo ⟦2⟧ se ha ido del equipo'],
    ['es', 'nooo 😭 se me ha cortado el wifi', 'nooo 😭 se me ha cortado el wifi'],
    ['es', 'siiii vamos a ganar', 'siiii vamos a ganar'],
    ['pt', 'nãooo caiu a minha internet', 'nãooo caiu a minha internet'],
    ['es', 'nooo, se me ha cortado el wifi', 'no, se me ha cortado el wifi'],
    ['fr', 'nooon il a encore perdu', 'non il a encore perdu'],
  ])('never turns a sentence into its opposite (%s: %s)', (lang, typed, sent) => {
    expect(rewritten('stretched-words', typed, lang)).toBe(sent);
  });

  it.each([
    ['en', 'whooo we won'],
    ['fr', 'il me faut le passs de combat'],
    ['pt', 'preciso de ammmo agora mesmo'],
    ['pt', 'fomos ao malll ontem'],
    ['pt', 'a casa fez booom'],
    ['es', 'fuimos al malll ayer'],
    ['es', 'la mallla del traje se rompió'],
  ])('leaves a word that is another one held (%s: %s)', (lang, line) => {
    expect(rewritten('stretched-words', line, lang)).toBe(line);
  });

  it.each(['in goood we trust guys', 'dear goood not again', 'goood why does this keep happening', 'he lost again, goood he is so bad', 'goood game is so laggy today', 'goood one day I will win'])('leaves God: %s', (line) => {
    expect(rewritten('stretched-words', line, 'en')).toBe(line);
  });

  it('leaves a word that is not in the list, or that is shorter than the one in it', () => {
    for (const line of ['do not looose the round', 'he is a goddd at this', 'goood bless you all', 'he is going tooo the store', 'aaaah that hurts', 'say hi to @soooo and #goood']) {
      expect(rewritten('stretched-words', line, 'en')).toBe(line);
    }
    expect(rewritten('stretched-words', 'sooo gut', 'nl')).toBe('sooo gut');
  });
});
