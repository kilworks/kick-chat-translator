/**
 * Links in a chat line: found, kept out of what a translation engine may rewrite, and
 * put back exactly as typed.
 *
 * Measured on the free Google endpoint (2026-12-24, tl=fr and es): a link written
 * without https came back changed, `www.example.com/path` as `www.exemple.com/chemin`,
 * `x.com/someone` as `x.com/alguien`, `lemonde.fr` as `limonde.fr`. The links the
 * parser knew were taken out of the line instead, and the sentence lost them:
 * "go to www.example.com/path for the giveaway" reached the reader as "allez pour le
 * cadeau", "my discord is discord.gg/abcd come" as "ma discorde est venue".
 */

/** Scripts written without spaces, their punctuation included (scx), and Korean, which glues its particles on. */
const GLUED = String.raw`\p{scx=Han}\p{scx=Hiragana}\p{scx=Katakana}\p{scx=Hangul}\p{scx=Thai}\p{scx=Lao}\p{scx=Khmer}\p{scx=Myanmar}`;

/**
 * What a link is made of after its name. It stops at those scripts and at full-width
 * punctuation: the path of `x.com/aを見てください` ran to the next space, and the sentence
 * was never translated.
 */
const IN_LINK = String.raw`[^\s<>"'${GLUED}\uFF01-\uFF0F\uFF1A-\uFF20\uFF3B-\uFF40\uFF5B-\uFF65]`;

/**
 * After https:// or www. the address may itself hold those scripts, and goes on to the
 * space then: a part of the path (`https://ko.wikipedia.org/wiki/한국어`), or the name
 * (`https://日本語.jp`, `https://例え.中国`). Cut there, its end went to an engine as words.
 */
const FULL_LINK = String.raw`\b(?:https?://|www\.)(?:(?:[a-z0-9-]+\.|[${GLUED}0-9-]+\.)*${IN_LINK}+(?:(?<=[/=_])[^\s<>"']+)?|[^\s<>"']+)`;

/**
 * Bare domains too (`www.nordtvs.com`, `Eldorado.gg`, `discord.gg/xyz`): measured on
 * live chat they reached the engine, which has nothing to translate in them. A short
 * list of endings, not any dot: "ok.so" or "e.g." must stay words. With subdomains:
 * left out, `clips.twitch.tv/x` sent "clips." to be translated. With a subdomain, an
 * ending that is also a word (me, be, gg) counts only before a path, and the country
 * endings that are words (de, es, it, at) count only before a path: "look.at this" is a
 * sentence. A link found where a word was meant is no loss here: it reaches the reader
 * as typed. Any name with a path is a link (`x.com/someone`, `t.me/group`,
 * `example.co.uk/rules`), and so are the country endings in the open list, which chat
 * hardly writes as a word glued after a dot. Left out of it because they are words:
 * eu (Portuguese "I"), ca, fi, ch, at. `fr` stays in for `lemonde.fr`, which came back
 * as `limonde.fr`: "crazy.fr" with no space then keeps its "fr" as typed.
 */
export const LINK_RE = new RegExp(
  String.raw`${FULL_LINK}|\b(?:[a-z0-9-]+\.){1,4}[a-z0-9-]{2,}\.(?:(?:com|tv|net|org|pl|br|xyz|app)\b(?:/${IN_LINK}*)?|(?:gg|io|be|ly|me|link)/${IN_LINK}+)|\b[a-z0-9-]{2,}\.(?:com|gg|tv|net|org|io|be|ly|me|pl|br|bet|xyz|app|link)\b(?:/${IN_LINK}*)?|\b[a-z0-9-]{2,}(?:\.[a-z0-9-]{2,}){0,3}\.(?:fr|uk|ru|jp|kr|cn|nl|ua|mx|tr|gr|cz|sk|ro|hu|dk|vn|ph)\b(?:/${IN_LINK}*)?|\b[a-z0-9-]+(?:\.[a-z0-9-]+){0,3}\.[a-z]{2,6}/${IN_LINK}+|\bx\.com\b`,
  'giu',
);

/** The words of a line alone, for what reads its language: a link says nothing of it. */
export function withoutLinks(text: string): string {
  const words = text.replace(LINK_RE, ' ');
  return words === text ? text : words.replace(/\s+/g, ' ').trim();
}

/**
 * A link's place in a line while the content script reworks the words around it
 * (capitals lowered, abbreviations spelled out): two private-use characters that no
 * rule there reads as a letter, a symbol or an emoji, with the link's index between.
 */
export function linkMark(i: number): string {
  return `\uE000KTURL${markLetters(i)}\uE001`;
}

/**
 * The index in capital letters, A to Z then AZ, BZ...: a digit in the mark would collapse
 * with a typed number in the word dedup of trimForEngine, which keeps letters and digits
 * and folds doubled characters. Capitals, because a line typed in capitals must still
 * read as one to lowerShouted; it lowers the mark too, and putLinksBack ignores case.
 */
function markLetters(i: number): string {
  return String.fromCharCode(65 + (i % 26)) + (i >= 26 ? markLetters(Math.floor(i / 26) - 1) : '');
}

const MARK = /\uE000KTURL([A-Z]+)\uE001/gi;

/** The words around the marks, for what counts words in capitals: a mark is letters too. */
export const withoutMarks = (text: string): string => text.replace(MARK, ' ');

/** The links back in the places linkMark kept for them. A mark the rework dropped drops its link. */
export function putLinksBack(text: string, links: readonly string[]): string {
  if (links.length === 0) return text;
  const byMark = new Map(links.map((l, i) => [markLetters(i), l]));
  return text.replace(MARK, (_, m: string) => byMark.get(m.toUpperCase()) ?? '');
}

const EDGE_MARKS = /^((?:\uE000KTURL[A-Z]+\uE001\s*)*)(.*?)((?:\s*\uE000KTURL[A-Z]+\uE001)*)$/isu;

/** `trim` on a line with marks in it: once whole, then on the words between the marks at its ends, which hid them from it. */
export function trimAroundMarks(text: string, trim: (words: string) => string): string {
  const [, lead = '', words = '', tail = ''] = EDGE_MARKS.exec(trim(text)) ?? [];
  return `${lead}${trim(words)}${tail}`;
}

/** The answer to the words of `line` alone, with its links back: the one it began with first, the others after. */
export function linksAround(answer: string, line: string): string {
  const links = line.match(LINK_RE) ?? [];
  const lead = links[0] !== undefined && line.trimStart().startsWith(links[0]) ? links.splice(0, 1) : [];
  return [...lead, answer, ...links].join(' ');
}

const PLACEHOLDER = /⟦\s*(\d+)\s*⟧/g;
const BRACKET = /[⟦⟧]/;

/**
 * The text for an engine, each link swapped for a placeholder `⟦n⟧`, the form names
 * already travel in (glossary.ts protectNames). Numbered after any placeholder the line
 * carries, so a name and a link never share one. 40 of 40 survived on the endpoint, in
 * five languages. A line with brackets of its own goes without its links, which
 * unmaskLinks then adds at the end: links never reach an engine (PRIVACY.md).
 */
export function maskLinks(text: string): { text: string; links: { mark: number; link: string }[] } {
  if (BRACKET.test(text.replace(PLACEHOLDER, ''))) {
    // No placeholder can be told from the reader's brackets: the links stay home and
    // follow the translation, as they did when the parser took every link out.
    const links: { mark: number; link: string }[] = [];
    for (const link of text.match(LINK_RE) ?? []) links.push({ mark: -1, link });
    return { text: withoutLinks(text), links };
  }
  let next = Math.max(0, ...[...text.matchAll(PLACEHOLDER)].map((m) => Number(m[1]))) + 1;
  const links: { mark: number; link: string }[] = [];
  const masked = text.replace(LINK_RE, (link) => {
    links.push({ mark: next, link });
    return `⟦${next++}⟧`;
  });
  return { text: masked, links };
}

/**
 * The links back in the engine's answer, as typed. One whose placeholder the engine
 * dropped goes at the end: the reader still gets the link, never a rewritten one.
 */
export function unmaskLinks(translated: string, links: readonly { mark: number; link: string }[]): string {
  if (links.length === 0) return translated;
  const placed = new Set<number>();
  const byMark = new Map(links.map((l) => [l.mark, l.link]));
  const out = translated.replace(PLACEHOLDER, (whole, n: string) => {
    const link = byMark.get(Number(n));
    if (link === undefined) return whole;
    placed.add(Number(n));
    return link;
  });
  const missing = links.filter((l) => !placed.has(l.mark)).map((l) => l.link);
  // A bracket the engine pulled away from its number is ours or a name's, never the
  // reader's (maskLinks sends no line with brackets of its own): only whole ones stay.
  const clean = missing.length > 0 && links.some((l) => l.mark > 0) ? out.replace(/⟦\s*\d+\s*⟧|⟦\s*\d*\s*|\s*⟧/g, (m) => (/^⟦\s*\d+\s*⟧$/.test(m) ? m : '')) : out;
  return missing.length > 0 ? `${clean} ${missing.join(' ')}` : out;
}
