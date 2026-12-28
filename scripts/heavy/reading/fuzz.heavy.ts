/**
 * Random life of a chat over the real content script: lines, batches, trims, reused and redrawn
 * rows, deletions, replies, emotes, hidden tabs, channel changes, settings, slow or refusing
 * service. Each message carries a word of its own, so what a line shows can be told apart.
 *
 * Properties: nothing throws, no line holds two translations, what a line shows is of its own
 * words with its links and names intact, a deleted line holds nothing, no "…" stays, and every
 * line on screen ends translated or says why not. A failing episode is cut down to the shortest
 * list of operations that still fails.
 *
 *   READING_N=100000 READING_SEED=1 npx vitest run --config scripts/heavy/vitest.config.ts heavy/reading/fuzz
 */
import { expect, it } from 'vitest';
import { boot, list, rows, shown, shutdown, site, tick, type Sim } from './harness';

const N = Number(process.env.READING_N ?? 100_000);
const SEED = Number(process.env.READING_SEED ?? 20261228);
const PER_EPISODE = 250;

let seed = 0;
const rnd = (): number => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const int = (n: number): number => Math.floor(rnd() * n);
const pick = <T>(a: readonly T[]): T => a[int(a.length)]!;

const WORDS = 'hola amigo que tal estas partida quiero jugar contigo ayer pero vamos equipo gracias bueno merhaba nasılsın güzel oyun привет как дела спасибо مرحبا كيف الحال שלום ありがとう 今天 很好 안녕하세요 obrigado você jogo danke spiel heute'.split(' ');
const EMOTES = ['PeepoClap', 'LUL', 'KEKW', 'catJam', 'monkaS'];
const USERS = ['ana', 'bea', 'cai', 'dan', 'eve', 'fox_99', 'gus', 'hana'];

interface Msg {
  user: string;
  own: string;
  words: string[];
  link?: string;
  mention?: string;
  emotes: { at: number; name: string }[];
  reply?: { user: string; quoted: string };
  badge?: boolean;
}
type Op =
  | { k: 'say'; m: Msg[] }
  | { k: 'reuse'; i: number; m: Msg }
  | { k: 'redraw'; i: number }
  | { k: 'delete'; i: number }
  | { k: 'trim'; n: number }
  | { k: 'renumber' }
  | { k: 'hide'; v: boolean }
  | { k: 'scroll' }
  | { k: 'style'; v: 'below' | 'inline' | 'replace' }
  | { k: 'lang'; v: string }
  | { k: 'enabled'; v: boolean }
  | { k: 'channel'; to: string; reuse: boolean; m: Msg[] }
  | { k: 'hold'; v: boolean }
  | { k: 'trouble'; v: boolean }
  | { k: 'wait'; ms: number };

let serial = 0;
const code = (n: number): string => {
  let s = '';
  for (let i = 0; i < 4; i++, n = Math.floor(n / 20)) s += 'bcdfghjklmnpqrstvwxz'[n % 20];
  return `zq${s}`;
};
function message(): Msg {
  const words = Array.from({ length: 1 + int(8) }, () => pick(WORDS));
  return {
    user: pick(USERS),
    own: code(serial++),
    words,
    link: rnd() < 0.08 ? `https://example.org/p/${serial}?a=b_c` : undefined,
    mention: rnd() < 0.08 ? `@${pick(USERS)}` : undefined,
    emotes: rnd() < 0.25 ? Array.from({ length: 1 + int(3) }, () => ({ at: int(words.length + 1), name: pick(EMOTES) })) : [],
    reply: rnd() < 0.08 ? { user: pick(USERS), quoted: `${pick(WORDS)} ${pick(WORDS)} QUOTED` } : undefined,
    badge: rnd() < 0.3,
  };
}

function op(): Op {
  const r = rnd();
  if (r < 0.4) return { k: 'say', m: Array.from({ length: 1 + (rnd() < 0.1 ? int(40) : int(4)) }, message) };
  if (r < 0.48) return { k: 'reuse', i: int(60), m: message() };
  if (r < 0.52) return { k: 'redraw', i: int(60) };
  if (r < 0.58) return { k: 'delete', i: int(60) };
  if (r < 0.64) return { k: 'trim', n: 1 + int(20) };
  if (r < 0.66) return { k: 'renumber' };
  if (r < 0.69) return { k: 'hide', v: rnd() < 0.5 };
  if (r < 0.71) return { k: 'scroll' };
  if (r < 0.72) return { k: 'style', v: pick(['below', 'inline', 'replace'] as const) };
  if (r < 0.73) return { k: 'lang', v: pick(['fr', 'de', 'sv']) };
  if (r < 0.75) return { k: 'enabled', v: rnd() < 0.6 };
  if (r < 0.76) return { k: 'channel', to: pick(['uno', 'dos', 'tres']), reuse: rnd() < 0.5, m: Array.from({ length: 1 + int(10) }, message) };
  if (r < 0.79) return { k: 'hold', v: rnd() < 0.5 };
  if (r < 0.81) return { k: 'trouble', v: rnd() < 0.4 };
  return { k: 'wait', ms: int(8) };
}

const meta = new WeakMap<Element, { m: Msg; deleted: boolean }>();
/** How much was looked at, so that a clean run is not an empty one. */
const seen = { translated: 0, deletedRows: 0, links: 0, names: 0, replies: 0, between: 0 };

/** What must hold at any moment on a shown tab, not only once everything is quiet. */
function judgeNow(): string[] {
  const out: string[] = [];
  for (const r of rows()) {
    const held = meta.get(r);
    if (!held) continue;
    const got = shown(r);
    seen.between++;
    const say = (what: string): void => void out.push(`${what}: ${JSON.stringify(held.m)} shows ${JSON.stringify(got)}`);
    if (got.length > 1) say('at once, two translations');
    if (held.deleted && got.length) say('at once, deleted and still translated');
    if (!held.deleted && got.length && !got[0]!.toLowerCase().includes(held.m.own)) say('at once, translation of another message');
  }
  return out;
}
/** A space each side of a word, as both sites keep what the viewer typed. */
function draw(row: HTMLElement, m: Msg): void {
  const parts: (string | HTMLElement)[] = [];
  const all = [...(m.mention ? [m.mention] : []), ...m.words];
  site.fillRow(row, m.user, all[0]!);
  for (let i = 1; i <= all.length; i++) {
    for (const e of m.emotes) if (e.at === i - 1) parts.push(' ', site.emote(e.name));
    if (i < all.length) parts.push(` ${all[i]}`);
  }
  if (m.link) parts.push(' ', site.link(m.link));
  parts.push(` ${m.own}`);
  site.append(row, ...parts);
  if (m.badge) site.badge(row, 'Subscriber');
  if (m.reply) site.reply(row, m.reply.user, m.reply.quoted);
  meta.set(row, { m, deleted: false });
}
const make = (m: Msg): HTMLElement => {
  const row = site.newRow();
  draw(row, m);
  return row;
};

function apply(s: Sim, o: Op, state: { trouble: boolean }): void {
  const at = (i: number): HTMLElement | undefined => rows()[i % (rows().length || 1)];
  switch (o.k) {
    case 'say':
      list().append(...o.m.map(make));
      while (rows().length > 60) rows()[0]!.remove();
      return;
    case 'reuse': {
      const r = at(o.i);
      if (r) draw(r, o.m);
      return;
    }
    case 'redraw': {
      const r = at(o.i);
      if (r) r.setAttribute('data-index', String(o.i));
      return;
    }
    case 'delete': {
      const r = at(o.i);
      const held = r && meta.get(r);
      if (r && held && !held.deleted) {
        site.deleteRow(r);
        held.deleted = true;
      }
      return;
    }
    case 'trim':
      for (const r of rows().slice(0, o.n)) r.remove();
      return;
    case 'renumber':
      rows().forEach((r, i) => r.setAttribute('data-index', String(i + serial)));
      return;
    case 'hide':
      return s.hide(o.v);
    case 'scroll':
      list().dispatchEvent(new Event('scroll'));
      return;
    case 'style':
      return s.change({ displayStyle: o.v });
    case 'lang':
      return s.change({ targetLang: o.v as 'fr' });
    case 'enabled':
      return s.change({ enabled: o.v });
    case 'channel': {
      if (location.pathname === site.channelPath(o.to)) return;
      s.go(site.channelPath(o.to));
      const old = rows();
      if (o.reuse) o.m.forEach((m, i) => (old[i] ? draw(old[i], m) : list().append(make(m))));
      if (o.reuse) for (const r of old.slice(o.m.length)) r.remove();
      else list().replaceChildren(...o.m.map(make));
      return;
    }
    case 'hold':
      s.hold = o.v;
      if (!o.v) s.release();
      return;
    case 'trouble':
      state.trouble = o.v;
      return;
    case 'wait':
      return;
  }
}

/** What is wrong with the lines on screen, once everything has been answered and shown. */
function judge(s: Sim): string[] {
  const out: string[] = [];
  for (const r of rows()) {
    const held = meta.get(r);
    if (!held) continue;
    const { m, deleted } = held;
    const got = shown(r);
    const say = (what: string): void => void out.push(`${what}: ${JSON.stringify(m)} shows ${JSON.stringify(got)}`);
    if (got.length > 1) say('two translations');
    if (r.querySelector('.kt-loading')) say('"…" stays');
    if (deleted) {
      seen.deletedRows++;
      if (got.length) say('deleted and still translated');
      continue;
    }
    const why = r.querySelector('[title^="Not translated"]');
    if (!got.length) {
      if (!why && !r.querySelector('.kt-error')) say('neither translated nor explained');
      continue;
    }
    const t = got[0]!;
    seen.translated++;
    if (m.link) seen.links++;
    if (m.mention) seen.names++;
    if (m.reply) seen.replies++;
    if (!t.toLowerCase().includes(m.own)) say('not of its own words');
    if ((t.match(/zq[b-z]{4}/gi) ?? []).length !== 1) say('words of another line, or said twice');
    if (m.link && t.split(m.link).length !== 2) say('link lost or doubled');
    if (m.mention && !t.includes(m.mention)) say('name lost');
    if (/QUOTED/i.test(t)) say('the quoted line was translated with the reply');
    if (/PeepoClap|catJam|monkaS/.test(t)) say('emote name in the translation');
  }
  for (const a of s.asks) if (/QUOTED|Subscriber|10:16/.test(a.text)) out.push(`sent what is not the message: ${a.text}`);
  return out;
}

async function episode(ops: Op[]): Promise<string[]> {
  const errors: string[] = [];
  const onError = (e: unknown): void => void errors.push(`threw: ${String((e as ErrorEvent).error ?? (e as Error).stack ?? e)}`);
  process.on('unhandledRejection', onError);
  window.addEventListener('error', onError);
  const s = await boot({ path: site.channelPath('uno') });
  const state = { trouble: false };
  s.outcome = () => (state.trouble && rnd() < 0.5 ? (rnd() < 0.5 ? 'saturated' : 'channel_budget') : 'ok');
  const early = new Set<string>();
  let away = false;
  for (const o of ops) {
    apply(s, o, state);
    await tick(o.k === 'wait' ? o.ms : 0);
    if (o.k === 'channel') await tick(520);
    if (o.k === 'hide') away = o.v;
    // Hidden, the lines are caught up with when the tab is shown.
    if (away) continue;
    for (const w of judgeNow()) {
      const kind = w.split(':')[0]!;
      if (![...early].some((e) => e.startsWith(kind))) early.add(w);
    }
  }
  state.trouble = false;
  s.hold = false;
  s.release();
  s.hide(false);
  s.change({ enabled: true });
  // A chat switched on while its tab was hidden is looked for again every 2 s.
  await tick(2200);
  list().dispatchEvent(new Event('scroll'));
  await tick(950);
  const wrong = [...early, ...judge(s), ...errors];
  await shutdown();
  process.off('unhandledRejection', onError);
  window.removeEventListener('error', onError);
  return wrong;
}

/** Delta debugging: drop blocks of operations for as long as the same kind of failure stays. */
async function shortest(ops: Op[], kind: string): Promise<{ ops: Op[]; wrong: string[] }> {
  const fails = async (o: Op[]) => (await episode(o)).filter((w) => w.startsWith(kind));
  let best = ops;
  let wrong = await fails(best);
  let tries = 0;
  for (let size = Math.floor(best.length / 2); size >= 1 && tries < 150; size = Math.floor(size / 2)) {
    for (let i = 0; i < best.length && tries < 150; ) {
      const cut = [...best.slice(0, i), ...best.slice(i + size)];
      tries++;
      const w = await fails(cut);
      if (w.length) [best, wrong] = [cut, w];
      else i += size;
    }
  }
  return { ops: best, wrong };
}

it(`random chats, ${N} messages, seed ${SEED}`, async () => {
  const found = new Map<string, { seed: number; count: number; ops: Op[] }>();
  let messages = 0;
  let operations = 0;
  let slowest = 0;
  for (let e = 0; messages < N; e++) {
    seed = SEED + e * 7919;
    const ops: Op[] = [];
    let here = 0;
    while (here < PER_EPISODE) {
      const o = op();
      ops.push(o);
      here += o.k === 'say' || o.k === 'channel' ? o.m.length : o.k === 'reuse' ? 1 : 0;
    }
    messages += here;
    operations += ops.length;
    const t0 = performance.now();
    const wrong = await episode(ops);
    slowest = Math.max(slowest, performance.now() - t0);
    for (const w of wrong) {
      const kind = w.split(':')[0]!;
      const held = found.get(kind);
      if (held) held.count++;
      else {
        found.set(kind, { seed: SEED + e * 7919, count: 1, ops });
        process.stdout.write(`first ${kind} (seed ${SEED + e * 7919}): ${w.slice(0, 700)}\n`);
      }
    }
    if (e % 40 === 0) process.stdout.write(`episode ${e}: ${messages} messages, ${[...found].map(([k, v]) => `${k} x${v.count}`).join(', ') || 'clean'}\n`);
  }
  process.stdout.write(`LOOKED AT ${JSON.stringify(seen)}\n`);
  process.stdout.write(`TOTAL ${messages} messages, ${operations} operations, slowest episode ${slowest.toFixed(0)} ms\n`);
  for (const [kind, f] of found) {
    const small = await shortest(f.ops, kind);
    process.stdout.write(`FAIL ${kind} x${f.count} (seed ${f.seed})\n${small.wrong.slice(0, 3).join('\n')}\nSHORTEST ${JSON.stringify(small.ops)}\n`);
  }
  expect([...found.keys()]).toEqual([]);
});
