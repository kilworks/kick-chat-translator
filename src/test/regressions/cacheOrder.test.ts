/* eslint-disable @typescript-eslint/no-unused-vars -- the mock header is the one of the suite it was taken from */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cacheKey } from '~/shared/normalize';

const { idb } = vi.hoisted(() => ({
  idb: { entries: new Map<string, unknown>(), gets: [] as string[], keyLists: 0, widest: 0, transactions: 0 },
}));
// A key range is a pair of bounds here; the store below filters on it the way
// IndexedDB does, in key order, so warm() runs against the same contract.
vi.stubGlobal('IDBKeyRange', {
  bound: (lower: string, upper: string) => ({ lower, upper }),
  lowerBound: (lower: string, lowerOpen: boolean) => ({ lower, lowerOpen }),
});
vi.mock('idb-keyval', () => {
  type Range = { lower: string; upper?: string; lowerOpen?: boolean };
  const inRange = (k: string, r?: Range) =>
    !r || ((r.lowerOpen ? k > r.lower : k >= r.lower) && (r.upper === undefined || k <= r.upper));
  const goesThrough = (n: number): void => {
    idb.widest = Math.max(idb.widest, n);
  };
  // A cursor walks the keys in order, one success event per step, and the
  // transaction completes after the last one, as in IndexedDB.
  let txDone: Promise<void> = Promise.resolve();
  const objectStore = {
    count: () => ({ result: idb.entries.size }),
    delete: (k: string) => {
      idb.entries.delete(k);
      return {};
    },
    openCursor: () => {
      const req: { result: unknown; onsuccess?: () => void } = { result: null };
      const ks = [...idb.entries.keys()].sort();
      let i = 0;
      goesThrough(ks.length);
      txDone = new Promise<void>((resolve) => {
        const step = (): void => {
          const k = ks[i++];
          req.result =
            k === undefined
              ? null
              : { key: k, value: idb.entries.get(k), delete: () => idb.entries.delete(k), continue: () => queueMicrotask(step) };
          req.onsuccess?.();
          if (k === undefined) resolve();
        };
        queueMicrotask(step);
      });
      return req;
    },
    get transaction() {
      return { done: txDone };
    },
    getAllKeys: (r: Range | undefined, n: number) => ({
      result: [...idb.entries.keys()]
        .sort()
        .filter((k) => inRange(k, r))
        .slice(0, n),
    }),
    getAll: (r: Range | undefined, n: number) => {
      const ks = [...idb.entries.keys()].sort().filter((k) => inRange(k, r)).slice(0, n);
      goesThrough(ks.length);
      return { result: ks.map((k) => idb.entries.get(k)) };
    },
  };
  return {
    createStore: () => (_mode: string, cb: (s: typeof objectStore) => unknown) => cb(objectStore),
    promisifyRequest: (r: { result?: unknown; done?: Promise<void> }) => r.done ?? Promise.resolve(r.result),
    keys: () => {
      idb.keyLists++;
      return Promise.resolve([...idb.entries.keys()].sort());
    },
    get: (k: string) => {
      idb.gets.push(k);
      return Promise.resolve(idb.entries.get(k));
    },
    set: (k: string, v: unknown) => {
      idb.entries.set(k, v);
      return Promise.resolve();
    },
    del: (k: string) => {
      idb.entries.delete(k);
      return Promise.resolve();
    },
    setMany: (rows: [string, unknown][]) => {
      idb.transactions++;
      for (const [k, v] of rows) idb.entries.set(k, v);
      return Promise.resolve();
    },
    delMany: (ks: string[]) => {
      goesThrough(ks.length);
      idb.transactions++;
      for (const k of ks) idb.entries.delete(k);
      return Promise.resolve();
    },
    clear: () => {
      idb.entries.clear();
      return Promise.resolve();
    },
  };
});

import { normalizeForKey, TranslationCache, warmTargets } from '~/background/cache';

import { TranslationCache as C } from '~/background/cache';
const row = { translatedText: 'hello', detectedLang: 'es', provider: 'google' as const };
const line = (translatedText: string) => ({ translatedText, detectedLang: 'en', provider: 'google' as const });
describe('the cache, a line written again', () => {
  it('a line just rewritten is not the one dropped', async () => {
    const cache = new C(10, 60_000);
    for (let i = 1; i <= 11; i++) await cache.set('msg ' + i, 'fr', line('fr ' + i));
    await cache.set('msg 1', 'fr', line('again'));
    await cache.set('msg 12', 'fr', line('fr 12'));
    const s = await cache.stats();
    idb.gets.length = 0;
    expect([(await cache.get('msg 1', 'fr'))?.translatedText, s.inMemory <= 11]).toEqual(['again', true]);
  });
});
