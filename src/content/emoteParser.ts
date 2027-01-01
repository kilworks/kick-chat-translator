import { SLANG } from '~/shared/glossary';
import { linkMark, linksIn, trimLink, withoutMarks } from '~/shared/links';
import { SHOUTED_END } from '~/shared/normalize';
import type { TextToken } from '~/shared/types';

// Kick chat content uses [emote:<id>:<name>] tokens for emotes,
// @<user> for mentions, and bare URLs for links.
const EMOTE_RE = /\[emote:(\d+):([^\]]+)\]/g;
/** Not behind a Latin letter, a digit or an address's own signs: any other sign, or a word of a script without spaces, may touch a name. */
const MENTION_RE = /(^|[^\p{Script=Latin}\p{M}\p{N}_+%-])@([a-z0-9_]{2,32})/giu;
/**
 * Real names that have the shape of an emote name once typed in chat, a lowercase stem
 * then a capital: "macOS" is written that way, "youTube" is a missed first capital.
 * Deleted, they left "I use every day" to translate. Compared without case, whole word only.
 */
const REAL_NAMES = [
  // Sites, apps and brands
  'YouTube', 'YouTuber', 'TikTok', 'TikToker', 'WhatsApp', 'FaceBook', 'FaceTime', 'SnapChat', 'LinkedIn', 'PayPal',
  'GitHub', 'GitLab', 'OnlyFans', 'SoundCloud', 'StreamElements', 'StreamLabs', 'DoorDash', 'McDonald',
  'RedBull', 'PlayStation', 'GameBoy', 'GameCube', 'GamePass', 'SteamDeck', 'AirPods', 'MacBook', 'AliExpress', 'BitCoin', 'MasterCard',
  'GeForce', 'NVidia', 'OnePlus', 'PowerPoint', 'PhotoShop', 'AfterEffects', 'DeepSeek', 'DeepMind', 'JavaScript', 'TypeScript',
  'WordPress', 'FreeBSD', 'MySQL', 'DeepL', 'FireFox', 'BlueSky', 'LibreOffice', 'OpenOffice', 'OneDrive', 'DropBox',
  // Games
  'CSGO', 'PokemonGO', 'GTAV', 'GTAVI', 'DayZ', 'WarZone', 'FortNite', 'MineCraft', 'OverWatch', 'BattleField', 'StarCraft', 'WarCraft',
  'HearthStone', 'RimWorld', 'FaceIt', 'SpeedRun', 'SpeedRunner', 'RuneScape', 'EldenRing', 'GeoGuessr', 'BeamNG', 'TrackMania',
  // Products that end with an acronym. Whole names, not "anything ending in PC": wavePC is an emote.
  'macOS', 'iPadOS', 'watchOS', 'tvOS', 'visionOS', 'webOS', 'wearOS', 'steamOS', 'chromeOS', 'hyperOS', 'harmonyOS',
  'openAI', 'metaAI', 'characterAI', 'googleAI', 'geminiAI', 'mistralAI', 'chatGPT', 'autoGPT',
  'appleTV', 'googleTV', 'androidTV', 'fireTV', 'smartTV', 'youTubeTV', 'plutoTV', 'twitchTV', 'kickTV', 'lastFM',
  'restAPI', 'twitchAPI', 'kickAPI', 'youTubeAPI', 'discordAPI', 'steamVR', 'metaVR', 'psVR', 'gtaRP', 'fiveM', 'redM', 'eaFC', 'fifaFC',
  'liverpoolFC', 'chelseaFC', 'arsenalFC', 'barcelonaFC', 'bayernFC', 'portoFC',
  'touchID', 'faceID', 'appleID', 'steamID', 'userID', 'playerID', 'discordID', 'gamingPC', 'miniPC',
  // People
  'LeBron', 'DeBruyne', 'VanDijk', 'DiCaprio', 'McGregor', 'McLaren', 'DeRozan', 'DeNiro',
];

/** The edges of a word, for the rules below: to `\b` alone, the "Ç" of "ÇokGüzel" is a space. Latin only: an emote glued to Korean is still one. */
const WORD_START = String.raw`(?<![\u00C0-\u024F\u1E00-\u1EFF])\b`;
const WORD_END = String.raw`\b(?![\u00C0-\u024F\u1E00-\u1EFF])`;

/**
 * What a lowercase stem and a capital can be besides an emote, as a pattern without the
 * `i` flag (the composer splices it into a bigger one): a name of the list, or
 * "zuschauerInnen", which is how German writes both genders.
 */
function notAnEmote(): string {
  const anyCase = (name: string): string => name.replace(/[a-z]/gi, (c) => `[${c.toLowerCase()}${c.toUpperCase()}]`);
  return String.raw`(?:(?:${REAL_NAMES.map(anyCase).join('|')})(?:s|\d+)?|[a-z]{4,}Innen)\b`;
}

/**
 * An emote name typed as a word (pepeLaugh, catJam, PogChamp): a lowercase
 * stem of two letters or more then a capital, or a PascalCase emote family.
 * Shared with the composer, which keeps these out of what the engine reads.
 * The measurement behind the shape is in stripInlineEmoteNames.
 */
export const EMOTE_NAME_RE = new RegExp(
  String.raw`${WORD_START}(?:(?=[a-z]{2,}[A-Z])(?!${notAnEmote()}|${SHOUTED_END})[a-zA-Z][a-zA-Z0-9]*|(?:Pepe|Peepo|Pepo|Pepega|Pog|Pause|Feels|Weird|Okay|Monka|Widepeepo)[A-Z][a-zA-Z0-9]*|BibleThump|ResidentSleeper|NotLikeThis|WutFace|DansGame|SeemsGood|HeyGuys|KomodoHype|CoolCat|TriHard|BabyRage)${WORD_END}`,
  'g',
);

/** Games typed in one word with their number, long enough for LONG_SLUG_RE to take them for an emote. */
const SERIES =
  'counterstrike|cyberpunk|battlefield|callofduty|eurovision|residentevil|finalfantasy|modernwarfare|assassinscreed|reddeadredemption|streetfighter|mortalkombat|forzahorizon|grandtheftauto|' +
  'metalgearsolid|footballmanager|farmingsimulator|eurotrucksimulator|kingdomhearts|dragonquest|monsterhunter|teamfortress|horizonzerodawn|darkestdungeon';

/** A small word of 13 characters or more that carries a digit: an emote's name, unless it is one of SERIES ("cyberpunk2077"). */
const LONG_SLUG_RE = new RegExp(
  String.raw`${WORD_START}(?!(?:${SERIES})\d+\b)(?=\w{13})[a-z]{3,}[a-z0-9]*\d[a-z0-9]*${WORD_END}`,
  'g',
);
const SUFFIXED_EMOTE_RE = new RegExp(String.raw`${WORD_START}\w{2,}(?:kiss|pog|clap|hype)\d*${WORD_END}`, 'gi');

export interface ParsedContent {
  /** Readable text with placeholders (`:emote:`, `[link]`, `@user`). */
  plain: string;
  /** ONLY the human words, emotes / mentions / urls removed. What detection and the filters read. */
  realText: string;
  /** realText with each of `links` kept in place as a linkMark: what goes to the engine. */
  linked: string;
  /** What travels as a place in the sentence, as typed, in the order of its marks: links, and the @names inside it. */
  links: string[];
  /** The @mentions that lead the line, as typed, each once: who it is for. They stay in front of the translation. */
  mentions: string[];
  tokens: TextToken[];
}

interface Marker {
  start: number;
  end: number;
  token: TextToken;
  plain: string;
}

/**
 * Words of the line to keep as typed (keptWords.ts), marked like links. It runs before the emote
 * names are stripped: "gg bobTheBuilder" lost the name it was meant to keep.
 */
export type KeepWords = (text: string, links: readonly string[]) => { text: string; links: string[] };

export function parseChatContent(content: string, keep?: KeepWords): ParsedContent {
  const markers: Marker[] = [];

  for (const match of content.matchAll(EMOTE_RE)) {
    if (match.index === undefined) continue;
    const id = match[1] ?? '';
    const name = match[2] ?? '';
    markers.push({
      start: match.index,
      end: match.index + match[0].length,
      token: { kind: 'emote', id, name },
      plain: ` :${name}: `,
    });
  }

  for (const match of linksIn(content)) {
    if (match.index === undefined) continue;
    const href = trimLink(match[0]);
    if (overlaps(markers, match.index, match.index + href.length)) continue;
    markers.push({
      start: match.index,
      end: match.index + href.length,
      token: { kind: 'url', href },
      plain: ' [link] ',
    });
  }

  for (const match of content.matchAll(MENTION_RE)) {
    if (match.index === undefined) continue;
    const lead = match[1] ?? '';
    const user = match[2] ?? '';
    const absStart = match.index + lead.length;
    const absEnd = absStart + 1 + user.length; // '@' + user
    if (overlaps(markers, absStart, absEnd)) continue;
    markers.push({
      start: absStart,
      end: absEnd,
      token: { kind: 'mention', user: user.toLowerCase() },
      plain: ` @${user} `,
    });
  }

  markers.sort((a, b) => a.start - b.start);

  const tokens: TextToken[] = [];
  let cursor = 0;
  const plainParts: string[] = [];

  for (const m of markers) {
    if (m.start > cursor) {
      const slice = content.slice(cursor, m.start);
      tokens.push({ kind: 'text', value: slice });
      plainParts.push(slice);
    }
    tokens.push(m.token);
    plainParts.push(m.plain);
    cursor = m.end;
  }
  if (cursor < content.length) {
    const slice = content.slice(cursor);
    tokens.push({ kind: 'text', value: slice });
    plainParts.push(slice);
  }

  const plain = plainParts.join('').replace(/\s+/g, ' ').trim();
  const rawReal = tokens
    .filter((t): t is { kind: 'text'; value: string } => t.kind === 'text')
    .map((t) => t.value)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  // Strip inline emote names: tokens like "namedarumajankiss2", "LUL", "KEKW",
  // "peepoClap", "pepeLaugh" that are concatenated with real text. These are typically
  // camelCase/PascalCase with digits, or ALL-CAPS 3+ letter words that aren't real
  // words. We strip them to recover the translatable text underneath.
  const realText = stripInlineEmoteNames(rawReal);
  // "merci à @a et @b pour le raid", its names taken out, went to the engine as "merci à et pour le raid".
  const first = tokens.findIndex((t) => t.kind === 'url' || (t.kind === 'text' && /[\p{L}\p{N}]/u.test(t.value)));
  const typed = markers.map((m) => content.slice(m.start, m.end));
  const mentions = new Map<string, string>();
  const links: string[] = [];
  let marker = 0;
  const words = tokens.map((t, i): string => {
    if (t.kind === 'text') return t.value;
    const as = typed[marker++] ?? '';
    if (t.kind === 'mention' && (first < 0 || i < first)) {
      if (!mentions.has(t.user)) mentions.set(t.user, as);
      return ' ';
    }
    if (t.kind === 'emote') return ' ';
    // One entry a link, a repeat wearing the mark of the first: a second entry had no mark, and came back at the end.
    if (!links.includes(as)) links.push(as);
    // Nothing added around a mark: what touches the link touches it in the translation too.
    return linkMark(links.indexOf(as));
  });
  const joined = words.join('').replace(/\s+/g, ' ').trim();
  const kept = keep?.(joined, links);
  if (kept && kept.links.length > links.length) return { plain, realText, linked: stripInlineEmoteNames(kept.text), links: kept.links, mentions: [...mentions.values()], tokens };
  return { plain, realText, linked: links.length > 0 ? stripInlineEmoteNames(joined) : realText, links, mentions: [...mentions.values()], tokens };
}

const CAPS_EMOTE_RE = /\b[A-Z0-9]{2,}(LUL|KEK|JAM|HUG|LOVE|WAVE|DAB)\d*\b/g;

/** Emotes of that shape by their stem: never words, so removed from a shouted sentence too. */
const KNOWN_CAPS_EMOTE_RE =
  /\b(?:RAT|DUCK|FROG|PEPO|POG|KEK|LUL|SAD|DANK|GACHI|GIGA|MEGA|HYPER|EXTREME|TRIPLE|WIDE|VIBE|ALIEN|CHIPI|TOP)(?:LUL|KEK|JAM|HUG|LOVE|WAVE|DAB)\d*\b/g;

/** Chat shorthand and cheers: beside an emote they are no sentence ("GG WP", "LETS GO"). */
const SHOUTS = new Set([
  ...SLANG,
  'lets', 'go', 'goo', 'gooo', 'lfg', 'ggwp', 'gl', 'hf', 'lol', 'omg', 'omfg', 'wtf', 'wth', 'idk', 'idc', 'tbh', 'imo', 'rn', 'irl', 'smh', 'af',
  'btw', 'pls', 'plz', 'thx', 'ty', 'tysm', 'gn', 'gm', 'wb', 'brb', 'afk', 'nt', 'ns', 'mvp', 'rip', 'xd',
]);
// Slang that is also an ordinary word says there is a sentence.
for (const w of ['based', 'aware', 'unaware', 'cringe', 'nope', 'yep', 'ratio', 'clap']) SHOUTS.delete(w);

/**
 * A sentence in capitals: no lowercase letter, and two different capital words that are neither chat
 * shorthand nor maybe emotes. Capital, not only "no lowercase": Korean or Arabic has neither.
 * Read once the emotes typed with small letters are out: "THE MICROWAVE pepeLaugh" is shouted.
 */
function isShouted(text: string): boolean {
  if (/\p{Ll}/u.test(text)) return false;
  const words = withoutMarks(text).replace(CAPS_EMOTE_RE, ' ').match(/(?<!\p{L})\p{Lu}{2,}(?!\p{L})/gu) ?? [];
  const said = new Set(words.map((w) => w.toLowerCase()).filter((w) => !SHOUTS.has(w)));
  // "YEP CLAP" is two words and still only chat slang: one of them must be a word of a sentence.
  return said.size > 1 && [...said].some((w) => !SLANG.has(w));
}

/**
 * Strip words that look like emote names from extracted text.
 * Patterns:
 * - camelCase/PascalCase with digits (namedarumajankiss2, peepoClap, pepeLaugh)
 * - ALL-CAPS 3+ letters that aren't common words (KEKW, LULW, OMEGALUL)
 * - Words starting with lowercase then uppercase mid-word (catJam, monkaS)
 * Preserves real text around them.
 */
function stripInlineEmoteNames(text: string): string {
  return (
    text
      // Mixed-case emote names (pepeLaugh, catJam, peepoClap3, PogChamp, FeelsBadMan).
      //
      // This was every mixed-case word, and the brands it cost were the
      // sentence: "LeBron is the best player ever" reached the reader as "est
      // le meilleur joueur de tous les temps", "let's go to McDonald's" as
      // "allons à 's". Measured on two lists written before the rule, then on
      // two fresh ones it never saw: the old rule deleted 49 of 50 and 30 of 30
      // brand and person names (iPhone, YouTube, PlayStation, PayPal, a streamer handle). This
      // one deletes none, and still removes 50 of 50 and 23 of 29 emote names.
      // 7TV names start with a lowercase stem of two letters or more (iPhone and
      // eBay have one); PascalCase ones are taken by family. Kept, an emote name
      // is mangled by Google 44% of the time (peepoJoyeux), so the six that slip
      // through cost less than every brand did.
      .replace(EMOTE_NAME_RE, ' ')
      // A long all-lowercase slug, but only when it carries a digit.
      //
      // This used to be `[a-z]{3,}[a-z0-9]{10,}`: any lowercase word of 13
      // characters or more. Measured over 11583 words of the store listings it
      // destroyed completamente, almacenamiento, armazenamento, justifications,
      // communications, certifications, creditworthiness and conditionally, and
      // it caught exactly one emote name of thirteen, namedarumajankiss2, which
      // the suffix rule below already catches. Thirteen characters is an
      // ordinary word length in Spanish, Portuguese, Turkish, German, Finnish.
      .replace(LONG_SLUG_RE, ' ')
      // Known emote suffixes (common Kick/BTTV/7TV patterns).
      //
      // `ez` and `gg` were in this list and were pure damage. Turkish forms the
      // negative aorist with -mez, so etmez, istemez, gitmez, gerekmez and
      // gondermez were all deleted before translation, and Turkish is the second
      // most read of the localised listings. Spanish vez, Czech bez and kez went
      // the same way. All nine words this rule destroyed in that corpus came
      // from those two alternatives, and dropping them costs no emote: OMEGALUL
      // is still caught by `lul`.
      //
      // The suffixes split in two. kiss, pog, clap and hype end almost no word in
      // any of the 37 languages measured below, and keep the open rule, with a
      // two-letter stem so that Swedish skiss and French apogee survive.
      .replace(SUFFIXED_EMOTE_RE, ' ')
      // lul, kek, jam, hug, love, wave and dab are ordinary word endings, and the
      // open rule deleted them before translation. Measured on the 30000 most
      // frequent words of 37 languages (wordfreq), weighted by frequency: 23
      // words in 10000 of Romanian text, the -ul article (felul, copilul, rolul,
      // nivelul), 5 in Turkish (erkek), 5 in Latvian (-jam datives), 4 in
      // Hungarian (gyerekek), 2 to 3 in Indonesian, Malay, Slovenian,
      // Lithuanian and Portuguese (sejam, vejam). They now strip only when the
      // name is shouted in capitals, the way OMEGALUL and CATJAM are typed, or
      // when the stem is one of the emote families that wear these suffixes.
      .replace(/\b(pepe|peepo|widepeepo|monka|omega|cat|dog|blob)(lul|kek|jam|hug|love|wave|dab)\w*\b/gi, ' ')
      .replace(KNOWN_CAPS_EMOTE_RE, ' ')
      // In a sentence shouted whole, capitals say nothing: "ERKEK ARKADASI GELDI" is words.
      .replace(CAPS_EMOTE_RE, (m, _suffix, _at, line: string) => (isShouted(line) ? m : ' '))
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/**
 * The @mentions that lead a line, as typed, each once. They never go to the engine
 * (realText leaves them out), and they used to never come back either: with
 * "replace" display a reply lost who it answered. The translation now leads
 * with them.
 */
export function mentionsOf(content: string): string[] {
  return parseChatContent(content).mentions;
}

function overlaps(markers: Marker[], start: number, end: number): boolean {
  for (const m of markers) {
    if (start < m.end && end > m.start) return true;
  }
  return false;
}
