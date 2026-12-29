/** What the worker does with each event and message: the calls behind it, which no answer shows. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY_SETTINGS } from '~/shared/constants';

const seen = vi.hoisted(() => ({
  calls: [] as string[],
  outcome: { ok: true, result: { provider: 'google', cached: false } } as unknown,
}));
const note = (s: string) => void seen.calls.push(s);
vi.mock('./cache', () => ({
  TranslationCache: class {
    setConfig(max: number, ttl: number): void {
      note(`cache.setConfig ${max} ${ttl}`);
    }
    key(text: string): string {
      return text;
    }
    async get(text: string): Promise<object | undefined> {
      return text === 'cached line' ? { translatedText: 't', detectedLang: 'es', provider: 'google' } : undefined;
    }
    async warm(): Promise<void> {
      note('cache.warm');
    }
    async clear(): Promise<void> {
      note('cache.clear');
    }
  },
  warmTargets: () => [],
}));
vi.mock('./stats', () => ({
  StatsTracker: class {
    async load(): Promise<void> {
      note('stats.load');
    }
    async flush(): Promise<void> {
      note('stats.flush');
    }
    current(): { byLang: object } {
      return { byLang: {} };
    }
    recordRequest(provider: string, lang: string, chars: number): void {
      note(`stats.request ${provider} ${lang} ${chars}`);
    }
    recordThrottled(): void {
      note('stats.throttled');
    }
  },
}));
const hooks = vi.hoisted(() => ({ idle: undefined as undefined | (() => void) }));
vi.mock('./keepalive', () => ({
  listenKeepalive: () => note('keepalive.listen'),
  armKeepalive: () => note('keepalive.arm'),
  installKeepalive: async () => note('keepalive.install'),
  onLastTabGone: (f: () => void) => (hooks.idle = f),
}));
vi.mock('./updateChecker', () => ({ installUpdateCheck: () => note('update.install'), getUpdateStatus: async () => ({}) }));
vi.mock('./usage', () => ({
  installUsage: () => undefined,
  syncUsageAlarm: async () => note('usage.alarm'),
  dropUsage: async () => note('usage.drop'),
  flushUsage: async () => note('usage.flush'),
  addUsage: async () => note('usage.add'),
  recordTranslation: async (p: string, cached: boolean) => note(`usage.translation ${p} ${cached}`),
  recordProviderError: async () => note('usage.error'),
}));
vi.mock('./coalescer', () => ({
  TranslationCoalescer: class {
    joins(): boolean {
      return false;
    }
    async submit(): Promise<unknown> {
      return seen.outcome;
    }
  },
}));
vi.mock('./translator', () => ({
  anyProviderReady: () => true,
  getProviderStatus: () => [],
  resetProviderHealth: (id: string) => note(`health.reset ${id}`),
}));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

type Fn = (...a: unknown[]) => unknown;

async function boot(stored: object = {}) {
  seen.calls.length = 0;
  seen.outcome = { ok: true, result: { provider: 'google', cached: false } };
  const sync: Record<string, unknown> = { [STORAGE_KEY_SETTINGS]: { engineModeMoved: true, ...stored } };
  const local: Record<string, unknown> = {};
  const on: Record<string, Fn> = {};
  const hook = (name: string) => ({ addListener: (f: Fn) => (on[name] = f) });
  let changed: Fn | undefined;
  const area = (store: Record<string, unknown>) => ({
    get: async () => structuredClone(store),
    set: async (o: Record<string, unknown>) => void Object.assign(store, structuredClone(o)),
    remove: async (k: string) => void delete store[k],
  });
  vi.stubGlobal('chrome', {
    storage: { sync: area(sync), local: area(local), onChanged: { addListener: (f: Fn) => (changed = f) } },
    runtime: {
      onMessage: hook('message'),
      onInstalled: hook('installed'),
      onSuspend: hook('suspend'),
      openOptionsPage: async () => note('options.open'),
      getManifest: () => ({ version: '0.0.0' }),
      getURL: (p = '') => `chrome-extension://id/${p}`,
    },
    alarms: { get: async () => ({}), create: async () => undefined, clear: async () => true, onAlarm: hook('alarm') },
    tabs: { query: async () => [], sendMessage: async () => undefined },
  });
  vi.resetModules();
  await import('./index');
  const page = { url: 'https://example.invalid/', tab: { id: 1 } };
  const own = { url: 'chrome-extension://id/options.html' };
  const ask = (msg: unknown, sender: object = page): Promise<{ type: string; payload?: any }> => new Promise((ok) => on.message!(msg, sender, ok));
  await ask({ type: 'settings.get' });
  await new Promise((r) => setTimeout(r, 20));
  const calls = () => seen.calls.splice(0);
  const translate = (channel = 'a') => ask({ type: 'translate', payload: { messageId: 'm', text: 'hola amigos', targetLang: 'de', channel } });
  /** A change that arrives in storage from elsewhere, another synced device for one. */
  const elsewhere = async (patch: object) => {
    sync[STORAGE_KEY_SETTINGS] = { ...(sync[STORAGE_KEY_SETTINGS] as object), ...patch };
    changed!({ [STORAGE_KEY_SETTINGS]: {} }, 'sync');
    await new Promise((r) => setTimeout(r, 100));
  };
  return { ask, own, on, calls, translate, elsewhere };
}

describe('the worker', () => {
  it('starts everything it needs, once the settings are read', async () => {
    const w = await boot({ cacheMaxEntries: 100, cacheTtlHours: 2 });
    for (const c of ['keepalive.listen', 'cache.setConfig 100 7200000', 'usage.alarm', 'stats.load', 'cache.warm', 'keepalive.install', 'update.install'])
      expect(seen.calls, c).toContain(c);
    w.calls();
  });

  it('writes what it holds when the last chat tab goes, and when the browser suspends it', async () => {
    const w = await boot();
    for (const leave of [() => hooks.idle!(), () => w.on.suspend!()]) {
      w.calls();
      leave();
      expect(w.calls()).toEqual(['stats.flush', 'usage.flush']);
    }
  });

  it('keeps warm for a tab, not for its own pages', async () => {
    const w = await boot();
    w.calls();
    await w.ask({ type: 'ping' }, w.own);
    expect(w.calls()).not.toContain('keepalive.arm');
    await w.ask({ type: 'ping' });
    expect(w.calls()).toContain('keepalive.arm');
  });

  it('counts each outcome as what it was', async () => {
    const w = await boot();
    w.calls();
    await w.translate();
    expect(w.calls()).toContain('usage.translation google false');
    seen.outcome = { ok: false, error: { code: 'network' } };
    await w.translate();
    expect(w.calls()).toContain('usage.error');
    seen.outcome = { ok: false, error: { code: 'disabled' } };
    await w.translate();
    expect(w.calls().filter((c) => c.startsWith('usage'))).toEqual([]);
    await w.ask({ type: 'stats.local', payload: { lang: 'fr', chars: 5 } });
    expect(w.calls()).toEqual(expect.arrayContaining(['stats.request local fr 5', 'usage.translation local false']));
    await w.ask({ type: 'usage.add', counts: {} });
    expect(w.calls()).toContain('usage.add');
  });

  it('counts a line over the budget, and forgets the oldest channel past two hundred', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const w = await boot({ perChannelBudgetPerMin: 10 });
    const spend = async (channel: string) => (await w.translate(channel)).payload.ok as boolean;
    // A minute of the shared budget for each block, so only the channel's own decides.
    const later = () => vi.setSystemTime(Date.now() + 61_000);
    for (let i = 0; i < 10; i++) await spend('first');
    w.calls();
    expect(await spend('first')).toBe(false);
    expect(w.calls()).toContain('stats.throttled');
    for (let i = 0; i < 199; i++) {
      if (i % 30 === 0) later();
      await spend(`c${i}`);
    }
    // 200 channels held: the bucket of 'first' is still there, and it had a minute to refill.
    for (let i = 0; i < 10; i++) await spend('first');
    expect(await spend('first')).toBe(false);
    await spend('one-more');
    expect(await spend('first')).toBe(true);
  });

  it('applies a change to what depends on it', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const w = await (async () => {
      const p = boot({ usageStats: true, usageStatsAsked: true });
      for (let i = 0; i < 20; i++) await vi.advanceTimersByTimeAsync(10);
      return p;
    })();
    w.calls();
    await w.ask({ type: 'settings.set', payload: { deeplApiKey: 'abc' } }, w.own);
    await vi.advanceTimersByTimeAsync(900);
    expect(seen.calls).not.toContain('health.reset deepl');
    await vi.advanceTimersByTimeAsync(200);
    expect(w.calls()).toContain('health.reset deepl');
    await w.ask({ type: 'settings.set', payload: { lingvaInstance: 'https://mine.example' } }, w.own);
    expect(w.calls()).toContain('health.reset lingva');
    await w.ask({ type: 'settings.set', payload: { usageStats: false, cacheMaxEntries: 7 } }, w.own);
    expect(w.calls()).toEqual(expect.arrayContaining(['usage.drop', 'usage.alarm', 'cache.setConfig 7 259200000']));
    await w.ask({ type: 'settings.reset' }, w.own);
    expect(w.calls().some((c) => c.startsWith('cache.setConfig 15000'))).toBe(true);
  });

  it('empties the cache and opens the options when asked', async () => {
    const w = await boot();
    w.calls();
    await w.ask({ type: 'cache.clear' }, w.own);
    await w.ask({ type: 'open.options' });
    expect(w.calls()).toEqual(expect.arrayContaining(['cache.clear', 'options.open']));
  });

  it('asks DeepL for the usage once in half a minute, per key and plan', async () => {
    const w = await boot();
    const asked: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => (asked.push(url), new Response(JSON.stringify({ character_count: asked.length, character_limit: 9 }))));
    expect((await w.ask({ type: 'deepl.usage' }, w.own)).payload).toEqual({ configured: false, count: 0, limit: 0 });
    await w.ask({ type: 'settings.set', payload: { deeplApiKey: 'abc' } }, w.own);
    for (let i = 0; i < 2; i++) expect((await w.ask({ type: 'deepl.usage' }, w.own)).payload.count).toBe(1);
    await w.ask({ type: 'settings.set', payload: { deeplPlan: 'pro' } }, w.own);
    expect((await w.ask({ type: 'deepl.usage' }, w.own)).payload.count).toBe(2);
    expect(asked[1]).toBe('https://api.deepl.com/v2/usage');
  });

  it('takes nothing from a channel for the lines the ceiling of all channels refuses', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const w = await boot({ perChannelBudgetPerMin: 10 });
    const spend = async (channel: string) => (await w.translate(channel)).payload.ok as boolean;
    // The ceiling is four channels, once the clock moved after the settings came.
    vi.setSystemTime(Date.now() + 1_000);
    for (let i = 0; i < 40; i++) expect(await spend(`c${i}`), `line ${i}`).toBe(true);
    for (let i = 0; i < 10; i++) expect(await spend('late')).toBe(false);
    // Six seconds give one request back to a channel, and one per share to the ceiling.
    vi.setSystemTime(Date.now() + 6_000);
    for (let i = 0; i < 3; i++) expect(await spend('late'), `line ${i}`).toBe(true);
  });

  it('applies what another device changed, to the channels it already holds too', async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    const w = await boot({ perChannelBudgetPerMin: 10 });
    const spend = async () => (await w.translate('held')).payload.ok as boolean;
    for (let i = 0; i < 10; i++) await spend();
    expect(await spend()).toBe(false);
    w.calls();
    await w.elsewhere({ perChannelBudgetPerMin: 600, cacheMaxEntries: 9 });
    expect(w.calls()).toContain('cache.setConfig 9 259200000');
    // Six seconds at the new rate are sixty lines; at the old one, a single line.
    vi.setSystemTime(Date.now() + 6_000);
    for (let i = 0; i < 10; i++) expect(await spend(), `line ${i}`).toBe(true);
  });

  it('counts a line answered without an engine, from the table or from the cache', async () => {
    const w = await boot();
    w.calls();
    const say = (text: string, targetLang: string) => w.ask({ type: 'translate', payload: { messageId: 'm', text, targetLang, channel: 'a' } });
    expect((await say('cached line', 'de')).payload.result.cached).toBe(true);
    expect(w.calls()).toContain('stats.request google es 11');
    const table = await say('thank you', 'ja');
    expect([table.payload.result.provider, table.payload.result.cached]).toEqual(['local', false]);
    expect(w.calls().some((c) => c.startsWith('stats.request local'))).toBe(true);
  });
});
