import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/**
 * What keeps a long session bounded: the queue and its budget, the caches and their limits, the
 * window lines are gathered in, the counters written to disk. Written from mutants of these files
 * that no other test noticed.
 */
const idb = new Map<string, unknown>();
vi.mock('idb-keyval', () => ({
  createStore: () => (_mode: string, fn: (s: unknown) => unknown) => Promise.resolve(fn({ count: () => ({ result: idb.size }) })),
  get: (k: string) => Promise.resolve(idb.get(k)),
  set: (k: string, v: unknown) => Promise.resolve(void idb.set(k, v)),
  setMany: (rows: [string, unknown][]) => Promise.resolve(rows.forEach(([k, v]) => idb.set(k, v))),
  del: (k: string) => Promise.resolve(void idb.delete(k)),
  delMany: (ks: string[]) => Promise.resolve(ks.forEach((k) => idb.delete(k))),
  clear: () => Promise.resolve(idb.clear()),
  promisifyRequest: (r: { result?: unknown }) => Promise.resolve(r.result),
}));
const sent: number[] = [];
vi.mock('./translator', () => ({
  translateGroup: (reqs: { text: string }[]) => {
    sent.push(reqs.length);
    return Promise.resolve(reqs.map((r) => ({ ok: true, result: { messageId: 'm', translatedText: r.text, detectedLang: 'es', provider: 'google', cached: false } })));
  },
}));

import { TranslationCache } from './cache';
import { TranslationCoalescer } from './coalescer';
import { ConcurrencyQueue, TokenBucket } from './queue';
import { StatsTracker } from './stats';
import { MIN_BATCH_WINDOW_MS, MAX_BATCH_WINDOW_MS, BATCH_WINDOW_MS, BATCH_MAX_ITEMS } from '~/shared/constants';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-28T12:00:00Z'));
  idb.clear();
  sent.length = 0;
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('the channel budget', () => {
  it('comes back at its rate per minute, never above its capacity', () => {
    const bucket = new TokenBucket(60, 60);
    for (let i = 0; i < 60; i++) expect(bucket.tryTake()).toBe(true);
    expect(bucket.tryTake()).toBe(false);
    vi.advanceTimersByTime(1000);
    expect([bucket.tryTake(), bucket.tryTake()]).toEqual([true, false]);
    vi.advanceTimersByTime(3_600_000);
    let taken = 0;
    while (bucket.tryTake()) taken++;
    expect(taken).toBe(60);
  });

  it('follows a new budget', () => {
    const bucket = new TokenBucket(10, 10);
    for (let i = 0; i < 10; i++) bucket.tryTake();
    bucket.setRate(600, 600);
    vi.advanceTimersByTime(10_000);
    let taken = 0;
    while (bucket.tryTake()) taken++;
    expect(taken).toBe(100);
  });

  it('starts the queued jobs a raised limit makes room for', async () => {
    const queue = new ConcurrencyQueue(1);
    let running = 0;
    for (let i = 0; i < 3; i++) void queue.add(() => new Promise<void>(() => void running++));
    expect([running, queue.size()]).toEqual([1, 3]);
    queue.setLimit(3);
    await Promise.resolve();
    expect([running, queue.size()]).toEqual([3, 3]);
  });
});

describe('the caches', () => {
  const value = { translatedText: 'bonjour', detectedLang: 'es', provider: 'google' };

  it('drops an answer past its lifetime, from memory and from disk', async () => {
    const cache = new TranslationCache(10, 60_000);
    await cache.set('hola', 'fr', value);
    vi.advanceTimersByTime(60_000);
    expect(await cache.get('hola', 'fr')).toMatchObject(value);
    vi.advanceTimersByTime(1);
    expect(await cache.get('hola', 'fr')).toBeUndefined();
    expect(idb.size).toBe(0);
  });

  it('keeps to the size and lifetime set since it started', async () => {
    const cache = new TranslationCache(10, 60_000);
    cache.setConfig(100, 120_000);
    for (let i = 0; i < 100; i++) await cache.set(`line ${i}`, 'fr', value);
    vi.advanceTimersByTime(90_000);
    expect(await cache.get('line 0', 'fr')).toMatchObject(value);
    expect((await cache.stats()).maxEntries).toBe(100);
  });

  it('cuts back to the limit once a tenth past it, the lines still read staying', async () => {
    const cache = new TranslationCache(20, 3_600_000);
    for (let i = 0; i < 22; i++) await cache.set(`line ${i}`, 'fr', value);
    expect((await cache.stats()).inMemory).toBe(22);
    await cache.get('line 0', 'fr');
    await cache.set('line 22', 'fr', value);
    expect((await cache.stats()).inMemory).toBe(20);
    expect(idb.size).toBe(20);
    expect(await cache.get('line 0', 'fr')).toBeDefined();
    expect(await cache.get('line 1', 'fr')).toBeUndefined();
  });

  it('empties memory and disk', async () => {
    const cache = new TranslationCache(10, 60_000);
    await cache.set('hola', 'fr', value);
    await cache.clear();
    expect([idb.size, await cache.get('hola', 'fr')]).toEqual([0, undefined]);
  });
});

describe('the window lines are gathered in', () => {
  const coalescer = () =>
    new TranslationCoalescer({
      getSettings: () => ({ concurrency: 4 }) as never,
      cache: { key: (t: string, l: string) => `${l}:${t}`, setMany: () => Promise.resolve() } as never,
      stats: { recordRequest: () => undefined, recordError: () => undefined } as never,
    });
  const line = (c: TranslationCoalescer, i: number) => void c.submit({ messageId: 'm', text: `line ${i}`, targetLang: 'fr' });

  it('sends a full group at once, without its timer sending an empty or second one', async () => {
    const c = coalescer();
    for (let i = 0; i < BATCH_MAX_ITEMS; i++) line(c, i);
    await vi.advanceTimersByTimeAsync(0);
    expect(sent).toEqual([BATCH_MAX_ITEMS]);
    line(c, 99);
    await vi.advanceTimersByTimeAsync(MIN_BATCH_WINDOW_MS - 1);
    expect(sent).toEqual([BATCH_MAX_ITEMS]);
    await vi.advanceTimersByTimeAsync(MAX_BATCH_WINDOW_MS);
    expect(sent).toEqual([BATCH_MAX_ITEMS, 1]);
  });

  it.each([
    ['a quiet chat', 1, MIN_BATCH_WINDOW_MS],
    ['a busy one', 10, BATCH_WINDOW_MS],
    ['a very fast one', 30, MAX_BATCH_WINDOW_MS],
  ])('waits %s %i lines a second: %i ms', async (_name, perSecond, window) => {
    const c = coalescer();
    // Ten seconds of that rate, the last window left to close.
    for (let i = 0; i < perSecond * 10; i++) {
      line(c, i);
      await vi.advanceTimersByTimeAsync(1000 / perSecond);
    }
    await vi.advanceTimersByTimeAsync(1000);
    sent.length = 0;
    line(c, -1);
    await vi.advanceTimersByTimeAsync(window - 1);
    expect(sent).toEqual([]);
    await vi.advanceTimersByTimeAsync(1);
    expect(sent).toEqual([1]);
  });
});

describe('the day’s counters', () => {
  const writes: unknown[] = [];
  const storage = (stored?: unknown) =>
    vi.stubGlobal('chrome', {
      storage: { local: { get: () => Promise.resolve({ 'kt.stats.v1': stored }), set: (v: unknown) => Promise.resolve(void writes.push(structuredClone(v))) } },
    });
  beforeEach(() => (writes.length = 0));

  it('writes again after a flush, not only the first time', async () => {
    storage();
    const stats = new StatsTracker();
    await stats.load();
    writes.length = 0;
    stats.recordRequest('google', 'es', 4, false);
    await stats.flush();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(writes, 'the flushed timer writes nothing more').toHaveLength(1);
    stats.recordRequest('google', 'es', 4, false);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(writes).toHaveLength(2);
    await stats.flush();
    expect(writes, 'nothing left to write').toHaveLength(2);
  });

  it('counts from zero what a stored record holds that is no count', async () => {
    storage({ todayKey: '2026-12-28', totalRequests: -5, totalCacheHits: Number.NaN, totalErrors: '3', byLang: { es: -1, fr: 2 }, history: [{ day: 'x', requests: 1 }, { day: '2026-12-27', requests: 7, cacheHits: -1 }] });
    const stats = new StatsTracker();
    const now = await stats.load();
    expect(now).toMatchObject({ totalRequests: 0, totalCacheHits: 0, totalErrors: 0, byLang: { fr: 2 }, history: [{ day: '2026-12-27', requests: 7, cacheHits: 0 }] });
  });
});
