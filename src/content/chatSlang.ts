import { MAX_TEXT_LENGTH } from '~/shared/constants';
import { MARK_SOURCE } from '~/shared/links';
import { foldCase } from '~/shared/normalize';

/**
 * Chat slang of languages other than English, said plainly in the same language before the line goes to
 * the engine: Google reads "oh la vache" as "oh the cow", "sem som" as Slovak for "I'm here", "que onda" as "what a
 * wave". English has its own table (abbreviations.ts). The message on screen is never touched.
 *
 * Every entry was compared before and after on the free Google endpoint (2026-12-24), into English and
 * French, or Spanish for the French ones. Kept only where the first answer was wrong, untranslated or
 * literal, and the second one right. One reader judged them, on the expression alone or in 45 sentences
 * written for it: no blind judges and no real chat lines, unlike `slk` and `pqp` in abbreviations.ts.
 * An ordinary message spoiled costs more than slang missed, so each entry had to hold against ordinary
 * messages too. Left out for failing that: "la vache" (a cow on screen), "c'est mort", "foda" and 绝了 (great, or
 * rough), "nossa senhora", "jogou muito", "que pedo", "magari", "efsane" (a rarity), "elo" (a rating), "tg", 牛, 菜, and what
 * Google already gets ("tjrs").
 */

/**
 * Words replaced inside a sentence, only when the sentence is sure to be in that language. Not `dsl` (a line
 * to the internet), `jsp` (a web page), `ntp`, `blz` (a game studio), `flw` (a follow), `mds` (a ministry) or `kp` (hit points): alone on a line
 * they are slang, there they may not be.
 */
const WORDS: Record<string, Record<string, string>> = {
  fr: {
    tkt: "ne t'inquiète pas", tqt: "ne t'inquiète pas", jpp: "je n'en peux plus", osef: "on s'en fiche",
    askip: "à ce qu'il paraît", ptn: 'putain', frr: 'frère', reuf: 'frère',
  },
  es: { tqm: 'te quiero mucho', nmms: 'no lo puedo creer' },
  pt: { vlw: 'valeu' },
  de: { vllt: 'vielleicht', iwie: 'irgendwie' },
  it: { nn: 'non', tvb: 'ti voglio bene' },
  tr: { nbr: 'ne haber', mrb: 'merhaba' },
  pl: { wgl: 'w ogóle' },
};

/**
 * Chat spelling said in full, under the same condition. Measured by the maintainer on 676 test lines, two blind
 * judges: better on 269, worse on 50, all five languages gain. That judged the languages, not each word (some of those are left out here), so a word
 * is here only with two pages that give it and one reading in a chat. The pages, and the words left out and why:
 * docs/chat-abbreviations.md. `tt` and `td` are "tout, toute, toutes" and "tudo, todo": only where the next words tell.
 */
const ABBREVIATED: Record<string, Record<string, string>> = {
  pt: {
    tbm: 'também', oq: 'o que', agr: 'agora', hj: 'hoje', mto: 'muito', vcs: 'vocês', vdd: 'verdade', dnv: 'de novo',
    tamo: 'estamos', qm: 'quem', ngm: 'ninguém', qnd: 'quando', krl: 'caralho', carai: 'caralho', mn: 'mano',
    'td bem': 'tudo bem', 'td bom': 'tudo bom', 'td certo': 'tudo certo', 'td isso': 'tudo isso',
  },
  fr: {
    bcp: 'beaucoup', mtn: 'maintenant', dcp: 'du coup', ducoup: 'du coup', qd: 'quand', vrm: 'vraiment', msg: 'message',
    trkl: 'tranquille', stv: 'si tu veux', jsuis: 'je suis', jvais: 'je vais', jcrois: 'je crois', jpense: 'je pense',
    jveux: 'je veux', jme: 'je me',
    'en sah': 'franchement', 'sah quel plaisir': 'franchement quel plaisir', "t'es sah": "t'es sérieux",
    'tt le monde': 'tout le monde', 'tt le temps': 'tout le temps', 'tt ça': 'tout ça', 'tt ca': 'tout ça', 'tt seul': 'tout seul',
    'tt de suite': 'tout de suite', "tt à l'heure": "tout à l'heure", "tt a l'heure": "tout à l'heure", 'tt va bien': 'tout va bien', 'pas du tt': 'pas du tout',
  },
  nl: {
    gwn: 'gewoon', sws: 'sowieso', idd: 'inderdaad', wrm: 'waarom', vgm: 'volgens mij', eig: 'eigenlijk', ipv: 'in plaats van',
    kheb: 'ik heb', waggie: 'auto', goe: 'goed',
  },
  tr: { knk: 'kanka', amk: 'amına koyayım', olm: 'oğlum', geliyo: 'geliyor', diyo: 'diyor', oluyo: 'oluyor' },
  ro: { plm: 'pula mea', nush: 'nu știu', bn: 'bine', mn: 'mine' },
};

/** A whole line that is nothing else in any other language: read when nothing says its language, or the same. */
const LINES: Record<string, Record<string, string>> = {
  fr: {
    jpp: "je n'en peux plus", osef: "on s'en fiche", askip: "à ce qu'il paraît",
    bjr: 'bonjour', relou: 'pénible', cheh: "tu l'as bien mérité", 'mon reuf': 'mon frère', 'chui mort': 'je suis mort',
    'oh la vache': 'oh mon Dieu', 'de ouf': 'carrément',
    'pas ouf': 'pas très bon', "c'est pas ouf": "ce n'est pas très bon", "c'est pas terrible": "ce n'est pas très bon",
    'je me casse': "je m'en vais", 'casse toi': "va-t'en", 'casse-toi': "va-t'en",
    "j'ai le seum": 'je suis énervé', 'il a le seum': 'il est énervé', 'ca passe creme': 'ça passe sans problème', 'force a toi': 'bon courage',
    'rien a foutre': "je m'en fous", "c'est abuse": "c'est exagéré", 'ca lag': 'il y a du lag',
  },
  es: {
    'eres un crack': 'eres buenísimo', 'no mames': 'no lo puedo creer',
    nmms: 'no lo puedo creer', 'ni modo': 'no hay remedio', 'ya valio': 'ya se acabó todo',
    'de puta madre': 'buenísimo', 'la madre que me pario': 'no me lo puedo creer',
  },
  pt: {
    vlw: 'obrigado', vsf: 'vá se foder', nossa: 'meu Deus',
    'vc e foda': 'você é incrível', 'voce e foda': 'você é incrível',
    'caiu a live': 'a transmissão foi interrompida',
    'boa mano': 'muito bem, mano',
    'man do ceu': 'meu Deus',
  },
  de: { 'lauft bei dir': 'du machst das großartig', 'kein plan': 'keine Ahnung' },
  it: { 'sei scarso': 'giochi male' },
  pl: { nwm: 'nie wiem' },
  ru: { 'го катку': 'давай сыграем', 'лагает': 'есть лаги', 'жиза': 'знакомая ситуация' },
  id: { 'gas terus': 'ayo terus' },
  ja: {
    'ないす': 'ナイス', 'どんまい': '気にしないで', 'おつ': 'お疲れ様', 'りょ': '了解', 'わろた': '笑った', 'つよ': '強い',
    'それな': '本当にそう',
  },
  ko: { '존버': '끝까지 버티자', '수고': '수고했어요', 'ㄹㅇ': '진짜' },
  ar: { 'كفو': 'عمل رائع', 'والله قوي': 'إنه قوي حقا' },
};

/**
 * A whole line that is also a word, a name or an abbreviation elsewhere ("boh" is God in Slovak, "dale" a
 * first name, "que mito" Spanish too): read only when the line or the channel is known to be in that language.
 */
const LINES_AT_HOME: Record<string, Record<string, string>> = {
  fr: { balek: "je m'en fous", tkt: "ne t'inquiète pas", jsp: 'je ne sais pas', slt: 'salut', bsr: 'bonsoir', dsl: 'désolé', ptn: 'putain', frr: 'mon frère', nan: 'non', poto: 'mon ami', wesh: 'salut' },
  es: { 'que onda': 'qué tal', 'que manco': 'qué malo', 'que crack': 'qué bueno', manco: 'qué malo', dale: 'vamos', hostia: 'joder', ostia: 'joder', wey: 'amigo', ntp: 'no te preocupes', tqm: 'te quiero mucho', alv: 'a la mierda' },
  pt: { 'que mito': 'que lenda', eita: 'uau', 'manda salve': 'manda um alô', 'sem som': 'está sem som', flw: 'tchau', blz: 'tudo bem', tmj: 'estamos juntos', mds: 'meu Deus', sqn: 'só que não', bora: 'vamos' },
  de: { digga: 'Bruder', kp: 'keine Ahnung', moin: 'hallo', servus: 'hallo' },
  it: { peccato: 'che peccato', boh: 'non lo so', tvb: 'ti voglio bene' },
  tr: { slm: 'selam', aga: 'kardeşim', kib: 'kendine iyi bak', nbr: 'ne haber', oha: 'vay canına' },
  pl: { nara: 'do zobaczenia', masakra: 'to jest straszne', zw: 'zaraz wracam' },
  ru: { 'красава': 'молодец', 'го': 'давай', 'изи': 'это было легко' },
  id: { semangat: 'tetap semangat', anjir: 'astaga', anjay: 'wow' },
  ja: { '乙': 'お疲れ様' },
};

const base = (code: string | undefined): string | undefined => code?.toLowerCase().split('-')[0];

/** As the tables write it: small letters, no Latin accents, a straight apostrophe, one space. */
const plainKey = (text: string): string =>
  foldCase(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').replace(/[’`]/g, "'").replace(/\s+/g, ' ');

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
 * "sem som" was read as Slovak. `known` is the looked-up language of the line, then the channel's: the first one
 * known decides, and another language than the table's leaves the line as typed. What stands around the words stays ("que onda?"), and "nossaaaa" is read as "nossa".
 */
export function saySlangLine(text: string, known: (string | undefined)[]): { text: string; language: string } | undefined {
  const [, before = '', words = '', after = ''] = /^([\s\p{P}\p{S}]*)([^]*?)([\s\p{P}\p{S}]*)$/u.exec(text) ?? [];
  if (!words || words.length > 40) return undefined;
  const key = plainKey(words);
  const home = known.map(base).find(Boolean);
  for (const said of [key, key.replace(/(\p{L})\1{2,}/gu, '$1')]) {
    const found = [...(ANYWHERE.get(said) ?? []), ...(home ? (AT_HOME.get(said) ?? []) : [])].find(([lang]) => !home || lang === home);
    if (found) return { text: before + found[1] + after, language: found[0] };
  }
  return undefined;
}

/** "ne te tkt pas", "jme tkt pas", "j'en jpp": a pronoun makes it a verb, where the whole clause would not fit. */
const VERB_BEFORE = String.raw`(?<!\p{L})(?:ne|te|me|se|je|tu|en|on|jme|jte)\s+`;
/** "tkt pas" is one expression at the end of what is said, or before a new clause or someone (a name or a link is a mark): elsewhere "pas" belongs to what follows ("tkt pas grave"). */
const TKT_PAS = String.raw`t[kq]t\s+pas(?=\s*(?:$|[\p{P}\p{S}]|${MARK_SOURCE})|\s+(?:[jtc]['’]|(?:je|tu|il|ils|on|ça va|ca va|mec|frr|frère|reuf|bro|poto|gros|mdr|lol)(?![\p{L}\p{N}])))`;
/** "tape !msg dans le chat": a command is typed as it is. */
const NO_COMMAND = String.raw`(?<!(?<![\p{L}\p{N}])!)`;
const WORD_RULES = new Map(
  Object.entries(WORDS).map(([lang, words]) => {
    const said = Object.keys(words).sort((a, b) => b.length - a.length);
    return [lang, new RegExp(String.raw`(?<![\p{L}\p{N}@#_'’.-])${NO_COMMAND}(?<!${lang === 'fr' ? VERB_BEFORE : '$^'})(?:${[...(lang === 'fr' ? [TKT_PAS] : []), ...said].join('|')})(?![\p{L}\p{N}_'’-])`, 'giu')] as const;
  }),
);

/** Not in a name, a hashtag, a link or a file. The longest first: "tt le monde" before any part of it. */
const ABBREVIATED_RULES = new Map(
  Object.entries(ABBREVIATED).map(([lang, words]) => {
    const said = Object.keys(words).sort((a, b) => b.length - a.length).map((w) => w.replace(/ /g, String.raw`\s+`).replace(/'/g, "['’]"));
    return [lang, new RegExp(String.raw`(?<![\p{L}\p{N}@#_'’./-])${NO_COMMAND}(?:${said.join('|')})(?![\p{L}\p{N}_'’/-]|\.[\p{L}\p{N}])`, 'giu')] as const;
  }),
);
/** What makes "vrm" an avatar's file and "dcp" a film's. */
const A_FILE = /(?<!\p{L})(?:fichiers?|mod[eè]les?|formats?|avatars?|le|un|du|ce|mon|ton|son)\s+$/iu;
/**
 * Where one of them is, or may be, something else: "5 mn" and "2 bn" count, "mtn dew" is a drink, "eig. A. Jansen" an
 * owner, "les msg" a plural and "du msg" a seasoning, "de vgm van dit spel" its music, "noapte bn" is "bună", "ne vedem mn"
 * tomorrow ("mâine"), "td bom jogador" every good player.
 */
const NOT_THERE: Record<string, { before?: RegExp; after?: RegExp }> = {
  'pt mn': { before: /\d\s*$/ },
  'pt td bom': { after: /^\s+(?!(?:com|gente|por|e|mano|mn|aqui|pra|a[ií]|chat|galera|pessoal|contigo)(?!\p{L}))\p{L}/iu },
  'pt td certo': { after: /^\s+(?!(?:com|gente|por|e|mano|mn|aqui|pra|a[ií]|chat|galera|pessoal|contigo)(?!\p{L}))\p{L}/iu },
  'fr mtn': { after: /^\s+(?:dew|bik)/iu },
  'fr vrm': { before: A_FILE },
  'fr dcp': { before: A_FILE },
  'fr msg': { before: /(?<!\p{L})(?:les|du|des|mes|tes|ses|nos|vos|ces|leurs|de|plusieurs|\d+)\s+$/iu },
  'nl eig': { after: /^\./ },
  'nl vgm': { before: /(?<!\p{L})(?:de|deze|die|een|geen|mijn|welke|\p{L}*(?:mooi|goei|goed|lekker|best|leuk|vet|oud|nieuw)e)\s+$/iu, after: /^\s+van\s+(?:de|het|dit|dat|deze|die)(?!\p{L})/iu },
  'ro bn': { before: /(?:\d|(?<!\p{L})(?:noapte|sear[aă]|zi|ziua))\s*$/iu, after: /^\s+(?:seara|ziua|diminea[tțţ]a|tuturor|la\s+to[tțţ])/iu },
  'ro mn': { before: /(?<!(?<!\p{L})(?:la|cu|ca|despre|l[aâ]ng[aă]|f[aă]r[aă]|spre|dup[aă])\s+)$/iu },
};
/** As often a company, a channel or music in a line all in capitals, where nothing tells them apart. */
const NAMES_SHOUTED = new Set(['mtn', 'bcp', 'dcp', 'vrm', 'stv', 'vgm', 'sws', 'krl', 'tamo', 'carai', 'plm', 'bn']);

function inFull(text: string, lang: string, shouted: boolean): string {
  const rule = ABBREVIATED_RULES.get(lang);
  if (!rule) return text;
  return text.replace(rule, (typed, at: number) => {
    const before = text.slice(0, at);
    // "MTN" is a phone company, and a capital inside a sentence a name. A line all in capitals was lowered
    // before this, and `shouted` says so.
    if (typed === typed.toUpperCase() || (/^\p{Lu}/u.test(typed) && /[\p{L}\p{N},]\s*$/u.test(before))) return typed;
    const word = typed.toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');
    if (shouted && NAMES_SHOUTED.has(word)) return typed;
    const not = NOT_THERE[`${lang} ${word}`];
    if (not?.before?.test(before) || not?.after?.test(text.slice(at + typed.length))) return typed;
    return ABBREVIATED[lang]![word] ?? typed;
  });
}

/** The same for the words inside a sentence of a known language. The worker refuses a longer text: a wall of "tkt" goes as typed. */
export function saySlangWords(text: string, language: string | undefined, shouted = false): string {
  const lang = base(language) ?? '';
  const rule = WORD_RULES.get(lang);
  const said = !rule ? text : text.replace(rule, (word, at: number) => {
    const full = WORDS[lang]![word.toLowerCase().replace(/\s+pas$/, '')] ?? word;
    return /^t[kq]t$/i.test(word) && /^\s+pas(?![\p{L}\p{N}])/iu.test(text.slice(at + word.length)) ? `${full},` : full;
  });
  const plain = inFull(said, lang, shouted);
  return plain.length > MAX_TEXT_LENGTH ? text : plain;
}
