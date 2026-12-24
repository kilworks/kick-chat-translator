import { MAX_TEXT_LENGTH } from '~/shared/constants';
import { foldCase } from '~/shared/normalize';

/**
 * Chat slang of languages other than English, said plainly in the same language before the line goes to
 * the engine: Google reads "la vache" as "the cow", "foda" as Hausa for "powder", "que onda" as "what a
 * wave". English has its own table (abbreviations.ts). The message on screen is never touched.
 *
 * Every entry was compared before and after on the free Google endpoint (2026-12-24), into English and
 * French, or Spanish for the French ones. Kept only where the first answer was wrong, untranslated or
 * literal, and the second one right. One reader judged them, on the expression alone or in 45 sentences
 * written for it: no blind judges and no real chat lines, unlike `slk` and `pqp` in abbreviations.ts.
 * Left out: what Google already gets ("tjrs"), and what means several things ("trop fort", "alter").
 */

/**
 * Words replaced inside a sentence, only when the sentence is sure to be in that language. Not `dsl` (a line
 * to the internet), `mtn` (an operator) or `kb` (a file size): alone on a line they are slang, there they may not be.
 */
const WORDS: Record<string, Record<string, string>> = {
  fr: {
    tkt: "ne t'inquiète pas", 'tkt pas': "ne t'inquiète pas", jsp: 'je ne sais pas', jpp: "je n'en peux plus", osef: "on s'en fiche",
    askip: "à ce qu'il paraît", ptn: 'putain', frr: 'frère', reuf: 'frère',
  },
  es: { ntp: 'no te preocupes', tqm: 'te quiero mucho', nmms: 'no lo puedo creer' },
  pt: { vlw: 'obrigado', flw: 'tchau', blz: 'tudo bem', tmj: 'estamos juntos', mds: 'meu Deus', sqn: 'só que não' },
  de: { vllt: 'vielleicht', iwie: 'irgendwie', kp: 'keine Ahnung', digga: 'Bruder' },
  it: { nn: 'non', tvb: 'ti voglio bene' },
  tr: { nbr: 'ne haber', mrb: 'merhaba' },
  pl: { wgl: 'w ogóle' },
};

/** A whole line that is nothing else in any other language: read whatever the detector says of it. */
const LINES: Record<string, Record<string, string>> = {
  fr: {
    tkt: "ne t'inquiète pas", jsp: 'je ne sais pas', jpp: "je n'en peux plus", osef: "on s'en fiche", askip: "à ce qu'il paraît",
    bjr: 'bonjour', balek: "je m'en fous", relou: 'pénible', cheh: "tu l'as bien mérité", 'mon reuf': 'mon frère', 'chui mort': 'je suis mort',
    'la vache': 'oh mon Dieu', 'oh la vache': 'oh mon Dieu', "n'importe quoi": "c'est ridicule", 'de ouf': "c'est incroyable",
    'pas ouf': 'pas très bon', "c'est pas ouf": "ce n'est pas très bon", "c'est pas terrible": "ce n'est pas très bon",
    'je me casse': "je m'en vais", 'casse toi': "va-t'en", 'casse-toi': "va-t'en", "c'est mort": "c'est fichu",
    "j'ai le seum": 'je suis énervé', 'il a le seum': 'il est énervé', 'ca passe creme': 'ça passe sans problème', 'force a toi': 'bon courage',
    'rien a foutre': "je m'en fous", "c'est abuse": "c'est exagéré", 'la folie': "c'est fou", 'ca lag': 'il y a du lag', 'ca rame': 'il y a du lag',
  },
  es: {
    'que manco': 'qué mal juegas', 'eres un crack': 'eres buenísimo', 'que crack': 'qué bueno eres', 'no mames': 'no lo puedo creer',
    nmms: 'no lo puedo creer', 'que pedo': 'qué pasa', 'que onda': 'qué tal', 'ni modo': 'no hay remedio', 'ya valio': 'ya se acabó todo',
    'de puta madre': 'buenísimo', 'la madre que me pario': 'no me lo puedo creer', 'que mamada': 'qué tontería',
  },
  pt: {
    vlw: 'obrigado', flw: 'tchau', vsf: 'vá se foder', nossa: 'meu Deus', 'nossa senhora': 'meu Deus',
    'que isso': 'uau', foda: 'incrível', 'que foda': 'que incrível', 'vc e foda': 'você é incrível', 'voce e foda': 'você é incrível',
    'e brabo': 'ele é muito bom', mitou: 'jogou muito bem', 'que mito': 'que lenda', 'ta voando': 'está jogando muito bem', 'fala tu': 'olá',
    'caiu a live': 'a transmissão foi interrompida', eita: 'uau', 'manda salve': 'manda um alô', 'jogou muito': 'jogou muito bem',
    'joga muito': 'joga muito bem', 'sem som': 'está sem som', 'boa mano': 'muito bem, mano', 'ta travando': 'a transmissão está travando',
    'man do ceu': 'meu Deus',
  },
  de: { digga: 'Bruder', 'lauft bei dir': 'du machst das großartig', 'kein plan': 'keine Ahnung' },
  it: { 'che culo': 'che fortuna', 'sei scarso': 'giochi male' },
  tr: { 'yok artık': 'inanılmaz' },
  pl: { nwm: 'nie wiem' },
  ru: { 'го катку': 'давай сыграем', 'лагает': 'трансляция лагает', 'жиза': 'знакомая ситуация', 'красава': 'молодец' },
  id: { 'gas terus': 'ayo terus' },
  ja: {
    'ないす': 'ナイス', 'どんまい': '気にしないで', 'おつ': 'お疲れ様', 'りょ': '了解', 'わろた': '笑った', 'つよ': '強い', 'うますぎ': '上手すぎる',
    'それな': '本当にそう', 'えぐい': 'すごすぎる',
  },
  ko: { '존버': '끝까지 버티자', '수고': '수고했어요', 'ㄹㅇ': '진짜' },
  zh: { '绝了': '太棒了', '卡了': '直播卡住了' },
  ar: { 'كفو': 'عمل رائع', 'يعلق': 'البث يتقطع', 'والله قوي': 'إنه قوي حقا' },
};

/**
 * A whole line that is also a word, a name or an abbreviation elsewhere ("boh" is God in Slovak, "tg" is
 * Telegram): read only when the line or the channel is known to be in that language.
 */
const LINES_AT_HOME: Record<string, Record<string, string>> = {
  fr: { slt: 'salut', bsr: 'bonsoir', dsl: 'désolé', ptn: 'putain', mtn: 'maintenant', ntm: 'nique ta mère', tg: 'ta gueule', frr: 'mon frère', nan: 'non', poto: 'mon ami', wesh: 'salut', 'a plus': 'à plus tard' },
  es: { manco: 'juegas mal', dale: 'vamos', hostia: 'joder', ostia: 'joder', wey: 'amigo', buenas: 'hola', ntp: 'no te preocupes', tqm: 'te quiero mucho', alv: 'a la mierda' },
  pt: { blz: 'tudo bem', tmj: 'estamos juntos', mds: 'meu Deus', sqn: 'só que não', brabo: 'muito bom', bora: 'vamos' },
  de: { kp: 'keine Ahnung', hdf: 'halt die Fresse', moin: 'hallo', servus: 'hallo', hangt: 'der Stream hängt' },
  it: { peccato: 'che peccato', scarso: 'giochi male', magari: 'mi piacerebbe', boh: 'non lo so', tvb: 'ti voglio bene' },
  tr: { slm: 'selam', helal: 'aferin', aga: 'kardeşim', kib: 'kendine iyi bak', nbr: 'ne haber', oha: 'vay canına', efsane: 'harika' },
  pl: { elo: 'cześć', nara: 'do zobaczenia', masakra: 'to jest straszne', zw: 'zaraz wracam' },
  ru: { 'го': 'давай', 'изи': 'это было легко' },
  id: { semangat: 'tetap semangat', anjir: 'astaga', anjay: 'wow', mantul: 'mantap' },
  ja: { '乙': 'お疲れ様' },
  zh: { '牛': '太厉害了', '菜': '打得太差了' },
};

const base = (code: string | undefined): string | undefined => code?.toLowerCase().split('-')[0];

/** As the tables write it: small letters, no Latin accents, a dotted i ("ARTIK"), a straight apostrophe, one space. */
const plainKey = (text: string): string =>
  foldCase(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/ı/g, 'i').replace(/[’`]/g, "'").replace(/\s+/g, ' ');

const lineIndex = (tables: Record<string, Record<string, string>>): Map<string, [string, string][]> => {
  const index = new Map<string, [string, string][]>();
  for (const [lang, lines] of Object.entries(tables)) {
    for (const [said, plain] of Object.entries(lines)) index.set(plainKey(said), [...(index.get(plainKey(said)) ?? []), [lang, plain]]);
  }
  return index;
};
const ANYWHERE = lineIndex(LINES);
const AT_HOME = lineIndex(LINES_AT_HOME);

/**
 * The plain words of a line made of one slang expression, and its language, which the engine is told: alone,
 * "sem som" was read as Slovak. `known` is the looked-up language of the line, then the channel's. What stands
 * around the words stays ("que onda?"), and "nossaaaa" is read as "nossa".
 */
export function saySlangLine(text: string, known: (string | undefined)[]): { text: string; language: string } | undefined {
  const [, before = '', words = '', after = ''] = /^([\s\p{P}\p{S}]*)([^]*?)([\s\p{P}\p{S}]*)$/u.exec(text) ?? [];
  if (!words || words.length > 40) return undefined;
  const key = plainKey(words);
  const homes = known.map(base);
  for (const said of [key, key.replace(/(\p{L})\1{2,}/gu, '$1')]) {
    const found = ANYWHERE.get(said)?.[0] ?? homes.flatMap((home) => (AT_HOME.get(said) ?? []).filter(([lang]) => lang === home))[0];
    if (found) return { text: before + found[1] + after, language: found[0] };
  }
  return undefined;
}

const WORD_RULES = new Map(
  Object.entries(WORDS).map(([lang, words]) => {
    const said = Object.keys(words).sort((a, b) => b.length - a.length);
    return [lang, new RegExp(String.raw`(?<![\p{L}\p{N}@#_'’.-])(?:${said.join('|')})(?![\p{L}\p{N}_'’-])`, 'giu')] as const;
  }),
);

/** The same for the words inside a sentence of a known language. The worker refuses a longer text: a wall of "tkt" goes as typed. */
export function saySlangWords(text: string, language: string | undefined): string {
  const lang = base(language) ?? '';
  const rule = WORD_RULES.get(lang);
  if (!rule) return text;
  const plain = text.replace(rule, (word) => WORDS[lang]![word.toLowerCase()] ?? word);
  return plain.length > MAX_TEXT_LENGTH ? text : plain;
}
