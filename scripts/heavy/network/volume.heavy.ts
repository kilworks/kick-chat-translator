/* eslint-disable @typescript-eslint/require-await -- a fake browser and network: async because the real ones are */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db, loadWorker, net, tr, type Mode } from './net';
import type { TranslationOutcome } from '~/shared/types';

vi.mock('idb-keyval', () => import('./idb'));
vi.mock('~/background/updateChecker', () => ({ installUpdateCheck: () => undefined, getUpdateStatus: async () => ({}) }));
vi.mock('~/background/usage', () => ({ installUsage: () => undefined, syncUsageAlarm: () => undefined, addUsage: async () => undefined, dropUsage: async () => undefined, flushUsage: async () => undefined, recordProviderError: async () => undefined, recordTranslation: async () => undefined }));
vi.mock('~/background/lid', () => ({ classifyLine: async () => undefined }));
vi.stubGlobal('IDBKeyRange', { bound: (lower: string, upper: string) => ({ lower, upper }) });

/**
 * Random chat lines through the real worker, each host failing at random: 403, 429, 500, silence, cut or false
 * answers. Every line gets one answer, its own, in bounded time, and translation resumes when the faults stop.
 */
const SEED = Number(process.env.KT_SEED ?? 20261228);
const TOTAL = Number(process.env.KT_N ?? 100_000);
let s = SEED >>> 0;
const rnd = () => {
  s = (s + 0x6d2b79f5) >>> 0;
  let t = s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const pick = <T>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!;
const WORDS = ['hola', 'que', 'bueno', 'jugada', 'vamos', 'equipo', 'не', 'могу', 'поверить', '今天', '好看', 'すごい', '대박', 'مرحبا', 'שלום', 'नमस्ते', 'ไม่', 'não', 'für', 'ça', 'ok', 'gg', 'lol', '100', '10', '1', '...', '?', '¿', '!', ',', '"', "'", '%', '&', '=', '#', '+', '<b>', '</b>', '{', '}', '\\', '|', '😂', '🔥', '👨‍👩‍👧', '🏳️‍🌈', '\u200b', '\u202e', '\u2066', '\n', '\t', '  '];
const LINKS = ['https://ex.example/a?b=1&c=2#d', 'www.ex.example/Path', 'ex.example/x_y', 'discord.gg/AbC', '@Some_Name', 'https://b.example/視聴'];
function line(): string {
  const roll = rnd();
  const n = roll < 0.02 ? 120 : roll < 0.1 ? 30 : 1 + Math.floor(rnd() * 8);
  const parts = Array.from({ length: n }, () => (rnd() < 0.04 ? pick(LINKS) : pick(WORDS)));
  let out = parts.join(rnd() < 0.9 ? ' ' : '');
  if (rnd() < 0.7) out += ' n' + Math.floor(rnd() * 1e9);
  return out.slice(0, 800);
}
const FAULTS: Mode[] = ['403', '429', '500', '503', '404', '456', 'offline', 'hang', 'html', 'empty', 'blank', 'truncated', 'object', 'null', 'short', 'long', 'mmquota', 'mmbadmail', 'same', 'nullfields'];
const TL = ['fr', 'de', 'es', 'it', 'ko', 'pl'];
const CODES = new Set(['rate_limit', 'network', 'quota', 'daily_cap', 'auth', 'api', 'empty', 'unsupported', 'count_mismatch', 'unknown', 'saturated', 'channel_budget', 'no_provider', 'no_key', 'http_403', 'http_404', 'http_500', 'http_503', 'http_456', 'http_400']);

beforeEach(() => {
  vi.useFakeTimers({ now: 9_000_000 });
  net.reset();
  db.clear();
});
afterEach(() => void vi.useRealTimers());

describe('volume', () => {
  it(`${TOTAL} random lines under random faults, seed ${SEED}`, async () => {
    const { cacheKey } = await import('~/shared/normalize');
    const { readsAsRomaji } = await import('~/shared/romaji');
    const { answerAround } = await import('~/shared/links');
    const { getSemanticOverride } = await import('~/shared/transliterationGuard');
    const { decodeHtmlEntities } = await import('~/shared/decode');
    const w = await loadWorker({ providerOrder: ['google', 'deepl', 'mymemory', 'lingva'], lingvaInstance: 'https://l.example', perChannelBudgetPerMin: 2000, concurrency: 4 }, 'k:fx');
    let faultRate = 0.3;
    for (const h of ['google', 'mymemory', 'deepl', 'lingva'] as const) {
      net.mode[h] = () => (rnd() < faultRate ? pick(FAULTS) : 'ok');
      net.delay[h] = () => 1 + Math.floor(rnd() * 600);
    }
    const bad: unknown[] = [];
    const tally: Record<string, number> = {};
    let sent = 0;
    const recent: string[] = [];
    let slowest = 0;
    while (sent < TOTAL) {
      faultRate = pick([0, 0.1, 0.5, 0.9, 1]);
      const n = 1 + Math.floor(rnd() * 90);
      const jobs: { text: string; tl: string; got: TranslationOutcome[]; at: number; done: number }[] = [];
      for (let i = 0; i < n; i++, sent++) {
        const text = rnd() < 0.15 && recent.length ? pick(recent) : line();
        recent.push(text);
        if (recent.length > 200) recent.shift();
        const job = { text, tl: pick(TL), got: [] as TranslationOutcome[], at: Date.now(), done: 0 };
        jobs.push(job);
        void w.ask({ type: 'translate', payload: { messageId: 'm' + sent, text, targetLang: job.tl, channel: 'c' + Math.floor(rnd() * 5) } }).then((r) => {
          job.got.push(r.type === 'translate.result' ? r.payload : { ok: false, error: { code: 'BADTYPE', message: JSON.stringify(r) } });
          job.done = Date.now();
        });
        if (rnd() < 0.1) await vi.advanceTimersByTimeAsync(Math.floor(rnd() * 300));
      }
      await vi.advanceTimersByTimeAsync(90_000);
      for (const j of jobs) {
        const o = j.got[0];
        if (j.got.length !== 1 || !o) {
          bad.push({ why: 'answers=' + j.got.length, text: j.text, tl: j.tl });
          continue;
        }
        slowest = Math.max(slowest, j.done - j.at);
        if (!o.ok) {
          tally[o.error.code] = (tally[o.error.code] ?? 0) + 1;
          if (!CODES.has(o.error.code)) bad.push({ why: 'code', code: o.error.code, m: o.error.message, text: j.text });
          continue;
        }
        tally.ok = (tally.ok ?? 0) + 1;
        const got = o.result.translatedText;
        const same = (a: string, b: string) => cacheKey(a.replace(/\s+/g, ''), j.tl) === cacheKey(b.replace(/\s+/g, ''), j.tl);
        const body = got.startsWith('<') ? got.slice(got.indexOf('>') + 1) : got;
        const stripped = got.replace(/^<[A-Za-z-]+>/, '');
        const override = answerAround(j.text, (x) => getSemanticOverride(x, j.tl));
        // Either the engine's answer to this very line, the line itself, or the built-in phrase.
        if (!same(stripped, j.text) && !same(got, j.text) && got !== override && !same(decodeHtmlEntities(j.text), stripped) && !readsAsRomaji(j.text)) bad.push({ why: 'wrong text', text: j.text, got, body, tl: j.tl });
      }
      if (bad.length > 30) break;
    }
    process.stdout.write(`${JSON.stringify(tally)} sent ${sent}, slowest ${slowest} ms, ${net.calls.length} requests\n`);
    net.mode = { google: 'ok', mymemory: 'ok', deepl: 'ok', lingva: 'ok' };
    await vi.advanceTimersByTimeAsync(400_000);
    let last: TranslationOutcome | undefined;
    void w.ask({ type: 'translate', payload: { messageId: 'z', text: 'despues de la tormenta todo bien', targetLang: 'fr' } }).then((r) => r.type === 'translate.result' && (last = r.payload));
    await vi.advanceTimersByTimeAsync(5000);
    expect(bad.slice(0, 10)).toEqual([]);
    expect(slowest).toBeLessThan(75_000);
    expect(last?.ok && last.result.translatedText).toBe(tr('despues de la tormenta todo bien', 'fr'));
  }, 3_600_000);
});
