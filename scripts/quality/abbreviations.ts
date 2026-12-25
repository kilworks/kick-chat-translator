/**
 * Chat abbreviations of other languages, in full, one variant per language. A word is here only with one reading in
 * a chat and two pages that give it, both opened on 2026-12-25. The words left out, and why: docs/translation-variants.md.
 */
import { saySlangWords } from '~/content/chatSlang';
import { MAX_TEXT_LENGTH } from '~/shared/constants';
import type { Around, Question } from './variants';

/** The word in full, then the two pages. */
type Entry = readonly [full: string, source: string, source: string];

/** One word of the English Wiktionary, as its extract shows it. */
const wiktionary = (word: string): string => `https://kaikki.org/dictionary/All languages combined/meaning/${word[0]}/${word.slice(0, 2)}/${word}.html`;

const FLUENTU_ES = 'https://www.fluentu.com/spanish/blog/spanish-text-message-slang/';
const PREPLY_ES = 'https://preply.com/en/blog/spanish-abbreviations';
const BRAZILIAN_WAYS = 'https://thebrazilianways.com/?p=17204';
const SPEAKING_BRAZILIAN = 'https://speakingbrazilian.com/?p=243790';
const FLUENTU_PT = 'https://www.fluentu.com/blog/portuguese/portuguese-abbreviations/';
const CAMINHOS = 'https://caminhoslanguages.com/blog/brazilian-internet-slang/';
const PT_APPENDIX = 'https://en.wiktionary.com/wiki/Appendix:Portuguese_internet_slang';
const VIKIDIA = 'https://fr.vikidia.org/wiki/Liste_d%27abr%C3%A9viations_SMS';
const LOUVAIN = 'https://thesis.dial.uclouvain.be/bitstreams/242c4881-b0f5-444e-a8e5-d01262777a0c/download';
const VERSAILLES = 'https://histoire.ac-versailles.fr/IMG/pdf/2022-06_patois_ado.pdf';
const LINGOPIE_FR = 'https://lingopie.com/blog/learn-25-text-slang-and-chat-abbreviations-in-french';
const FLUENTU_DE = 'https://fluentu.com/blog/german/german-internet-slang';
const STUDYFLIX = 'https://studyflix.de/deutsch/abkurzungen-6233';
const ELON_NL = 'https://elon.io/grammar/dutch/register/chat-and-texting';
const ONZE_TAAL = 'https://v2.onzetaal.nl/uploads/editor/korterlands1.pdf';
const ELON_TR = 'https://elon.io/grammar/turkish/register/colloquial';
const DERGIPARK = 'https://dergipark.org.tr/tr/download/article-file/6269638';

export const ABBREVIATIONS = {
  es: {
    // Also "por qué": see `xq` below.
    xq: ['porque', FLUENTU_ES, PREPLY_ES],
    tmb: ['también', FLUENTU_ES, PREPLY_ES],
  },
  pt: {
    tbm: ['também', BRAZILIAN_WAYS, SPEAKING_BRAZILIAN],
    mto: ['muito', BRAZILIAN_WAYS, SPEAKING_BRAZILIAN],
    vdd: ['verdade', BRAZILIAN_WAYS, SPEAKING_BRAZILIAN],
    msg: ['mensagem', BRAZILIAN_WAYS, SPEAKING_BRAZILIAN],
    qnd: ['quando', BRAZILIAN_WAYS, PT_APPENDIX],
    hj: ['hoje', BRAZILIAN_WAYS, FLUENTU_PT],
    agr: ['agora', BRAZILIAN_WAYS, wiktionary('agr')],
    qm: ['quem', FLUENTU_PT, wiktionary('qm')],
    oq: ['o que', CAMINHOS, wiktionary('oq')],
    dnv: ['de novo', CAMINHOS, 'https://qualeagiria.com.br/giria/dnv'],
    // "cê é louco": said as the extension says its twin, `slk`.
    slc: ['você é louco', 'https://www.auditorioibirapuera.com.br/o-que-significa-slc-e-slk/', wiktionary('slc')],
  },
  fr: {
    bcp: ['beaucoup', VIKIDIA, 'https://www.frenchtoday.com/?p=359'],
    mtn: ['maintenant', LINGOPIE_FR, 'https://fluentu.com/blog/french/french-internet-slang-chat-online-native'],
    msg: ['message', LOUVAIN, 'https://www.frenchtoday.com/?p=359'],
    dcp: ['du coup', LINGOPIE_FR, VERSAILLES],
    trkl: ['tranquille', VIKIDIA, LOUVAIN],
    stv: ['si tu veux', LOUVAIN, 'https://www.paysansdelaloire.fr/articles/decoder-ce-que-disent-les-jeunes-88480/'],
    // Under the rules of its twin: see `asTkt`.
    tqt: ["ne t'inquiète pas", VERSAILLES, 'https://www.connexionfrance.com/magazine/jsp-jtm-how-many-of-these-french-text-shorteners-can-you-work-out/144946'],
  },
  pl: {
    nwm: ['nie wiem', 'https://www.eska.pl/news/mlodziezowe-skroty-2019-co-znacza-nms-sql-nob-slownik-na-eska-pl-aa-j57F-g1aB-H41n.html', wiktionary('nwm')],
  },
  tr: {
    knk: ['kanka', 'https://turkishclass101.com/blog/?p=2257', wiktionary('knk')],
    amk: ['amına koyayım', 'https://www.wikiwand.com/en/dictionary/amk', 'https://www.giga.de/extra/ratgeber/specials/was-heisst-amk-vorsicht-nicht-jugendfrei/'],
    bişi: ['bir şey', wiktionary('bişi'), DERGIPARK],
    // Both pages give the rule, -yor said and typed -yo.
    geliyo: ['geliyor', DERGIPARK, ELON_TR],
    diyo: ['diyor', DERGIPARK, ELON_TR],
    oluyo: ['oluyor', DERGIPARK, ELON_TR],
  },
  nl: {
    gwn: ['gewoon', ELON_NL, ONZE_TAAL],
    sws: ['sowieso', ELON_NL, ONZE_TAAL],
    idd: ['inderdaad', ELON_NL, 'https://blogs.transparent.com/dutch/?p=2254'],
    vgm: ['volgens mij', 'https://quillbot.com/nl/blog/afkortingen/vgm-afkorting/', 'https://kaikki.org/dictionary/Dutch/meaning/v/vg/vgm.html'],
    wrm: ['waarom', 'https://www.mijnwoordenboek.nl/dialect/Chattaal', wiktionary('wrm')],
    waggie: ['auto', 'https://webwoordenboek.nl/kenniscentrum/wat-is-een-waggie', wiktionary('waggie')],
  },
  de: {
    eig: ['eigentlich', FLUENTU_DE, wiktionary('eig')],
    evtl: ['eventuell', FLUENTU_DE, STUDYFLIX],
    bzw: ['beziehungsweise', FLUENTU_DE, STUDYFLIX],
    usw: ['und so weiter', FLUENTU_DE, STUDYFLIX],
  },
  hu: {
    sztem: ['szerintem', 'https://dailynewshungary.com/mini-language-lesson-12-hungarian-abbreviations-used-texting/', 'https://www.hungarianpod101.com/blog/2019/07/23/hungarian-text-slang/'],
  },
} as const satisfies Record<string, Record<string, Entry>>;

export type AbbreviationLang = keyof typeof ABBREVIATIONS;

/** Not in a name, a hashtag or a link. */
const alone = (words: readonly string[]): RegExp => new RegExp(String.raw`(?<![\p{L}\p{N}@#_'’./-])(?:${words.join('|')})(?![\p{L}\p{N}_'’/-]|\.[\p{L}\p{N}])`, 'giu');

const RULES = new Map(Object.entries(ABBREVIATIONS).map(([lang, words]) => [lang, alone(Object.keys(words))]));

/** Whom a line speaks to. */
const FRIEND = 'bro|hermano|tio|tío|loco|amigo|wey|güey|pana|chat|gente';
/** What may come before a question in its clause: "y xq no juegas?", "hola loco xq". */
const OPENING = new RegExp(String.raw`^\s*(?:(?:y|e|o|pero|entonces|hola|oye|buenas|${FRIEND}|ay|eh)[\s,]+)*`, 'iu');
/** "no se xq": the reason is what is not known. In "no lo se xq", something else is, and in "te pregunto xq" nothing says. */
const UNKNOWN = /(?<!\p{L})(?<!(?<!\p{L})(?:l[oa]s?|les?|[mts]e|nos|que|m[aá]s)\s+)(?:s[eé]|sabe[sn]?|saber|sabemos|entiendo|entiende[sn]?|entender|dime|explica|explícame|explicame|pregunto|pregunta)\s+$/iu;
/** Other words a "por qué" may hang from: "ni idea xq", "no sé muy bien xq". "no lo sé" already has what is not known. */
const MAY_ASK = /(?<!\p{L})(?:(?:idea|duda|raz[oó]n|motivo)(?!\p{L})|(?<!(?<!\p{L})l[oa]s?\s+)(?:sé(?!\p{L})|sab[eéií]|supe|supo|ent[ie]+nd|compren|pregunt|expl[ií][cq]|dime|cu[eé]ntame))/iu;
/** "no se muy bien xq", "no se como ni xq": "sé" with no accent. With a verb after it, as in "no se oye xq", it is another "se". */
const NOT_KNOWN = new RegExp(String.raw`(?<!\p{L})no\s+se\s+(?:(?:(?:muy|bien|\p{L}+mente|yo|nada|tampoco|todav[ií]a|a[uú]n|la\s+verdad|me\s+ocurre|${FRIEND})\s+)*|(?:\p{L}+\s+)?(?:ni|y|o)\s+)$`, 'iu');
/** And those it follows at once: "a ver xq", "no me dijo xq", "no hay xq", "el xq de todo". */
const JUST_BEFORE = /(?<!\p{L})(?:el|un|hay|di[cgj]\p{L}*|ten[eé]\p{L}*|teng\p{L}*|tien\p{L}*|ver|veo|recuerd\p{L}*|acuerd\p{L}*|imagin\p{L}*)\s+$/iu;
/** "no tenía xq hacerlo", "no hubo xq irse": before a verb with no person it is "por qué" in any tense, or nothing tells. */
const INFINITIVE = /^\s+(?:no\s+)?(?!(?:ayer|mujer|cualquier|primer|tercer|super|parte|suerte|muerte|fuerte|carlos)(?!\p{L}))\p{L}*[aeiáéí]r(?:(?:[mts]e|nos|os)?(?:l[aoe]s?)?)(?!\p{L})/iu;
/** A verb is there for sure: a common one, or the "no" or the pronoun one follows. "tu hermano xq no juega" has none before "xq". */
const STATES = /(?<!\p{L})(?:no|me|te|se|le|les|lo|nos|voy|va|vamos|fui|fue|puedo|puede|podemos|es|está|están|estoy|estamos|estaba|era|soy|somos|son|juego|juega|jugamos|ganó|gané|ganamos|perdí|perdió|perdimos|murió|quiero|prefiero|necesito|tengo|salgo|salió|quedó|llegué|llegó|cayó|sigo)\s+(?!$)|(?<!\p{L})(?:voy|va|fui|fue|puedo|puede|está|están|estoy|gustan?|encantan?|duele|juego|juega|jugamos|ganó|gané|ganamos|perdí|perdió|perdimos|murió|salió|quedó|llegué|llegó|cayó|quiero|sigo)\s+$/iu;

/**
 * "xq" is "porque" and "por qué", as every page says. The sentence tells which in three places: an open question, after
 * "no sé", and between two halves of a statement where nothing is asked or known. Anywhere else nothing does, and the
 * word stays as typed.
 */
function why(before: string, after: string): string | undefined {
  const clause = before.slice(before.search(/[^.!?¿,;:…\n⟧]*$/u));
  const rest = /^[^.!?…\n]*/u.exec(after)![0];
  if (UNKNOWN.test(clause)) return 'por qué';
  const asked = after[rest.length] === '?' || /¿[^?]*$/u.test(before);
  const said = clause.replace(OPENING, '').match(/\p{L}+/gu)?.length ?? 0;
  if (asked) return said === 0 || !rest.trim() ? 'por qué' : undefined;
  // One word is as often someone called by a nickname.
  const unsure = MAY_ASK.test(clause) || NOT_KNOWN.test(clause) || JUST_BEFORE.test(clause) || INFINITIVE.test(rest);
  return said > 1 && rest.trim() && !unsure && STATES.test(clause) ? 'porque' : undefined;
}

/** The extension already says "tkt", and knows "tkt pas" and "ne te tkt pas". What it leaves there stays here too. */
const TQT = alone(['tqt']);
function asTkt(text: string): string {
  if (text.search(TQT) < 0) return text;
  const said = saySlangWords(text.replace(TQT, 'tkt'), 'fr');
  return alone(['tkt']).test(said) ? text : said;
}

/**
 * The dot of an abbreviation, which would end the sentence once it is a word. After "usw" it can be the sentence's own.
 * After "eig" and "evtl" too: before a capital, a new sentence or a noun, the abbreviation stays with its dot.
 */
const GERMAN_DOT = /(?<![\p{L}\p{N}@#_'’./-])(?:(?:[Ee]ig|[Ee]vtl)\.(?=\s+[\p{Ll}\p{N}])|[Bb]zw\.(?=\s+[\p{L}\p{N}⟦])|[Uu]sw\.(?=,|\s+\p{Ll}))/gu;
/** "les msg", "muitas msg": the plural, which the full form is not. */
const MANY = /(?<!\p{L})(?:les|des|mes|tes|ses|nos|vos|ces|leurs|de|d|plusieurs|as|umas|essas|estas|minhas|suas|tuas|das|nas|muitas|tantas|todas|várias|varias|duas|mil|\d+)\s+$/iu;
const NEW_SENTENCE = /^\.\s+[\p{Lu}⟦]/u;

function inFull(lang: AbbreviationLang): (q: Question) => Question {
  const words: Record<string, Entry> = ABBREVIATIONS[lang];
  const rule = RULES.get(lang)!;
  return (q) => {
    const plain = lang === 'de' ? q.text.replace(GERMAN_DOT, (word) => word.slice(0, -1)) : lang === 'fr' ? asTkt(q.text) : q.text;
    const text = plain.replace(rule, (typed, at: number) => {
      // "MTN" is a phone company, "TMB" the buses of Barcelona. A line all in capitals was lowered before this.
      if (typed === typed.toLocaleUpperCase(lang)) return typed;
      const word = typed.toLocaleLowerCase(lang);
      const after = plain.slice(at + typed.length);
      if (word === 'xq') return why(plain.slice(0, at), after) ?? typed;
      if (word === 'msg' && MANY.test(plain.slice(0, at))) return typed;
      if ((word === 'eig' || word === 'evtl') && NEW_SENTENCE.test(after)) return typed;
      // Mountain Dew, a mountain bike.
      if (word === 'mtn' && /^\s+(?:dew|bik)/iu.test(after)) return typed;
      return word === 'tqt' ? typed : (words[word]?.[0] ?? typed);
    });
    return text === q.text || text.length > MAX_TEXT_LENGTH ? q : { ...q, text };
  };
}

const IN_FULL = new Map((Object.keys(ABBREVIATIONS) as AbbreviationLang[]).map((lang) => [lang, inFull(lang)]));

/** In lines the extension is sure are in that language. */
export function spellOut(lang: AbbreviationLang): (q: Question) => Question {
  return (q) => (q.sourceLang?.toLowerCase().split('-')[0] === lang ? IN_FULL.get(lang)!(q) : q);
}

/** Words no other language of the extension has. Those left out, and why: docs/translation-variants.md. */
export const OWN = {
  pt: ['dnv'],
  fr: ['bcp', 'tqt'],
  pl: ['nwm'],
  tr: ['knk', 'bişi'],
  nl: ['gwn'],
  de: ['evtl', 'bzw'],
  hu: ['sztem'],
} as const satisfies { [L in AbbreviationLang]?: readonly (keyof (typeof ABBREVIATIONS)[L])[] };

/** Each listed word standing alone in a line, unless in capitals: what `cli.ts words` counts. */
export function wordsIn(lang: AbbreviationLang, text: string): string[] {
  const found = (text.match(RULES.get(lang)!) ?? []).filter((typed) => typed !== typed.toLocaleUpperCase(lang));
  // "dIyo" is "dıyo" in small Turkish letters: the plain ones find it in the list.
  return Object.keys(ABBREVIATIONS[lang]).filter((word) => found.some((typed) => typed.toLocaleLowerCase(lang) === word || typed.toLowerCase() === word));
}

/** Words two languages or more share, none of them English. The channel says which. */
export const SHARED = {
  // Catalan has both: "perquè", "també".
  es: ['xq', 'tmb'],
  pt: ['tbm', 'mto', 'vdd', 'qnd'],
  tr: ['amk'],
} as const satisfies { [L in AbbreviationLang]?: readonly (keyof (typeof ABBREVIATIONS)[L])[] };

const finding = (lists: Partial<Record<AbbreviationLang, readonly string[]>>): [AbbreviationLang, RegExp][] =>
  Object.entries(lists).map(([lang, words]) => [lang as AbbreviationLang, new RegExp(alone(words).source, 'iu')]);
const FINDS_OWN = finding(OWN);
const FINDS_SHARED = new Map(finding(SHARED));

/** In capitals it is a name, as in `inFull`. */
const holds = (re: RegExp, text: string): boolean => {
  const word = re.exec(text)?.[0];
  return word !== undefined && word !== word.toUpperCase();
};

/**
 * A line nobody could name, where one word belongs to a single language: the word is the proof. The language is still not
 * announced, or two things would change at once. Words of two languages prove nothing.
 */
export function spellOutByOwnWord(q: Question): Question {
  if (q.sourceLang) return q;
  const langs = FINDS_OWN.filter(([, re]) => holds(re, q.text));
  return langs.length === 1 ? IN_FULL.get(langs[0]![0])!(q) : q;
}

/** A line nobody could name, with a word several languages share: the language the channel declares decides. */
export function spellOutByChannel(q: Question, { channelLang }: Around): Question {
  const lang = channelLang?.toLowerCase().split('-')[0] as AbbreviationLang | undefined;
  const re = lang && FINDS_SHARED.get(lang);
  if (q.sourceLang || !re || !holds(re, q.text) || FINDS_OWN.some(([, own]) => holds(own, q.text))) return q;
  return IN_FULL.get(lang)!(q);
}
