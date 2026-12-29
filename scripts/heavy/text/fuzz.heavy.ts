/**
 * Random chat lines through the real pipeline, against what must hold for any of them.
 *   FUZZ_N lines (default 100000), FUZZ_SEED, FUZZ_SHARD "i/n", FUZZ_OUT file for failures.
 */
import { writeFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { bus, fresh, run } from './harness';
import type { Settings } from '~/shared/settings';

const N = Number(process.env.FUZZ_N ?? 100_000);
const SEED = Number(process.env.FUZZ_SEED ?? 20261228);
const [SHARD, SHARDS] = (process.env.FUZZ_SHARD ?? '0/1').split('/').map(Number) as [number, number];

let state = 0;
const seed = (s: number) => { state = s >>> 0 || 1; };
/** mulberry32 */
const rnd = () => {
  state = (state + 0x6d2b79f5) >>> 0;
  let t = state;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (n: number) => Math.floor(rnd() * n);
const pick = <T>(a: readonly T[]) => a[int(a.length)]!;
const many = (alphabet: string, lo: number, hi: number) => Array.from({ length: lo + int(hi - lo + 1) }, () => alphabet[int(alphabet.length)]).join('');

/** Ordinary words no rule may drop: three letters or more that differ, no slang, no laughter, no emote shape. */
const SAFE = 'tomorrow keyboard window garden mountain letter school because people planet orange stream winner amazing question morning evening player bonjour demain fenêtre jardin mañana ventana jugador Fenster morgen Spieler завтра окно игрок деревня أصدقائي لعبة 天气很好 ゲーム 사람들 iPhone YouTube macOS PayPal'.split(' ');
const PHRASES = ['how are you', 'no me digas', 'ça va bien', 'ich weiß nicht', 'я не знаю', 'that was insane', 'pourquoi tu fais ça', 'que pasa amigo'];
const EMOJI = ['😂', '🔥', '❤️', '👨‍👩‍👧', '🏳️‍🌈', '1️⃣', '👍🏽', '🇫🇷', '💀', '🤣'];
const NOISE = ['kkkk', 'jajaja', 'lol', 'xd', 'ㅋㅋ', 'wkwk', 'mdr', 'ахах', 'haha', '555', 'gg', 'KEKW', 'poggers', 'LUL', 'peepoHappy', 'catJAM', 'monkaS', 'sooooo', 'NOOOOO', 'letsGOOOO'];
const PUNCT = [',', '.', '!', '?', '...', ':', ';', '-', '\u2014', '(', ')', '«', '»', '"', "'", '¿', '¡', '，', '。', '！', '？', '؟', '،'];
const HTML = ['<img src=x onerror=alert(1)>', '<b>', '</script>', '&amp;', '&#39;', '<a href=//evil>x</a>', '"><svg>'];
const CTRL = ['\u0000', '\u0007', '\u001b', '\u007f', '\u0085', '​', '‌', '‍', '‮', '‭', '⁦', '⁩', '﻿', '­', 'ㅤ', '\ud800', '\udc00', '￿', '\u{E0000}', '͏'];
const ODD = ['⟦', '⟧', '⟦1⟧', '⟦ 2 ⟧', '', 'KTURLC', '', '$&', '$$', '\\', '[', ']', '{', '}', '[emote:1:abc]', '%s', '%', '*', '|', '^'];

const alnum = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
function link(): string {
  const label = () => many('abcdefghijklmnopqrstuvwxyz0123456789', 3, 9).replace(/^\d/, 'a');
  const tld = pick(['com', 'gg', 'tv', 'net', 'org', 'io', 'me', 'be', 'ly', 'link', 'app', 'xyz', 'co', 'fr', 'uk', 'de', 'ru', 'br', 'live', 'dev', 'bet']);
  const host = `${rnd() < 0.3 ? `${label()}.` : ''}${label()}.${tld}`;
  const needsPath = ['co', 'de', 'live', 'dev'].includes(tld);
  const path = needsPath || rnd() < 0.6 ? `/${many(`${alnum}_-`, 1, 8)}${rnd() < 0.3 ? `/${many(alnum, 1, 6)}` : ''}${rnd() < 0.3 ? `?${many('abc', 1, 3)}=${many(alnum, 1, 6)}` : ''}${rnd() < 0.1 ? `&t=${int(999)}` : ''}${rnd() < 0.1 ? `#${many(alnum, 1, 5)}` : ''}` : '';
  switch (int(5)) {
    case 0: return `https://${host}${path}`;
    case 1: return `http://${host}${path}`;
    case 2: return `www.${host}${path}`;
    case 3: return `${label()}@${label()}.${tld}`;
    // "bien.hecho.gg" is read as words, its "bien." sent (emoteParser.test.ts): behind a subdomain, .gg, .me and .be get a path here.
    default: return `${host}${path || (/\..+\.(?:gg|me|be)$/.test(host) ? '/x' : '')}`;
  }
}
const mention = () => `@${many('abcdefghijklmnopqrstuvwxyz', 1, 1)}${many('abcdefghijklmnopqrstuvwxyzABCDEFGH0123456789_', 1, 14)}`;

interface Token { s: string; kind: 'safe' | 'link' | 'mention' | 'other' | 'wrapped'; link?: string }
function token(): Token {
  const r = rnd();
  if (r < 0.34) return { s: pick(SAFE), kind: 'safe' };
  if (r < 0.42) return { s: pick(PHRASES), kind: 'other' };
  if (r < 0.51) return { s: link(), kind: 'link' };
  if (r < 0.515) { const l = link(); const [a, b] = pick([['(', ')'], ['"', '"'], ['', ','], ['', '.'], ['', '!!!'], ['', '?'], ['', '。'], ['«', '»'], ['[', ']'], ['', ':']] as const); return { s: `${a}${l}${b}`, kind: 'wrapped', link: l }; }
  if (r < 0.59) return { s: mention(), kind: 'mention' };
  if (r < 0.66) return { s: pick(EMOJI).repeat(1 + int(3)), kind: 'other' };
  if (r < 0.72) return { s: pick(NOISE), kind: 'other' };
  if (r < 0.77) return { s: String(int(100000)), kind: 'other' };
  if (r < 0.82) return { s: pick(PUNCT), kind: 'other' };
  if (r < 0.85) return { s: pick(HTML), kind: 'other' };
  if (r < 0.89) return { s: pick(CTRL) + (rnd() < 0.5 ? pick(SAFE) : ''), kind: 'other' };
  if (r < 0.92) return { s: pick(ODD), kind: 'other' };
  if (r < 0.95) return { s: Array.from({ length: 1 + int(12) }, () => String.fromCodePoint(32 + int(rnd() < 0.5 ? 0x3000 : 0x20000))).join(''), kind: 'other' };
  if (r < 0.97) return { s: pick(SAFE).repeat(2 + int(40)), kind: 'other' };
  if (r < 0.98) return { s: (pick(PHRASES) + ' ').repeat(2 + int(30)).trim(), kind: 'other' };
  return { s: many('asdfghjkl.,:/@-_()[]', 1, 60), kind: 'other' };
}

type Engine = 'faithful' | 'drop' | 'space' | 'reorder' | 'glue' | 'half' | 'fail';
const ENGINES: Record<Engine, (t: string) => string | null> = {
  fail: () => null,
  faithful: (t) => `QJ ${t}`,
  drop: (t) => `QJ ${t.replace(/⟦\d+⟧/g, '')}`,
  space: (t) => `QJ ${t.replace(/⟦(\d+)⟧/g, '⟦ $1 ⟧')}`,
  reorder: (t) => `QJ ${t.split(' ').reverse().join(' ')}`,
  glue: (t) => `QJ ${t.replace(/ (⟦\d+⟧)/g, '$1').replace(/(⟦\d+⟧) /g, '$1')}`,
  half: (t) => `QJ ${t.replace(/⟦(\d+)⟧/, '⟦$1')}`,
};

interface Case { tokens: Token[]; engine: Engine; over: Partial<Settings> }
const TARGETS = ['en', 'fr', 'es', 'de', 'ru', 'ja', 'ar', 'zh', 'pt-br', 'ko'];
function makeCase(): Case {
  const tokens = Array.from({ length: 1 + int(rnd() < 0.05 ? 60 : 9) }, token);
  const over: Partial<Settings> = { targetLang: pick(TARGETS) };
  if (rnd() < 0.1) over.glossary = ['garden->jardinet', 'QJ->QJ', 'com->zz'];
  if (rnd() < 0.1) over.ignoreEnglish = !0;
  if (rnd() < 0.1) over.displayStyle = pick(['inline', 'replace', 'below'] as const);
  return { tokens, engine: rnd() < 0.55 ? 'faithful' : pick(['drop', 'space', 'reorder', 'glue', 'half', 'fail'] as const), over };
}
const textOf = (c: Case) => c.tokens.map((t) => t.s).join(' ');
const count = (hay: string, needle: string) => (needle ? hay.split(needle).length - 1 : 0);

/** The first property the line breaks, or undefined. */
async function check(c: Case): Promise<{ rule: string; detail: string } | undefined> {
  const text = textOf(c);
  if (text.length > 4000) return undefined;
  const pipeline = fresh(c.over);
  bus.engine = ENGINES[c.engine];
  try {
    const out = await run(pipeline, text, { keep: true, reread: text.length % 7 === 0 });
    const shape = (l: string) => (l.startsWith('http') ? 'scheme' : l.startsWith('www.') ? 'www' : l.includes('@') ? 'mail' : `bare${/^[^/?#]+\.[^/?#]+\./.test(l) ? '-sub' : ''}${/[/?#]/.test(l) ? '-path' : ''}.${/\.([a-z]+)(?=$|[/?#:])/.exec(l)?.[1]}`);
    const fail = (rule: string, detail: unknown) => {
      const d = detail as { l?: string };
      return { rule: d && typeof d === 'object' && d.l ? `${rule} [${shape(d.l)}]` : rule, detail: JSON.stringify(detail) };
    };
    try {
      if (out.ms > 500) return fail('time', Math.round(out.ms));
      if (out.translations > 1) return fail('duplicated translation', out.translations);
      if (out.original !== text) return fail('original changed', out.original);
      if (out.line.querySelector('img, script, a, b, svg:not(.kt-flag):not([class])')) return fail('markup built', out.line.innerHTML);
      if (out.errors > 1) return fail('error shown twice', out.errors);
      if (!out.translations && !out.reason && !out.errors && out.read !== '') return fail('lost without a reason', { sent: out.sent });
      const links = c.tokens.filter((t) => t.kind === 'link' || t.kind === 'wrapped').map((t) => t.link ?? t.s);
      const mentions = c.tokens.filter((t) => t.kind === 'mention').map((t) => t.s);
      const odd = /[⟦⟧]|KTURL/.test(text);
      // Brackets typed by the chatter keep links out of the line and after it: still never sent.
      for (const s of out.sent) {
        for (const l of links) if (s.includes(l)) return fail('link sent to the engine', { l, s });
        if (/https?:\/\/|www\./i.test(s)) return fail('address sent to the engine', s);
        for (const m of mentions) if (s.includes(m)) return fail('name sent to the engine', { m, s });
      }
      const shown = out.shown;
      if (shown !== undefined) {
        const glossary = c.over.glossary !== undefined;
        for (const l of links) if (!shown.includes(l)) return fail('link missing from the translation', { l, shown, sent: out.sent });
        for (const m of mentions) if (!shown.toLowerCase().includes(m.toLowerCase())) return fail('name missing from the translation', { m, shown, sent: out.sent });
        if (!odd && /[⟦⟧]|KTURL/.test(shown)) return fail('placeholder shown', shown);
        if (!glossary) for (const l of links) if (count(shown, l) > count(text, l)) return fail('link duplicated', { l, shown });
      }
      if (out.sent.length) {
        const sent = out.sent[0]!.toLowerCase();
        for (const t of c.tokens) {
          if (t.kind !== 'safe') continue;
          if (!sent.includes(t.s.toLowerCase())) return fail('word lost on the way to the engine', { word: t.s, sent: out.sent[0] });
        }
        if (c.engine === 'faithful' && shown !== undefined && !c.over.glossary) {
          const low = shown.toLowerCase();
          for (const t of c.tokens) if (t.kind === 'safe' && !low.includes(t.s.toLowerCase())) return fail('word lost in the translation', { word: t.s, shown });
          for (const t of c.tokens) if (t.kind === 'safe' && count(low, t.s.toLowerCase()) > count(text.toLowerCase(), t.s.toLowerCase())) return fail('word duplicated', { word: t.s, shown });
        }
      }
      return undefined;
    } finally {
      out.line.remove();
    }
  } catch (e) {
    document.body.innerHTML = '';
    return { rule: 'exception', detail: String((e as Error).stack ?? e).slice(0, 600) };
  }
}

/** Drop tokens, then characters of the odd ones, while the same rule still breaks. */
async function shrink(c: Case, rule: string): Promise<Case> {
  let best = c;
  for (let again = true; again; ) {
    again = false;
    for (let i = 0; i < best.tokens.length && best.tokens.length > 1; i++) {
      const next = { ...best, tokens: best.tokens.filter((_, j) => j !== i) };
      if ((await check(next))?.rule === rule) { best = next; again = true; i--; }
    }
    if (best.engine !== 'faithful' && (await check({ ...best, engine: 'faithful' }))?.rule === rule) { best = { ...best, engine: 'faithful' }; again = true; }
    for (const k of Object.keys(best.over)) {
      if (k === 'targetLang') continue;
      const over = { ...best.over }; delete over[k as keyof Settings];
      if ((await check({ ...best, over }))?.rule === rule) { best = { ...best, over }; again = true; }
    }
  }
  return best;
}

it(`${N} random lines (seed ${SEED}, shard ${SHARD}/${SHARDS})`, async () => {
  const failures = new Map<string, { n: number; text: string; detail: string; engine: string; over: unknown; index: number; len: number }>();
  const counts = new Map<string, number>();
  let done = 0, sent = 0;
  for (let i = SHARD; i < N; i += SHARDS) {
    seed(SEED + i * 7919);
    const c = makeCase();
    const f = await check(c);
    done++;
    if (bus.sent.length) sent++;
    if (f) {
      counts.set(f.rule, (counts.get(f.rule) ?? 0) + 1);
      const small = await shrink(c, f.rule);
      const again = (await check(small)) ?? f;
      const text = textOf(small);
      const held = failures.get(f.rule);
      const more = failures.get(`${f.rule} #2`);
      const entry = { n: 0, text, detail: again.detail, engine: small.engine, over: small.over, index: i, len: text.length };
      if (!held || entry.len < held.len) { failures.set(f.rule, entry); if (held && held.text !== text) failures.set(`${f.rule} #2`, held); }
      else if (held.text !== text && (!more || entry.len < more.len)) failures.set(`${f.rule} #2`, entry);
    }
  }
  const report = { seed: SEED, shard: `${SHARD}/${SHARDS}`, lines: done, linesSent: sent, counts: Object.fromEntries(counts), failures: Object.fromEntries(failures) };
  writeFileSync(process.env.FUZZ_OUT ?? '/dev/null', JSON.stringify(report, null, 1));
  expect([done, Object.fromEntries(counts)]).toEqual([done, {}]);
});
