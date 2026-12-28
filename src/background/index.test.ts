import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY_DEEPL_KEY, STORAGE_KEY_SETTINGS } from '~/shared/constants';
import type { RuntimeMessage, RuntimeResponse } from '~/shared/messages';
import type { Settings } from '~/shared/settings';

const gate = vi.hoisted(() => ({ warm: Promise.resolve() as Promise<void> }));

// The worker module wires listeners at import time. Its heavy neighbours (IndexedDB
// cache, alarms, usage counters) are not what these tests are about.
vi.mock('./cache', () => ({
  TranslationCache: class {
    setConfig(): void {}
    key(text: string, lang: string): string {
      return `${lang}::${text}`;
    }
    async warm(): Promise<void> {
      await gate.warm;
    }
    async setMany(): Promise<void> {}
    async clear(): Promise<void> {}
    async stats(): Promise<{ entries: number }> {
      return { entries: 0 };
    }
    async prune(): Promise<void> {}
  },
  warmTargets: () => [],
}));
vi.mock('./keepalive', () => ({
  listenKeepalive: () => undefined,
  armKeepalive: () => undefined,
  installKeepalive: async () => undefined,
  onLastTabGone: () => undefined,
}));
vi.mock('./updateChecker', () => ({
  installUpdateCheck: () => undefined,
  getUpdateStatus: async () => ({}),
}));
vi.mock('./lid', () => ({
  classifyLine: async () => undefined,
}));
vi.mock('./usage', () => ({
  installUsage: () => undefined,
  syncUsageAlarm: () => undefined,
  addUsage: async () => undefined,
  dropUsage: async () => undefined,
  flushUsage: async () => undefined,
  recordProviderError: async () => undefined,
  recordTranslation: async () => undefined,
}));
vi.mock('./stats', () => ({
  StatsTracker: class {
    async load(): Promise<void> {}
    current(): { byLang: Record<string, number> } {
      return { byLang: {} };
    }
    recordRequest(): void {}
    recordThrottled(): void {}
    recordError(): void {}
    async reset(): Promise<object> {
      return {};
    }
  },
}));

type Listener = (msg: RuntimeMessage, sender: chrome.runtime.MessageSender, reply: (r: RuntimeResponse) => void) => unknown;

const EXT = 'chrome-extension://abcdefghijklmnop/';
const KICK_TAB: chrome.runtime.MessageSender = { tab: { id: 1 } as chrome.tabs.Tab, url: 'https://kick.com/somechannel' };
const OPTIONS_PAGE: chrome.runtime.MessageSender = { url: `${EXT}src/options/index.html` };

let onAccess: ((p: chrome.permissions.Permissions) => void) | undefined;

async function loadWorker(
  sync: Record<string, unknown>,
  local: Record<string, unknown>,
  { slowSync = false } = {},
): Promise<{
  syncWrites: Record<string, unknown>[];
  alarms: string[];
  levels: string[];
  told: { tab: number; msg: unknown }[];
  changed: (area: string, changes: Record<string, unknown>) => void;
  ask: (m: RuntimeMessage, s: chrome.runtime.MessageSender) => Promise<RuntimeResponse>;
}> {
  const syncWrites: Record<string, unknown>[] = [];
  const alarms: string[] = [];
  const levels: string[] = [];
  const told: { tab: number; msg: unknown }[] = [];
  let onChanged: ((changes: Record<string, unknown>, area: string) => void) | undefined;
  let listener: Listener | undefined;
  const area = (store: Record<string, unknown>, writes?: Record<string, unknown>[], slow = false) => ({
    get: async (keys: string | string[]) => {
      if (slow) await new Promise((r) => setTimeout(r, 5));
      return Object.fromEntries([keys].flat().filter((k) => k in store).map((k) => [k, structuredClone(store[k])]));
    },
    setAccessLevel: async ({ accessLevel }: { accessLevel: string }) => void levels.push(accessLevel),
    set: async (obj: Record<string, unknown>) => {
      writes?.push(structuredClone(obj));
      Object.assign(store, structuredClone(obj));
    },
    remove: async (key: string) => {
      delete store[key];
    },
  });
  // init() asks DeepL for its usage when a key is set: nothing leaves the test.
  vi.stubGlobal('fetch', async () => ({ ok: false }));
  vi.stubGlobal('chrome', {
    storage: {
      sync: area(structuredClone(sync), syncWrites, slowSync),
      local: area(structuredClone(local)),
      session: area({}),
      onChanged: { addListener: (l: typeof onChanged) => (onChanged = l), removeListener: () => undefined },
    },
    runtime: {
      id: 'abcdefghijklmnop',
      lastError: undefined,
      onMessage: { addListener: (l: Listener) => (listener = l) },
      onInstalled: { addListener: () => undefined },
      getManifest: () => ({ version: '3.6.2', content_scripts: [{ matches: ['https://kick.com/*'] }] }),
      getURL: (p = '') => EXT + p,
      openOptionsPage: async () => undefined,
    },
    alarms: { create: (name: string) => void alarms.push(name), get: async () => undefined, onAlarm: { addListener: () => undefined } },
    commands: { onCommand: { addListener: () => undefined } },
    tabs: {
      query: async (q: { url?: unknown }) => (q.url ? [] : [{ id: 7 }]), // a url filter drops a host the manifest does not grant
      sendMessage: async (tab: number, msg: unknown) => void told.push({ tab, msg }),
    },
    scripting: { executeScript: async () => [] },
    permissions: { onAdded: { addListener: (l: typeof onAccess) => (onAccess = l) } },
  });
  vi.resetModules();
  await import('./index');
  const ask = (m: RuntimeMessage, s: chrome.runtime.MessageSender): Promise<RuntimeResponse> =>
    new Promise((resolve) => {
      listener!(m, s, resolve);
    });
  return { syncWrites, alarms, levels, told, changed: (area, changes) => onChanged?.(changes, area), ask };
}

/** Google, one answer per line for a group and segments for a line alone. */
const googleAnswers = (input: unknown, init?: { body?: unknown }): Promise<Response> => {
  const asked = new URLSearchParams(init?.body as URLSearchParams | undefined).getAll('q');
  const alone = new URL(String(input)).searchParams.get('q') ?? '';
  return Promise.resolve(new Response(JSON.stringify(asked.length > 0 ? asked.map((q) => [`T:${q}`, 'es']) : [[[`T:${alone}`, alone]], null, 'es'])));
};

const settle = async (): Promise<void> => {
  for (let i = 0; i < 10; i++) await new Promise((r) => setTimeout(r, 0));
};

afterEach(() => {
  vi.unstubAllGlobals();
});

// Access to the site given back: pages already open stayed without a script until a reload nobody asked for.
describe('access to the site given back', () => {
  it('puts the script back in every open tab, and only for the site itself', async () => {
    await loadWorker({}, {});
    await settle();
    const onAdded = onAccess!;
    const run = vi.fn(async () => []);
    chrome.scripting.executeScript = run as never;
    chrome.runtime.getManifest = () => ({ content_scripts: [{ matches: ['https://kick.com/*'], js: ['c.js'] }] }) as never;
    chrome.tabs.query = (async () => [{ id: 7 }, { id: 8 }, { id: 9, discarded: true }]) as never;
    onAdded({ origins: ['https://api.deepl.com/*'] });
    onAdded({ permissions: ['storage'] });
    await settle();
    expect(run).not.toHaveBeenCalled();
    onAdded({ origins: ['https://kick.com/*'] });
    await settle();
    expect(run.mock.calls).toEqual([7, 8].map((tabId) => [{ target: { tabId }, files: ['c.js'] }]));
  });
});

describe('worker start with a DeepL key on the device', () => {
  // Removing DeepL from the chain is a choice. The worker used to put it back
  // first, and wrote the whole settings object, key included, into browser sync.
  it('neither syncs the key nor puts DeepL back into the chain', async () => {
    const { syncWrites } = await loadWorker(
      { [STORAGE_KEY_SETTINGS]: { providerOrder: ['google', 'mymemory'], engineModeMoved: true } },
      { [STORAGE_KEY_DEEPL_KEY]: 'secret-key:fx' },
    );
    await settle();
    for (const w of syncWrites) {
      const s = w[STORAGE_KEY_SETTINGS] as Partial<Settings>;
      expect(s.deeplApiKey ?? '').toBe('');
      expect(s.providerOrder).not.toContain('deepl');
    }
  });
});

// The worker kept DeepL on its five-minute rest after the key that earned it was replaced.
describe('correcting a refused DeepL key', () => {
  it('puts DeepL back in the chain once the new key is typed', async () => {
    const { ask } = await loadWorker(
      { [STORAGE_KEY_SETTINGS]: { providerOrder: ['deepl', 'google'], engineModeMoved: true, targetLang: 'fr' } },
      { [STORAGE_KEY_DEEPL_KEY]: 'wrong:fx' },
    );
    await settle();
    vi.stubGlobal('fetch', async (url: string) =>
      new URL(url).hostname.endsWith('.deepl.com')
        ? new Response('', { status: 403 })
        : new Response(JSON.stringify([[['bonjour', 'hello', null, null, 10]], null, 'en']), { status: 200 }),
    );
    const cooldown = async (): Promise<number | undefined> => {
      const res = await ask({ type: 'providers.status' }, OPTIONS_PAGE);
      return res.type === 'providers' ? res.payload.find((p) => p.id === 'deepl')?.cooldownLeftSec : undefined;
    };
    await ask({ type: 'translate', payload: { messageId: '1', text: 'hello there friend', targetLang: 'fr', noCache: true } }, OPTIONS_PAGE);
    expect(await cooldown()).toBeGreaterThan(0);
    await ask({ type: 'settings.set', payload: { debug: false } }, OPTIONS_PAGE);
    expect(await cooldown(), 'another setting changes nothing').toBeGreaterThan(0);
    await ask({ type: 'settings.set', payload: { deeplApiKey: 'right:fx' } }, OPTIONS_PAGE);
    expect(await cooldown(), 'still typing').toBeGreaterThan(0);
    await vi.waitFor(async () => expect(await cooldown()).toBe(0), { timeout: 3_000 });
  });
});

describe('cache housekeeping', () => {
  it('schedules the daily prune at start', async () => {
    const { alarms } = await loadWorker({}, {});
    await settle();
    expect(alarms).toContain('kt.cachePrune');
  });
});

/**
 * A Kick tab is the least trusted place that can reach the worker: a renderer
 * compromised through the page can send anything the content script can. It
 * used to get the DeepL key with every settings answer, and could reset
 * everything, clear the cache or point the chat at another server.
 */
describe('what a Kick tab may ask the worker', () => {
  const stored = { [STORAGE_KEY_SETTINGS]: { providerOrder: ['deepl', 'google'], engineModeMoved: true, myMemoryEmail: 'me@example.com', lingvaInstance: 'https://lingva.example/secret-token' } };
  const key = { [STORAGE_KEY_DEEPL_KEY]: 'secret-key:fx' };

  it('gets settings without the DeepL key', async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    const res = await ask({ type: 'settings.get' }, KICK_TAB);
    expect(res.type).toBe('settings');
    expect((res as { payload: Settings }).payload.deeplApiKey).toBe('');
    expect((res as { payload: Settings }).payload.myMemoryEmail).toBe('');
  });

  it('cannot reset the settings or clear the cache', async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    expect((await ask({ type: 'settings.reset' }, KICK_TAB)).type).toBe('error');
    expect((await ask({ type: 'cache.clear' }, KICK_TAB)).type).toBe('error');
  });

  it('never reads the address of your own Lingva server', async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    for (const m of [{ type: 'settings.get' }, { type: 'settings.set', payload: { targetLang: 'de' } }] as const) {
      expect(JSON.stringify(await ask(m, KICK_TAB))).not.toContain('secret-token');
    }
  });

  it('cannot write the key, the engines or the Lingva server', async () => {
    const { ask, syncWrites } = await loadWorker(stored, key);
    await settle();
    syncWrites.length = 0;
    for (const payload of [{ deeplApiKey: 'x' }, { providerOrder: ['lingva'] as Settings['providerOrder'] }, { lingvaInstance: 'https://evil.example' }]) {
      expect((await ask({ type: 'settings.set', payload }, KICK_TAB)).type).toBe('error');
    }
    expect(syncWrites).toEqual([]);
  });

  it('can still write what the chat bar and the composer write', async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    const res = await ask({ type: 'settings.set', payload: { targetLang: 'de' }, pause: { slug: 'x', on: true } }, KICK_TAB);
    expect(res.type).toBe('settings');
    expect((res as { payload: Settings }).payload.deeplApiKey).toBe('');
    expect((res as { payload: Settings }).payload.myMemoryEmail).toBe('');
  });

  it('keeps every channel paused or resumed at the same instant by several tabs', async () => {
    const { ask } = await loadWorker({ [STORAGE_KEY_SETTINGS]: { ...stored[STORAGE_KEY_SETTINGS], pausedChannels: ['old', 'kept'] } }, key);
    await settle();
    const press = (slug: string, on: boolean) => ask({ type: 'settings.set', payload: {}, pause: { slug, on } }, KICK_TAB);
    await Promise.all([press('aaa', true), press('bbb', true), press('old', false), press('aaa', true)]);
    const res = (await ask({ type: 'settings.get' }, OPTIONS_PAGE)) as { payload: Settings };
    expect([...res.payload.pausedChannels].sort()).toEqual(['aaa', 'bbb', 'kept']);
  });

  it('refuses the pause past the last place, and a pause that is not one', async () => {
    const pausedChannels = Array.from({ length: 49 }, (_, i) => `c${i}`);
    const { ask } = await loadWorker({ [STORAGE_KEY_SETTINGS]: { ...stored[STORAGE_KEY_SETTINGS], pausedChannels } }, key);
    await settle();
    const send = (pause: unknown) => ask({ type: 'settings.set', payload: {}, pause } as RuntimeMessage, KICK_TAB);
    const types = (await Promise.all([send({ slug: 'aaa', on: true }), send({ slug: 'bbb', on: true })])).map((r) => r.type);
    expect(types).toEqual(['settings', 'error']);
    for (const bad of [null, 'aaa', {}, { slug: 5, on: true }, { slug: '', on: true }, { slug: 'x'.repeat(200), on: true }, { slug: 'c1', on: 'no' }]) {
      expect((await send(bad)).type).toBe('error');
    }
    expect((await ask({ type: 'settings.set', payload: { pausedChannels: [] } }, KICK_TAB)).type).toBe('error');
    const res = (await ask({ type: 'settings.get' }, OPTIONS_PAGE)) as { payload: Settings };
    expect(res.payload.pausedChannels).toEqual(['aaa', ...pausedChannels]);
  });

  it('takes the answer to the stats question once, then never again', async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    const res = await ask({ type: 'settings.set', payload: { usageStats: true, usageStatsAsked: true } }, KICK_TAB);
    expect((res as { payload: Settings }).payload.usageStats).toBe(true);
    expect((await ask({ type: 'settings.set', payload: { usageStats: false } }, KICK_TAB)).type).toBe('error');
  });

  it('leaves the options page every right, the key included', async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    const res = await ask({ type: 'settings.get' }, OPTIONS_PAGE);
    expect((res as { payload: Settings }).payload.deeplApiKey).toBe('secret-key:fx');
    expect((res as { payload: Settings }).payload.myMemoryEmail).toBe('me@example.com');
    expect((res as { payload: Settings }).payload.lingvaInstance).toBe('https://lingva.example/secret-token');
    expect((await ask({ type: 'cache.clear' }, OPTIONS_PAGE)).type).toBe('ack');
  });
});

// A message can wake the worker and arrive before init() has read storage:
// it used to be answered with the defaults, not the reader's settings.
describe('a message that wakes the worker', () => {
  it('is answered with the stored settings, not the defaults', async () => {
    const { ask } = await loadWorker({ [STORAGE_KEY_SETTINGS]: { targetLang: 'ja', engineModeMoved: true } }, {}, { slowSync: true });
    const res = await ask({ type: 'settings.get' }, OPTIONS_PAGE);
    expect((res as { payload: Settings }).payload.targetLang).toBe('ja');
  });
});

/**
 * A content script reads storage itself unless the worker shuts it. It could take
 * the DeepL key from storage.local and write the settings blob in storage.sync,
 * which made every gate above decoration.
 */
describe('an expression the extension answers itself', () => {
  // The link travels in the line now: it hid the expression from the table, and the line went to an engine.
  it('is found beside a link, which keeps its place', async () => {
    const { ask } = await loadWorker({}, {});
    await settle();
    for (const [text, shown] of [
      ['merci', 'ありがとう'],
      ['merci youtu.be/AbC', 'ありがとう youtu.be/AbC'],
      ['youtu.be/AbC merci', 'youtu.be/AbC ありがとう'],
      ['youtu.be/a youtu.be/b merci !', 'youtu.be/a youtu.be/b ありがとう !'],
    ]) {
      const res = await ask({ type: 'translate', payload: { messageId: 'm', text: text!, targetLang: 'ja' } }, KICK_TAB);
      expect(res, text).toMatchObject({ payload: { ok: true, result: { translatedText: shown, provider: 'local' } } });
    }
  });
});

describe('an expression with a sign or words after its link', () => {
  // The link was moved behind them: "ありがとう ! youtu.be/AbC".
  it('is left to the engines, which keep the place of the link', async () => {
    for (const text of ['merci youtu.be/AbC!', 'good youtu.be/AbC morning']) {
      const { ask } = await loadWorker({}, {});
      await settle();
      const res = await ask({ type: 'translate', payload: { messageId: 'm', text, targetLang: 'ja' } }, KICK_TAB);
      expect(res, text).not.toMatchObject({ payload: { ok: true, result: { provider: 'local' } } });
    }
  });
});

describe('storage is shut to content scripts', () => {
  const key = { [STORAGE_KEY_DEEPL_KEY]: 'secret-key:fx' };
  const stored = { [STORAGE_KEY_SETTINGS]: { targetLang: 'ja', engineModeMoved: true } };

  it('limits both areas to trusted contexts when the worker starts', async () => {
    const { levels } = await loadWorker(stored, key);
    await settle();
    expect(levels).toEqual(['TRUSTED_CONTEXTS', 'TRUSTED_CONTEXTS']);
  });

  it("keeps an existing reader's key and settings for the extension's own pages", async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    const res = (await ask({ type: 'settings.get' }, OPTIONS_PAGE)) as { payload: Settings };
    expect(res.payload.deeplApiKey).toBe('secret-key:fx');
    expect(res.payload.targetLang).toBe('ja');
  });

  it('tells open Kick tabs to ask again, without sending any value', async () => {
    const { changed, told } = await loadWorker(stored, key);
    await settle();
    changed('local', { [STORAGE_KEY_DEEPL_KEY]: { newValue: 'new-secret:fx' } });
    await settle();
    expect(told).toEqual([{ tab: 7, msg: { type: 'settings.changed' } }]);
    expect(JSON.stringify(told)).not.toContain('secret');
  });

  it('remembers a channel language and the compose hint for a tab, and refuses junk', async () => {
    const { ask } = await loadWorker(stored, key);
    await settle();
    expect((await ask({ type: 'lastlang.set', slug: 'chan_1', lang: 'ja' }, KICK_TAB)).type).toBe('ack');
    expect(await ask({ type: 'lastlang.get', slug: 'chan_1' }, KICK_TAB)).toEqual({ type: 'value', payload: 'ja' });
    expect((await ask({ type: 'lastlang.set', slug: '../x', lang: 'ja' }, KICK_TAB)).type).toBe('error');
    expect((await ask({ type: 'hint.set', value: true }, KICK_TAB)).type).toBe('ack');
    expect(await ask({ type: 'hint.get' }, KICK_TAB)).toEqual({ type: 'value', payload: true });
    expect((await ask({ type: 'hint.set', value: 'x' as unknown as boolean }, KICK_TAB)).type).toBe('error');
  });
});

/** What a page sends is data, checked before the worker spends a quota or a map slot on it. */
describe('malformed requests from a Kick tab', () => {
  const stored = { [STORAGE_KEY_SETTINGS]: { engineModeMoved: true, perChannelBudgetPerMin: 10 } };
  const ask = async (m: RuntimeMessage) => {
    const w = await loadWorker(stored, {});
    await settle();
    return w.ask(m, KICK_TAB);
  };

  it('refuses a translate request with the wrong shape', async () => {
    const bad = [
      { messageId: 'm', text: 'x'.repeat(801), targetLang: 'fr' },
      { messageId: 'm', text: 'hello', targetLang: 'fr', channel: '../../x' },
      { messageId: 'm', text: 5, targetLang: 'fr' },
    ];
    for (const payload of bad) {
      const res = (await ask({ type: 'translate', payload } as unknown as RuntimeMessage)) as { payload: { ok: boolean; error?: { code: string } } };
      expect(res.payload).toMatchObject({ ok: false, error: { code: 'bad_request' } });
    }
  });

  it('answers no catalogue for a locale that is a prototype key', async () => {
    const res = await ask({ type: 'i18n.chat', locale: 'constructor' });
    expect(res).toEqual({ type: 'i18n.chat', payload: undefined });
    const real = await ask({ type: 'i18n.chat', locale: 'fr' });
    expect((real as { payload?: object }).payload).toBeTypeOf('object');
  });

  it('forgets the oldest channel rather than growing the map without bound', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    const tr = async (channel: string, targetLang = 'fr') =>
      JSON.stringify(await w.ask({ type: 'translate', payload: { messageId: 'm', text: 'hello there', targetLang, channel, noCache: true } }, KICK_TAB));
    // Together: the bucket is taken before anything waits, so the 11th request is refused
    // and nothing sits through a batching window per call. One language each: a group
    // is one request, and this budget counts requests.
    const burst = await Promise.all(['fr', 'es', 'de', 'it', 'pl', 'pt', 'nl', 'sv', 'da', 'fi', 'cs'].map((l) => tr('first', l)));
    expect(burst.at(-1)).toContain('channel_budget');
    await Promise.all(Array.from({ length: 200 }, (_, i) => tr(`other-${i}`)));
    // Two minutes on, the shared ceiling has refilled; 'first' was evicted and starts fresh.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 120_000);
    try {
      expect(await tr('first')).not.toContain('channel_budget');
    } finally {
      vi.useRealTimers();
    }
  });

  it('counts a group as one request, not one per line', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    const out = await Promise.all(
      Array.from({ length: 30 }, async (_, i) =>
        JSON.stringify(await w.ask({ type: 'translate', payload: { messageId: `m${i}`, text: `line number ${i}`, targetLang: 'fr', channel: 'busy', noCache: true } }, KICK_TAB)),
      ),
    );
    // Budget 10 a minute: 30 lines that leave together are one request.
    expect(out.filter((o) => o.includes('channel_budget'))).toHaveLength(0);
  });

  // The ceiling was charged before the channel's own budget: the lines one loud channel
  // was refused still used it up, and every other tab went untranslated with it.
  it('does not let the refused lines of one channel use up the ceiling of the others', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    const tr = async (channel: string, targetLang: string) =>
      JSON.stringify(await w.ask({ type: 'translate', payload: { messageId: 'm', text: 'hello there', targetLang, channel, noCache: true } }, KICK_TAB));
    // Ten languages spend the channel's ten requests, then 50 lines in an eleventh are refused.
    const loud = await Promise.all(
      ['fr', 'es', 'de', 'it', 'pl', 'pt', 'nl', 'sv', 'da', 'fi', ...Array<string>(50).fill('cs')].map((l) => tr('loud', l)),
    );
    expect(loud.filter((o) => o.includes('channel_budget'))).toHaveLength(50);
    expect(await tr('calm', 'fr')).not.toContain('channel_budget');
  });

  // The ceiling counted every line, so one very fast chat was cut at 800 lines a minute with the
  // default budget, however few requests they left in: at 20 lines a second, one line in seven.
  it('does not count against the ceiling the lines that leave with a group of their own channel', async () => {
    const w = await loadWorker({ [STORAGE_KEY_SETTINGS]: { engineModeMoved: true, perChannelBudgetPerMin: 10 } }, {});
    await settle();
    const tr = async (text: string, channel: string) =>
      JSON.stringify(await w.ask({ type: 'translate', payload: { messageId: 'm', text, targetLang: 'fr', channel, noCache: true } }, KICK_TAB));
    vi.stubGlobal('fetch', googleAnswers);
    // Ceiling 40: three groups of 35 lines are three requests.
    for (let g = 0; g < 3; g++) {
      const out = await Promise.all(Array.from({ length: 35 }, (_, i) => tr(`group ${g} line ${i}`, 'busy')));
      expect(out.filter((o) => o.includes('channel_budget')), `group ${g}`).toHaveLength(0);
    }
  });

  // Only a group Google takes whole is one request. Anywhere else the ceiling on lines is what
  // keeps a free service, or a DeepL quota billed by the letter, from a very fast chat.
  const myMemory = () => new Response(JSON.stringify({ responseData: { translatedText: 'une ligne' }, responseStatus: 200, matches: [] }));
  const deepl = (init?: { body?: unknown }) =>
    new Response(JSON.stringify({ translations: new URLSearchParams(init?.body as string).getAll('text').map((t) => ({ text: `T:${t}`, detected_source_language: 'ES' })) }));
  it.each([
    ['MyMemory, asked once a line', ['mymemory'], 'fr', 40],
    ['DeepL in front of it without the language', ['deepl', 'mymemory'], 'hi', 40],
    ['DeepL, billed by the letter', ['deepl'], 'fr', 40],
    // The first group is found split once it has left: from then on lines are counted.
    ['Google answering groups out of step, asked again line by line', ['google'], 'fr', 76],
  ])('still counts every line for %s', async (_who, providerOrder, targetLang, most) => {
    const w = await loadWorker(
      { [STORAGE_KEY_SETTINGS]: { engineModeMoved: true, perChannelBudgetPerMin: 10, deeplSmartRouting: false, providerOrder } },
      { [STORAGE_KEY_DEEPL_KEY]: 'k:fx' },
    );
    await settle();
    let lines = 0;
    vi.stubGlobal('fetch', (input: unknown, init?: { body?: unknown }) => {
      const url = String(input);
      if (url.includes('deepl')) {
        lines += new URLSearchParams(init?.body as string).getAll('text').length;
        return Promise.resolve(deepl(init));
      }
      if (url.includes('translate_a/t')) return Promise.resolve(new Response('[["one answer","es"]]'));
      lines++;
      return url.includes('mymemory') ? Promise.resolve(myMemory()) : googleAnswers(input, init);
    });
    for (let g = 0; g < 4; g++) {
      await Promise.all(Array.from({ length: 35 }, (_, i) =>
        w.ask({ type: 'translate', payload: { messageId: 'm', text: `group ${g} line ${i}`, targetLang, sourceLangHint: 'es', channel: 'busy', noCache: true } }, KICK_TAB),
      ));
    }
    expect(lines).toBeGreaterThanOrEqual(35);
    expect(lines).toBeLessThanOrEqual(most);
  });

  // A draft is asked in its own words, so it leaves alone even beside the same chat line in flight.
  it('counts a draft that looks like a chat line in flight', async () => {
    const w = await loadWorker({ [STORAGE_KEY_SETTINGS]: { engineModeMoved: true, perChannelBudgetPerMin: 10 } }, {});
    await settle();
    let answer: (r: Response) => void = () => undefined;
    let asked = 0;
    vi.stubGlobal('fetch', (input: unknown, init?: { body?: unknown }) => {
      if (asked++ === 0) return new Promise<Response>((r) => (answer = r));
      return googleAnswers(input, init);
    });
    const say = (extra: object) =>
      w.ask({ type: 'translate', payload: { messageId: 'm', text: 'hello', targetLang: 'fr', channel: 'c', noCache: true, ...extra } }, KICK_TAB);
    const slow = say({});
    await vi.waitFor(() => expect(asked).toBe(1));
    const out = await Promise.all(Array.from({ length: 60 }, () => say({ formal: true })));
    expect(out.filter((r) => JSON.stringify(r).includes('channel_budget'))).toHaveLength(21);
    answer(new Response(JSON.stringify([[['T:hello', 'hello']], null, 'es'])));
    await slow;
  });

  // A chat at the edge of its budget spent it a little faster than it came back, and once it was
  // empty lost the lines that opened a group.
  it('groups more once the budget runs low, instead of refusing lines', async () => {
    const w = await loadWorker({ [STORAGE_KEY_SETTINGS]: { engineModeMoved: true, perChannelBudgetPerMin: 200 } }, {});
    await settle();
    vi.stubGlobal('fetch', googleAnswers);
    vi.useFakeTimers();
    try {
      const refused: string[] = [];
      // Eight lines a second: with groups of 180 ms, 240 requests a minute for a budget of 200.
      for (let i = 0; i < 8 * 60 * 8; i++) {
        void w
          .ask({ type: 'translate', payload: { messageId: 'm', text: `steady line ${i}`, targetLang: 'fr', channel: 'steady', noCache: true } }, KICK_TAB)
          .then((r) => JSON.stringify(r).includes('channel_budget') && refused.push(`line ${i}`));
        await vi.advanceTimersByTimeAsync(125);
      }
      expect(refused).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  // Google resting refuses every line before asking anything, yet each one spent the budget: ten
  // seconds of rest on a fast chat emptied it, and the lines after it were refused too.
  it('spends no budget on lines no service is asked for', async () => {
    const w = await loadWorker({ [STORAGE_KEY_SETTINGS]: { engineModeMoved: true, perChannelBudgetPerMin: 10, providerOrder: ['google'] } }, {});
    await settle();
    vi.useFakeTimers();
    try {
      const tr = async (text: string) => {
        const r = w.ask({ type: 'translate', payload: { messageId: 'm', text, targetLang: 'fr', channel: 'resting', noCache: true } }, KICK_TAB);
        await vi.advanceTimersByTimeAsync(400);
        return JSON.stringify(await r);
      };
      vi.stubGlobal('fetch', () => Promise.resolve(new Response('no', { status: 429 })));
      expect(await tr('refused by the service')).toContain('rate_limit');
      const resting = await Promise.all(Array.from({ length: 50 }, (_, i) => tr(`while it rests ${i}`)));
      expect(resting.every((o) => o.includes('saturated'))).toBe(true);
      await vi.advanceTimersByTimeAsync(3_000);
      vi.stubGlobal('fetch', googleAnswers);
      for (let i = 0; i < 5; i++) expect(await tr(`after its rest ${i}`)).toContain('"ok":true');
    } finally {
      vi.useRealTimers();
    }
  });

  // The cap above bounds memory only: a name that is new each time got a full
  // bucket each time, so the per-channel budget meant nothing to a hostile page.
  it('stops a page that rotates channel names, with a ceiling over all channels', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    const tr = async (channel: string) =>
      JSON.stringify(await w.ask({ type: 'translate', payload: { messageId: 'm', text: 'hello there', targetLang: 'fr', channel, noCache: true } }, KICK_TAB));
    const out = await Promise.all(Array.from({ length: 60 }, (_, i) => tr(`rot-${i}`)));
    // Budget 10 a channel, 4 channels' worth overall: 40 get through.
    expect(out.filter((o) => o.includes('channel_budget'))).toHaveLength(20);
  });

  // stats.local is a page message too: a string for `chars` was concatenated into the
  // persisted sum, and any language string became a key.
  it('refuses a stats.local payload that would corrupt the counters', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    for (const payload of [{ lang: 'xx-evil', chars: 5 }, { lang: 'ja', chars: 'abc' }, { lang: 'ja', chars: -1 }, { lang: 'ja', chars: 1e9 }, undefined]) {
      expect((await w.ask({ type: 'stats.local', payload } as unknown as RuntimeMessage, KICK_TAB)).type).toBe('error');
    }
    expect((await w.ask({ type: 'stats.local', payload: { lang: 'ja', chars: 12 } }, KICK_TAB)).type).toBe('ack');
  });

  it('refuses a malformed compose.write parts payload', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    for (const parts of [[], 'not-array', [123], ['x'.repeat(1000)], Array(201).fill('a')]) {
      expect((await w.ask({ type: 'compose.write', parts } as unknown as RuntimeMessage, KICK_TAB)).type).toBe('error');
    }
  });

  it('validates lid.detect payloads from Kick tabs', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    expect((await w.ask({ type: 'lid.detect', text: 123 } as unknown as RuntimeMessage, KICK_TAB)).type).toBe('error');
    expect((await w.ask({ type: 'lid.detect', text: 'a'.repeat(1000) }, KICK_TAB)).type).toBe('error');
    expect((await w.ask({ type: 'lid.detect', text: 'bonjour tout le monde' }, KICK_TAB)).type).toBe('lid.result');
  });

  it('hands a Kick tab the spelling tables of the package, and no other file', async () => {
    const w = await loadWorker(stored, {});
    await settle();
    const read: string[] = [];
    vi.stubGlobal('fetch', async (url: string) => (read.push(url), { ok: true, text: async () => 'table' }));
    expect(await w.ask({ type: 'spelling.table', lang: 'el' }, KICK_TAB)).toEqual({ type: 'spelling.table', payload: 'table' });
    for (const lang of ['fr', '../manifest', 12, undefined]) {
      expect(await w.ask({ type: 'spelling.table', lang } as unknown as RuntimeMessage, KICK_TAB)).toEqual({ type: 'spelling.table', payload: undefined });
    }
    expect(read).toHaveLength(1);
    expect(read[0]).toMatch(/spelling\/el\.txt$/);
  });
});

// Every message waited for the cache to warm, the settings ones included: the
// content script's first act on a page is to ask for them.
describe('a cold worker', () => {
  it('answers the settings before the cache has warmed, and holds a translation for it', async () => {
    let open: () => void = () => undefined;
    gate.warm = new Promise<void>((r) => (open = r));
    try {
      const { ask } = await loadWorker({ [STORAGE_KEY_SETTINGS]: { targetLang: 'ja', engineModeMoved: true } }, {});
      const got = await Promise.race([ask({ type: 'settings.get' }, KICK_TAB), new Promise((r) => setTimeout(() => r('stuck'), 200))]);
      expect(got).not.toBe('stuck');
      expect((got as { payload: Settings }).payload.targetLang).toBe('ja');
      const held = await Promise.race([
        ask({ type: 'stats.get' }, OPTIONS_PAGE),
        new Promise((r) => setTimeout(() => r('held'), 100)),
      ]);
      expect(held).toBe('held');
      open();
    } finally {
      open();
      gate.warm = Promise.resolve();
    }
  });
});

describe('the DeepL allowance', () => {
  // Kept 30 s to spare DeepL, whatever the key: the second account showed the first one's numbers.
  it('is asked again when the key changes', async () => {
    const { ask } = await loadWorker({}, { [STORAGE_KEY_DEEPL_KEY]: 'first:fx' });
    vi.stubGlobal('fetch', async (_url: string, init: { headers: { Authorization: string } }) => ({
      ok: true,
      json: async () => ({ character_count: init.headers.Authorization.includes('first') ? 1 : 2, character_limit: 500_000 }),
    }));
    expect(await ask({ type: 'deepl.usage' }, OPTIONS_PAGE)).toMatchObject({ payload: { count: 1 } });
    await ask({ type: 'settings.set', payload: { deeplApiKey: 'second:fx' } }, OPTIONS_PAGE);
    expect(await ask({ type: 'deepl.usage' }, OPTIONS_PAGE)).toMatchObject({ payload: { count: 2 } });
  });
});

/** The phrase table answers without a service: the language of its row is all that names the line. */
describe('a line the phrase table answers', () => {
  const stored = { [STORAGE_KEY_SETTINGS]: { engineModeMoved: true } };
  const tr = async (text: string, extra: Record<string, unknown> = {}) => {
    const w = await loadWorker(stored, {});
    await settle();
    const res = (await w.ask({ type: 'translate', payload: { messageId: 'm', text, targetLang: 'ja', channel: 'c', ...extra } }, KICK_TAB)) as {
      payload: { ok: boolean; result?: { detectedLang: string; provider: string } };
    };
    return res.payload.result;
  };

  it('names the language its row is written in', async () => {
    expect(await tr('good game!')).toMatchObject({ provider: 'local', detectedLang: 'en' });
    expect(await tr('merci')).toMatchObject({ provider: 'local', detectedLang: 'fr' });
    // A hint may be only what the stream supposed: the row knows better.
    expect(await tr('good game', { sourceLangHint: 'ja' })).toMatchObject({ detectedLang: 'en' });
  });

  it('names none for a row written in the language the reader reads', async () => {
    expect(await tr('arigatou')).toMatchObject({ provider: 'local', translatedText: 'ありがとう', detectedLang: 'auto' });
  });

  it('names none for a row written in several languages, and keeps a language the page already named', async () => {
    expect(await tr('bravo')).toMatchObject({ provider: 'local', detectedLang: 'auto' });
    expect(await tr('bravo', { sourceLangHint: 'it' })).toMatchObject({ detectedLang: 'it' });
  });
});

// An email raises the MyMemory daily allowance: the reader who just gave one is not made to wait out the old cap.
describe('MyMemory email', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('asks MyMemory again as soon as the address changes', async () => {
    const worker = await loadWorker({ [STORAGE_KEY_SETTINGS]: { providerOrder: ['mymemory'] } }, {});
    const words = 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY.';
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify({ responseData: { translatedText: words }, responseStatus: 429, responseDetails: words }), { status: 429 }));
    const rest = async (): Promise<number | undefined> => {
      const r = await worker.ask({ type: 'providers.status' }, OPTIONS_PAGE);
      return r.type === 'providers' ? r.payload[0]?.cooldownLeftSec : undefined;
    };
    await worker.ask({ type: 'translate', payload: { messageId: '1', text: 'hola a todos', targetLang: 'fr', noCache: true } }, KICK_TAB);
    expect(await rest()).toBeGreaterThan(200);
    await worker.ask({ type: 'settings.set', payload: { myMemoryEmail: 'reader@example.com' } }, OPTIONS_PAGE);
    expect(await rest()).toBe(0);
  });
});
