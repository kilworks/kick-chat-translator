/**
 * A fast Japanese chat, on a simulated clock, over the real content script and the real worker with
 * the settings of a new install and a simulated translator. Kick and Twitch keep only the last rows
 * in the page: what leaves before its translation is lost. Counts those lines, and how long the
 * others waited.
 *
 *   npx vitest run --config scripts/heavy/vitest.config.ts heavy/fast
 *
 * FAST_RATES (lines a second), FAST_MINUTES, FAST_WINDOW (rows kept), FAST_SEED, FAST_LATENCY
 * (slowest answer of the translator, in ms), FAST_TROUBLE (seconds it refuses / every so many).
 * With --execArgv=--expose-gc it also reads the memory every 15 minutes, for a long session.
 * On Kick only: Twitch's rows are watched one by one, and happy-dom never lets go of a watched row,
 * where a browser does. Past ten minutes or so, Twitch runs out of memory here.
 */
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { db, loadWorker, net, TAB } from '../network/net';
import * as site from '../endurance/site';
import type { RuntimeMessage, RuntimeResponse } from '~/shared/messages';

vi.mock('idb-keyval', () => import('../network/idb'));
vi.mock('~/background/updateChecker', () => ({ installUpdateCheck: () => undefined, getUpdateStatus: () => Promise.resolve({}) }));
vi.stubGlobal('IDBKeyRange', { bound: (lower: string, upper: string) => ({ lower, upper }) });

/** Not 30: past 800 lines a minute the ceiling on lines cuts on purpose, and Google's tolerance above it is unknown. */
const RATES = (process.env.FAST_RATES ?? '3,5,8,12,20').split(',').map(Number);
const MINUTES = Number(process.env.FAST_MINUTES ?? 6);
const WINDOW = Number(process.env.FAST_WINDOW ?? 27);
const SEED = Number(process.env.FAST_SEED ?? 1);
/** Minutes between two readings of the memory, when the garbage collector can be called (--execArgv=--expose-gc). */
const HEAP_EVERY_MIN = 15;
const LATENCY = Number(process.env.FAST_LATENCY ?? 350);
/** "5/60": the translator refuses everything for the last 5 s of every 60. */
const [TROUBLE, EVERY] = (process.env.FAST_TROUBLE ?? '0/60').split('/').map(Number) as [number, number];

/** mulberry32, one for the chat and one for the translator: two builds see the same lines at the same time. */
const draw = (seed: number) => (): number => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
let rnd = draw(SEED);
let late = draw(SEED + 1);
const pick = <T>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!;

const WHO = ['今日の配信', 'さっきの試合', 'この曲', 'あの敵', '新しいマップ', 'みんなのコメント', '次のゲーム', 'その装備', '最後の場面', '昨日の話', 'うちの猫', 'この声'];
const HOW = ['本当に', 'めっちゃ', 'ちょっと', 'やっぱり', '思ったより', 'かなり', '意外と', '毎回', 'もう', 'たぶん'];
const WHAT = ['面白いですね', '難しそう', '好きだわ', '強すぎる', '怖かった', '楽しみです', '見たことない', '疲れたよね', '上手くなってる', 'わからない', '懐かしいなあ', '最高でした'];
const COMMON = ['おはよう', 'こんばんは', 'かわいい', 'すごい', 'ナイス', 'お疲れ様です', 'それな', 'やばい', 'おめでとう'];
const NOISE = ['草', 'wwwww', '888888', '😂😂😂'];
const line = (): string => {
  const r = rnd();
  return r < 0.1 ? pick(NOISE) : r < 0.25 ? pick(COMMON) : `${pick(WHO)}${pick(HOW)}${pick(WHAT)}${1 + Math.floor(rnd() * 9999)}回目`;
};

const TR = '.kt-translation, .kt-translation-inline, .kt-translation-replace';
const median = (a: number[], q: number): number => a.sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(q * a.length))] ?? 0;

beforeEach(() => {
  rnd = draw(SEED);
  late = draw(SEED + 1);
  net.reset();
  db.clear();
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  vi.setSystemTime(new Date('2026-12-28T20:00:00Z'));
});
afterEach(() => void vi.useRealTimers());

/** happy-dom keeps every query ever made on a node until that node itself changes: its leak, not ours. */
function forgetQueries(): void {
  for (const node of [document, ...document.querySelectorAll('*')]) {
    for (const key of Object.getOwnPropertySymbols(node)) {
      if (key.description !== 'affectsCache' && key.description !== 'affectsComputedStyleCache') continue;
      const queries = (node as unknown as Record<symbol, { result: unknown }[]>)[key]!;
      for (const query of queries) query.result = null;
      queries.length = 0;
    }
  }
}

async function run(rate: number): Promise<{ refused: Record<string, number> } & Record<string, unknown>> {
  (window as unknown as { happyDOM: { setURL(u: string): void } }).happyDOM.setURL(site.ORIGIN + site.channelPath('channela'));
  document.body.innerHTML = site.PAGE;
  net.delay.google = () => 60 + late() * (LATENCY - 60);
  const inTrouble = (): boolean => (Date.now() / 1000) % EVERY >= EVERY - TROUBLE;
  for (const host of ['google', 'mymemory'] as const) net.mode[host] = () => (inTrouble() ? '429' : 'ok');
  const worker = await loadWorker();
  await vi.advanceTimersByTimeAsync(200);
  // The worker has its listener: from here on, what listens is the page.
  const runtime = (globalThis as unknown as { chrome: { runtime: Record<string, unknown> } }).chrome.runtime;
  runtime.onMessage = { addListener: () => undefined, removeListener: () => undefined };
  const refused: Record<string, number> = {};
  runtime.sendMessage = (msg: RuntimeMessage, reply?: (r: RuntimeResponse) => void): Promise<RuntimeResponse> => {
    const answer = worker.ask(structuredClone(msg), TAB).then((r) => {
      const res = structuredClone(r);
      if (res?.type === 'translate.result' && !res.payload.ok) refused[res.payload.error.code] = (refused[res.payload.error.code] ?? 0) + 1;
      return res;
    });
    if (reply) void answer.then(reply);
    return answer;
  };
  await import('~/content/index');
  await vi.advanceTimersByTimeAsync(1000);

  const list = document.querySelector<HTMLElement>(site.LIST)!;
  const born = new Map<Element, number>();
  const waits: number[] = [];
  let readable = 0;
  let lost = 0;
  let written = 0;
  /** When each request left, and the lines they held: the requests themselves would be the leak this looks for. */
  const asked: number[] = [];
  let linesAsked = 0;
  net.calls = [];
  const heapMB: number[] = [];
  let nextHeap = 0;
  const start = Date.now();
  const end = start + MINUTES * 60_000;
  const settled = (row: Element): boolean => row.querySelector(TR) !== null || row.querySelector('[title^="Not translated"]') !== null;
  let due = start;
  while (Date.now() < end) {
    // Chat comes in bursts: a random gap, and one time in ten several lines at once.
    while (due <= Date.now()) {
      const together = rnd() < 0.1 ? 5 : 1;
      for (let i = 0; i < together; i++) {
        const row = site.newRow();
        site.fillRow(row, `viewer_${Math.floor(rnd() * 2000)}`, line());
        row.setAttribute('data-index', String(written++));
        list.appendChild(row);
        born.set(row, Date.now());
      }
      due += (-Math.log(1 - rnd()) * 1000 * 1.4) / rate;
    }
    while (list.children.length > WINDOW) {
      const row = list.firstElementChild!;
      if (born.delete(row)) {
        lost++;
        readable++;
      }
      row.remove();
    }
    await vi.advanceTimersByTimeAsync(20);
    for (const c of net.calls.splice(0)) {
      asked.push(c.at);
      linesAsked += c.q.length;
    }
    if (globalThis.gc && Date.now() >= nextHeap) {
      forgetQueries();
      globalThis.gc();
      heapMB.push(Math.round(process.memoryUsage().heapUsed / 104857.6) / 10);
      nextHeap = Date.now() + HEAP_EVERY_MIN * 60_000;
    }
    for (const [row, at] of born) {
      if (!settled(row)) continue;
      born.delete(row);
      if (!row.querySelector(TR)) continue;
      readable++;
      waits.push(Date.now() - at);
    }
  }
  // The most requests any sixty seconds held: what the reader's budget promises the free service.
  let peak = 0;
  for (let i = 0, j = 0; i < asked.length; i++) {
    while (asked[i]! - asked[j]! >= 60_000) j++;
    peak = Math.max(peak, i - j + 1);
  }
  return { rate, written, readable, lost, lostPct: Math.round((1000 * lost) / readable) / 10, p50: median(waits, 0.5), p95: median(waits, 0.95), requests: asked.length, perMinute: Math.round(asked.length / MINUTES), peak, linesAsked, refused, timers: vi.getTimerCount(), ...(heapMB.length ? { heapMB } : {}) };
}

it.each(RATES)('%i lines a second: the budget refuses no line', async (rate) => {
  const out = await run(rate);
  process.stdout.write(`${JSON.stringify(out)}\n`);
  // The lines gone within the time one answer takes are counted, not judged.
  expect(out.refused.channel_budget ?? 0).toBe(0);
});
