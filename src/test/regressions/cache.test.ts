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
describe('the worker', () => {
  it('a read in flight does not bring back a cleared entry', async () => {
    await new C(100, 60_000).set('hola', 'en', row);
    const cache = new C(100, 60_000);
    await Promise.all([cache.get('hola', 'en'), cache.clear()]);
    expect(await cache.get('hola', 'en')).toBeUndefined();
  });
  it('prune drops from memory what it drops from the base', async () => {
    const cache = new C(5, 60_000);
    for (let i = 0; i < 5; i++) await cache.set('msg-' + i, 'en', row);
    await new Promise((r) => setTimeout(r, 5));
    cache.setConfig(2, 60_000);
    await cache.prune();
    const s = await cache.stats();
    expect([s.entries, s.inMemory <= 2]).toEqual([2, true]);
  });
});

describe('a read beside an unrelated write', () => {
  it('still finds the line on disk', async () => {
    const row = { translatedText: 'hello', detectedLang: 'es', provider: 'google' as const };
    await new C(100, 60_000).set('hola', 'en', row);
    const cache = new C(100, 60_000);
    const [found] = await Promise.all([cache.get('hola', 'en'), cache.set('otra', 'en', row)]);
    expect(found?.translatedText).toBe('hello');
  });
});
