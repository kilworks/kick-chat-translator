
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import { STORAGE_KEY_STATS, STORAGE_KEY_UPDATE, UPDATE_CHECK_TTL_MS } from '~/shared/constants';
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); vi.resetModules(); });
const ask = (id: string, text: string, targetLang = 'en', channel?: string) => ({ messageId: id, text, targetLang, channel });
describe('the worker', () => {
  it('a hanging engine does not starve a healthy one', async () => {
    vi.useFakeTimers();
    let google = 0;
    vi.stubGlobal('fetch', vi.fn((url: string) => {
      if (String(url).includes('mymemory')) return new Promise(() => {});
      google += 1;
      return Promise.resolve(new Response(JSON.stringify([[['hello', 'hola']], null, 'es'])));
    }));
    const { translateGroup } = await import('~/background/translator');
    const s = (p: 'google' | 'mymemory') => ({ ...defaultSettings(), providerOrder: [p], concurrency: 1 });
    void translateGroup(Array.from({ length: 4 }, (_, i) => ask('s' + i, 't' + i)), s('mymemory'), 1);
    await vi.advanceTimersByTimeAsync(10);
    const fast = translateGroup([ask('g', 'hola')], s('google'), 1);
    await vi.advanceTimersByTimeAsync(60_000);
    const [res] = await fast;
    expect([google, res?.ok]).toEqual([1, true]);
  });
  it('a deduplicated caller gets its own message id', async () => {
    vi.doMock('~/background/translator', () => ({ translateGroup: async (r: { messageId: string }[]) => r.map((x) => ({ ok: true, result: { messageId: x.messageId, translatedText: 't', detectedLang: 'es', provider: 'google', cached: false } })) }));
    const { TranslationCoalescer } = await import('~/background/coalescer');
    const c = new TranslationCoalescer({ getSettings: () => ({ concurrency: 4 }) as never, cache: { key: (t: string) => t, setMany: async () => undefined } as never, stats: { recordRequest: () => undefined, recordError: () => undefined } as never });
    const [a, b] = await Promise.all([c.submit(ask('m1', 'hola')), c.submit(ask('m2', 'hola'))]);
    expect([a.ok && a.result.messageId, b.ok && b.result.messageId]).toEqual(['m1', 'm2']);
    vi.doUnmock('~/background/translator');
  });
  it('a failed read of the statistics does not wipe them', async () => {
    vi.useFakeTimers();
    const kept = { todayKey: '2000-01-01', totalRequests: 9, totalCacheHits: 1 };
    const store: Record<string, unknown> = { [STORAGE_KEY_STATS]: kept };
    const get = vi.fn().mockRejectedValueOnce(new Error('io')).mockImplementation(async () => ({ ...store }));
    vi.stubGlobal('chrome', { storage: { local: { get, set: async (v: object) => void Object.assign(store, v) } } });
    const { StatsTracker } = await import('~/background/stats');
    const stats = new StatsTracker();
    const failed = await stats.load().then(() => false, () => true);
    stats.recordRequest('google', 'es', 4, false, 'ch');
    await vi.advanceTimersByTimeAsync(20_000);
    const history = (store[STORAGE_KEY_STATS] as { history: { day: string; requests: number }[] }).history;
    expect([failed, history.map((d) => [d.day, d.requests])]).toEqual([false, [['2000-01-01', 9]]]);
  });
  it('a failed check of a stale answer is not repeated at once', async () => {
    const store: Record<string, unknown> = { [STORAGE_KEY_UPDATE]: { at: Date.now() - UPDATE_CHECK_TTL_MS - 1000, latest: 'v3.6.0' } };
    const fetched = vi.fn(async () => new Response('', { status: 403 }));
    vi.stubGlobal('fetch', fetched);
    vi.stubGlobal('chrome', { runtime: { id: 'zzzz', getManifest: () => ({ version: '2.8.0' }) }, storage: { local: { get: async () => ({ ...store }), set: async (v: object) => void Object.assign(store, v) } } });
    const { getUpdateStatus } = await import('~/background/updateChecker');
    await getUpdateStatus();
    await getUpdateStatus();
    expect(fetched).toHaveBeenCalledTimes(1);
  });
  it('a DeepL or MyMemory fetch that fails is a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    const { deeplProvider } = await import('~/background/translator/deepl');
    const { myMemoryProvider } = await import('~/background/translator/mymemory');
    const s = { ...defaultSettings(), deeplApiKey: 'k' };
    for (const p of [deeplProvider, myMemoryProvider]) {
      await expect(p.translate({ messageId: '1', text: 'hola', targetLang: 'en', sourceLangHint: 'es' }, s as never)).rejects.toMatchObject({ code: 'network' });
    }
  });
  it('the same-language answer keeps zh-tw whole', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ responseStatus: 403, responseDetails: 'PLEASE SELECT TWO DISTINCT LANGUAGES', responseData: { translatedText: '' } }))));
    const { myMemoryProvider } = await import('~/background/translator/mymemory');
    const r = await myMemoryProvider.translate({ messageId: '1', text: '你好嗎', targetLang: 'zh-tw', sourceLangHint: 'zh-tw' }, defaultSettings() as never);
    expect(r.detectedLang).toBe('zh-tw');
  });
});

describe('the worker', () => {
  it('the new day is on disk at once, not after the save delay', async () => {
    const keys = await import('~/shared/constants');
    const store: Record<string, { day: string }> = { [keys.STORAGE_KEY_USAGE]: { day: '2000-01-01', counts: {}, lat: [], seen: 0 } as never };
    vi.stubGlobal('chrome', { runtime: { id: 'x', getURL: () => 'chrome-extension://x/', getManifest: () => ({ version: '1.0.0' }) }, alarms: { onAlarm: { addListener: () => undefined }, create: () => undefined, get: async () => undefined, clear: async () => true }, i18n: { getUILanguage: () => 'en' }, storage: { local: { get: async (k: string) => ({ [k]: store[k] }), set: async (v: object) => void Object.assign(store, v) }, sync: { get: async () => ({}) } } });
    const usage = await import('~/background/usage');
    usage.installUsage(() => ({ ...defaultSettings(), usageStats: true }), () => undefined, Promise.resolve());
    await usage.addUsage({ tr_cache: 1 }).catch(() => undefined);
    await new Promise((r) => setTimeout(r, 20));
    expect(store[keys.STORAGE_KEY_USAGE]?.day).not.toBe('2000-01-01');
  });
});

describe('the statistics after a failed read', () => {
  it('are saved again once storage answers, added to what it held', async () => {
    vi.useFakeTimers();
    const today = new Date();
    const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const store: Record<string, unknown> = { [STORAGE_KEY_STATS]: { totalRequests: 50, todayKey: key } };
    const get = vi.fn().mockRejectedValueOnce(new Error('io')).mockImplementation(async () => ({ ...store }));
    vi.stubGlobal('chrome', { storage: { local: { get, set: async (v: object) => void Object.assign(store, v) } } });
    const { StatsTracker } = await import('~/background/stats');
    const stats = new StatsTracker();
    await stats.load();
    stats.recordRequest('google', 'es', 4, false, 'ch');
    await vi.advanceTimersByTimeAsync(20_000);
    expect((store[STORAGE_KEY_STATS] as { totalRequests: number }).totalRequests).toBe(51);
  });
});

describe('what was counted before storage answered', () => {
  it('keeps the refusals too', async () => {
    vi.useFakeTimers();
    const store: Record<string, unknown> = { [STORAGE_KEY_STATS]: { todayKey: '2000-01-01', totalRequests: 1 } };
    const get = vi.fn().mockRejectedValueOnce(new Error('io')).mockImplementation(async () => ({ ...store }));
    vi.stubGlobal('chrome', { storage: { local: { get, set: async (v: object) => void Object.assign(store, v) } } });
    const { StatsTracker } = await import('~/background/stats');
    const stats = new StatsTracker();
    await stats.load();
    stats.recordThrottled();
    await vi.advanceTimersByTimeAsync(20_000);
    expect((store[STORAGE_KEY_STATS] as { throttled?: number }).throttled).toBe(1);
  });
});
