import { createStore, get, set, setMany, del, delMany, clear, promisifyRequest } from 'idb-keyval';
import { CACHE_DB, CACHE_STORE } from '~/shared/constants';
import { rootLogger } from '~/shared/logger';
import { cacheKey, keyPrefix, normalizeForKey } from '~/shared/normalize';

// Re-export so existing importers (and tests) keep working.
export { normalizeForKey };

const log = rootLogger.child('cache');
const store = createStore(CACHE_DB, CACHE_STORE);

/**
 * Target languages worth warming, most important first: what the user reads, then
 * the languages seen most in chat. The second group is there because compose
 * translates INTO the channel's language, and the languages we translate FROM are
 * the closest signal the worker has for which channels are being watched.
 */
export function warmTargets(readTarget: string, byLang: Record<string, number>, max = 3): string[] {
  const frequent = Object.entries(byLang)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([lang]) => lang);
  return [...new Set([readTarget, ...frequent])].filter(Boolean);
}

/** How far past `maxEntries` the memory layer may grow before it is cut back. */
const EVICT_SLACK = 1.1;

/** Entries read or deleted by one transaction of prune(). */
const PRUNE_SLICE = 500;

interface CacheEntry {
  translatedText: string;
  detectedLang: string;
  provider: string;
  storedAtMs: number;
}

export class TranslationCache {
  // In-memory layer to avoid IDB roundtrip in hot paths
  private mem = new Map<string, CacheEntry>();
  /** Counts clears: a read that started before one must not put its old answer back. */
  private clears = 0;

  constructor(
    private maxEntries: number,
    private ttlMs: number,
  ) {}

  setConfig(maxEntries: number, ttlMs: number): void {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  key(text: string, targetLang: string): string {
    return cacheKey(text, targetLang);
  }

  /** `key` when the caller already derived it: normalising a line is not free, and it is asked for several times. */
  async get(text: string, targetLang: string, key?: string): Promise<CacheEntry | undefined> {
    const k = key ?? this.key(text, targetLang);
    let entry = this.mem.get(k);
    if (!entry) {
      try {
        const before = this.clears;
        const read = await get<CacheEntry>(k, store);
        // Written again while it was read: the newer one. Cleared meanwhile: nothing.
        entry = this.mem.get(k) ?? (this.clears === before ? read : undefined);
        if (entry) this.mem.set(k, entry);
      } catch (err: unknown) {
        log.warn('idb get failed', err);
      }
    }
    if (!entry) return undefined;
    if (Date.now() - entry.storedAtMs > this.ttlMs) {
      this.mem.delete(k);
      void del(k, store).catch(() => undefined);
      return undefined;
    }
    // Back of the line: evict() drops from the front, and a line still being read stays.
    this.mem.delete(k);
    this.mem.set(k, entry);
    return entry;
  }

  async set(
    text: string,
    targetLang: string,
    value: Omit<CacheEntry, 'storedAtMs'>,
  ): Promise<void> {
    const entry: CacheEntry = { ...value, storedAtMs: Date.now() };
    const k = this.key(text, targetLang);
    this.mem.delete(k);
    this.mem.set(k, entry);
    try {
      await set(k, entry, store);
    } catch (err: unknown) {
      log.warn('idb set failed', err);
    }
    this.evict();
  }

  /**
   * One transaction for a whole batch of answers. A line per transaction was one
   * disk write per translated line, every one of them a LevelDB batch in the
   * browser process, for as long as a fast chat stayed open.
   */
  async setMany(items: { key: string; value: Omit<CacheEntry, 'storedAtMs'> }[]): Promise<void> {
    if (items.length === 0) return;
    const storedAtMs = Date.now();
    const rows: [string, CacheEntry][] = items.map((i) => [i.key, { ...i.value, storedAtMs }]);
    for (const [k, e] of rows) {
      this.mem.delete(k);
      this.mem.set(k, e);
    }
    try {
      await setMany(rows, store);
    } catch (err: unknown) {
      log.warn('idb setMany failed', err);
    }
    this.evict();
  }

  async clear(): Promise<void> {
    this.clears++;
    this.mem.clear();
    try {
      await clear(store);
    } catch (err: unknown) {
      log.warn('idb clear failed', err);
    }
  }

  /**
   * Ce qu'il y a dedans, pour que le reglage qui le plafonne puisse le dire.
   *
   * count() ne charge aucune cle. L'age vient du Map parce qu'il est
   * gratuit ; le prendre sur la base entiere couterait une lecture par cle, et
   * ce cache monte a vingt mille.
   */
  async stats(): Promise<{
    entries: number;
    inMemory: number;
    oldestMs?: number;
    maxEntries: number;
  }> {
    let entries = this.mem.size;
    try {
      entries = await store('readonly', (s) => promisifyRequest(s.count()));
    } catch (err: unknown) {
      log.warn('idb keys failed, falling back on the memory layer', err);
    }
    let plusVieille: number | undefined;
    for (const e of this.mem.values()) {
      if (plusVieille === undefined || e.storedAtMs < plusVieille) plusVieille = e.storedAtMs;
    }
    return {
      entries,
      inMemory: this.mem.size,
      ...(plusVieille === undefined ? {} : { oldestMs: Date.now() - plusVieille }),
      maxEntries: this.maxEntries,
    };
  }

  /**
   * Shrink the database itself. evict() and the TTL only ever reach entries this
   * worker has seen since it started, so the store used to grow without bound.
   * Run from a daily alarm, never on the start path.
   *
   * In short transactions: a lookup waits for the ones in front of it. One readwrite pass over
   * 30,000 entries, what an evening leaves, held the lines of a live chat for up to 3 s. The reads
   * are cut too, or the chat's own writes queue behind them and the lookups behind those.
   */
  async prune(): Promise<void> {
    const now = Date.now();
    const { ttlMs, maxEntries } = this;
    try {
      const gone: IDBValidKey[] = [];
      const fresh: { key: IDBValidKey; at: number }[] = [];
      let range: IDBKeyRange | undefined;
      for (;;) {
        const [keys, rows] = await store('readonly', (s) =>
          Promise.all([
            promisifyRequest(s.getAllKeys(range, PRUNE_SLICE)),
            promisifyRequest(s.getAll(range, PRUNE_SLICE) as IDBRequest<(Partial<CacheEntry> | undefined)[]>),
          ]),
        );
        keys.forEach((key, i) => {
          const at = rows[i]?.storedAtMs ?? 0;
          if (now - at > ttlMs) gone.push(key);
          else fresh.push({ key, at });
        });
        if (keys.length < PRUNE_SLICE) break;
        range = IDBKeyRange.lowerBound(keys[keys.length - 1], true);
      }
      fresh.sort((a, b) => a.at - b.at);
      for (const { key } of fresh.slice(0, Math.max(0, fresh.length - maxEntries))) gone.push(key);
      // A line translated again since the scan has a new entry under its key: that one stays.
      const rewritten = (key: IDBValidKey): boolean => (this.mem.get(key as string)?.storedAtMs ?? 0) >= now;
      for (let i = 0; i < gone.length; i += PRUNE_SLICE) {
        const keys = gone.slice(i, i + PRUNE_SLICE).filter((key) => !rewritten(key));
        for (const key of keys) this.mem.delete(key as string);
        await delMany(keys, store);
      }
    } catch (err: unknown) {
      log.warn('idb prune failed', err);
    }
  }

  /**
   * Past the cap by a tenth, drop back to the cap in one transaction. Evicting one
   * key per insert once full made every new line a second write.
   */
  private evict(): void {
    if (this.mem.size <= this.maxEntries * EVICT_SLACK) return;
    const gone: string[] = [];
    for (const k of this.mem.keys()) {
      if (this.mem.size - gone.length <= this.maxEntries) break;
      gone.push(k);
    }
    for (const k of gone) this.mem.delete(k);
    void delMany(gone, store).catch(() => undefined);
  }

  /**
   * Pull entries back into memory at startup. IndexedDB returns keys in
   * lexicographic order and every key begins with its target language, so taking
   * the first `limit` blindly warms whichever language sorts first rather than the
   * one being read. `targets` is consumed most-important-first.
   */
  async warm(limit = 200, targets: string[] = []): Promise<void> {
    try {
      // One key range per language, read in one transaction each. This used to
      // list every key in the store (up to cacheMaxEntries, 15,000 by default)
      // and then read the 200 it kept one transaction at a time: about 100 ms
      // of a worker start, measured on 15,000 entries in Chromium, against 3 ms
      // for the range. The worker now sleeps when no Kick tab is open, so it
      // starts more often and this is paid on the first line of a session.
      const ranges =
        targets.length > 0
          ? targets.map((t) => IDBKeyRange.bound(keyPrefix(t), `${keyPrefix(t)}\uffff`))
          : [undefined];
      let left = limit;
      for (const range of ranges) {
        if (left <= 0) break;
        const [ks, vs] = await store('readonly', (s) =>
          Promise.all([
            promisifyRequest(s.getAllKeys(range, left)),
            promisifyRequest(s.getAll(range, left)),
          ]),
        );
        ks.forEach((k, i) => {
          if (typeof k === 'string' && vs[i]) this.mem.set(k, vs[i] as CacheEntry);
        });
        left -= ks.length;
      }
    } catch (err: unknown) {
      log.warn('warm failed', err);
    }
  }

}
