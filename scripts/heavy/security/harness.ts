/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-explicit-any -- stand-ins for browser APIs, async because the real ones are. */
/**
 * A browser of its own for the worker: storage areas with change events, tabs filtered by the
 * manifest's hosts, alarms that can be fired, permissions, and a network that records every
 * request. The real worker and the real modules behind it run on top; only IndexedDB is a Map.
 */
import { vi } from 'vitest';

export const EXT_ID = 'abcdefghijklmnopabcdefghijklmnop';
export const EXT_URL = `chrome-extension://${EXT_ID}/`;

export interface Sent {
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
  credentials?: string;
}

export const idb = new Map<string, unknown>();
vi.mock('idb-keyval', () => {
  const req = <T>(result: T) => ({ result, then: undefined }) as unknown as IDBRequest<T>;
  const store = async (_mode: string, fn: (s: unknown) => unknown) =>
    fn({
      count: () => req(idb.size),
      getAllKeys: () => req([...idb.keys()]),
      getAll: () => req([...idb.values()]),
      openCursor: () => ({ result: null, set onsuccess(f: () => void) { queueMicrotask(f); } }),
      delete: (k: string) => idb.delete(k),
      transaction: {},
    });
  return {
    createStore: () => store,
    get: async (k: string) => idb.get(k),
    set: async (k: string, v: unknown) => void idb.set(k, v),
    setMany: async (rows: [string, unknown][]) => rows.forEach(([k, v]) => idb.set(k, v)),
    del: async (k: string) => void idb.delete(k),
    delMany: async (ks: string[]) => ks.forEach((k) => idb.delete(k)),
    clear: async () => idb.clear(),
    promisifyRequest: async (r: { result?: unknown }) => r?.result,
  };
});

export interface Options {
  sync?: Record<string, unknown>;
  local?: Record<string, unknown>;
  tabs?: { id: number; url: string; discarded?: boolean }[];
  /** Fails the first n reads of storage.sync. */
  syncFails?: number;
  answer?: (r: Sent) => Response | Promise<Response>;
  /** The id the browser gave this copy: a store's own id makes it a store copy. */
  id?: string;
}

/** What Google's two clients answer: the text back, marked, so a test sees what came through. */
export function translator(r: Sent): Response {
  const u = new URL(r.url);
  const json = (v: unknown) => new Response(JSON.stringify(v), { status: 200, headers: { 'content-type': 'application/json' } });
  if (u.hostname === 'translate.googleapis.com') {
    if (u.pathname.endsWith('/t')) {
      const qs = new URLSearchParams(r.body).getAll('q');
      const all = qs.length ? qs : u.searchParams.getAll('q');
      return json(all.map((q) => [`T:${q}`, 'es']));
    }
    const q = u.searchParams.get('q') ?? new URLSearchParams(r.body).get('q') ?? '';
    return json([[[`T:${q}`, q]], null, 'es']);
  }
  if (u.hostname === 'api.deepl.com' || u.hostname === 'api-free.deepl.com') {
    if (u.pathname.endsWith('/usage')) return json({ character_count: 1, character_limit: 500000 });
    return json({ translations: new URLSearchParams(r.body).getAll('text').map((t) => ({ text: `T:${t}`, detected_source_language: 'ES' })) });
  }
  if (u.hostname === 'api.mymemory.translated.net') return json({ responseStatus: 200, responseData: { translatedText: `T:${u.searchParams.get('q')}` } });
  return json({ translation: 'T', info: { detectedSource: 'es' } });
}

type Listener = (msg: unknown, sender: chrome.runtime.MessageSender, reply: (r: unknown) => void) => unknown;

function event<F extends (...a: never[]) => unknown>() {
  const set = new Set<F>();
  return {
    set,
    addListener: (f: F) => void set.add(f),
    removeListener: (f: F) => void set.delete(f),
    hasListener: (f: F) => set.has(f),
    fire: (...a: Parameters<F>) => [...set].map((f) => f(...a)),
  };
}

export async function boot(manifest: chrome.runtime.ManifestV3, o: Options = {}) {
  const sync: Record<string, unknown> = structuredClone(o.sync ?? {});
  const local: Record<string, unknown> = structuredClone(o.local ?? {});
  const tabs = o.tabs ?? [];
  const log = {
    sent: [] as Sent[],
    alarms: new Map<string, chrome.alarms.AlarmCreateInfo>(),
    creations: [] as string[],
    levels: [] as string[],
    told: [] as { tab: number; msg: unknown }[],
    injected: [] as chrome.scripting.ScriptInjection<unknown[], unknown>[],
    writes: [] as { area: string; value: Record<string, unknown> }[],
    badge: '' as string,
    errors: [] as unknown[],
  };
  let syncFails = o.syncFails ?? 0;
  const changed = event<(c: Record<string, unknown>, a: string) => void>();
  const area = (name: string, store: Record<string, unknown>) => ({
    get: async (keys?: string | string[] | null) => {
      if (name === 'sync' && syncFails > 0) {
        syncFails--;
        throw new Error('storage read failed');
      }
      const want = keys === undefined || keys === null ? Object.keys(store) : [keys].flat();
      return Object.fromEntries(want.filter((k) => Object.hasOwn(store, k)).map((k) => [k, structuredClone(store[k])]));
    },
    set: async (obj: Record<string, unknown>) => {
      const changes: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(obj)) {
        const next = JSON.parse(JSON.stringify(v)) as unknown;
        if (JSON.stringify(store[k]) !== JSON.stringify(next)) changes[k] = { oldValue: store[k], newValue: next };
        store[k] = next;
      }
      log.writes.push({ area: name, value: structuredClone(obj) });
      if (Object.keys(changes).length) queueMicrotask(() => changed.fire(changes, name));
    },
    remove: async (k: string | string[]) => {
      for (const key of [k].flat()) delete store[key];
    },
    setAccessLevel: async ({ accessLevel }: { accessLevel: string }) => void log.levels.push(`${name}:${accessLevel}`),
  });
  const onMessage = event<Listener>();
  const onInstalled = event<() => void>();
  const onAlarm = event<(a: { name: string }) => void>();
  const onAdded = event<(p: { origins?: string[] }) => void>();
  const onRemoved = event<(p: unknown) => void>();
  const onCommand = event<(c: string) => void>();
  const onSuspend = event<() => void>();
  const hosts = (manifest.host_permissions ?? []).map((h) => h.replace(/\*$/, ''));
  const matches = (url: string, pattern: string) => url.startsWith(pattern.replace(/\*$/, ''));
  const chrome = {
    storage: { sync: area('sync', sync), local: area('local', local), session: area('session', {}), onChanged: changed },
    runtime: {
      id: o.id ?? EXT_ID,
      lastError: undefined as undefined | { message: string },
      onMessage,
      onInstalled,
      onSuspend,
      getManifest: () => manifest,
      getURL: (p = '') => EXT_URL + p,
      openOptionsPage: vi.fn(async () => undefined),
    },
    alarms: {
      create: async (name: string, info: chrome.alarms.AlarmCreateInfo) => {
        log.creations.push(name);
        log.alarms.set(name, info);
      },
      get: async (name: string) => (log.alarms.has(name) ? { name } : undefined),
      clear: async (name: string) => log.alarms.delete(name),
      onAlarm,
    },
    commands: { onCommand },
    tabs: {
      // Without the "tabs" permission a url filter only matches the hosts the manifest grants.
      query: async (q: { url?: string | string[] }) =>
        q.url
          ? tabs.filter((t) => hosts.some((h) => t.url.startsWith(h)) && [q.url!].flat().some((p) => matches(t.url, p)))
          : tabs.map((t) => ({ id: t.id, discarded: t.discarded })),
      sendMessage: async (tab: number, msg: unknown) => void log.told.push({ tab, msg }),
    },
    scripting: {
      executeScript: async (i: chrome.scripting.ScriptInjection<unknown[], unknown>) => {
        log.injected.push(i);
        return [{ result: true }];
      },
    },
    permissions: { onAdded, onRemoved, getAll: async () => ({ origins: manifest.host_permissions }), contains: async () => true },
    action: {
      setBadgeText: async ({ text }: { text: string }) => void (log.badge = text),
      setBadgeBackgroundColor: async () => undefined,
      setBadgeTextColor: async () => undefined,
    },
    i18n: { getUILanguage: () => 'en-US' },
  };
  vi.stubGlobal('chrome', chrome);
  vi.stubGlobal('fetch', async (input: string | URL, init: RequestInit = {}) => {
    const r: Sent = {
      url: String(input),
      method: init.method ?? 'GET',
      headers: Object.fromEntries(Object.entries((init.headers ?? {}) as Record<string, string>)),
      body: init.body === undefined || init.body === null ? '' : String(init.body as string | URLSearchParams),
      credentials: init.credentials,
    };
    if (r.url.startsWith(EXT_URL)) return new Response('', { status: 404 });
    log.sent.push(r);
    return (o.answer ?? translator)(r);
  });
  vi.resetModules();
  await import('../../../src/background/index');

  /** A message as the browser delivers it: structured clone, then the listener; resolves "silent" when nobody answers. */
  const ask = (msg: unknown, sender: chrome.runtime.MessageSender, waitMs = 30_000): Promise<any> =>
    new Promise((resolve) => {
      const t = setTimeout(() => resolve('silent'), waitMs);
      const done = (r: unknown) => {
        clearTimeout(t);
        resolve(r);
      };
      let kept = false;
      for (const r of onMessage.fire(structuredClone(msg), sender, done)) kept ||= r === true;
      if (!kept) done('silent');
    });
  return { ask, log, sync, local, chrome, tabs, onInstalled, onAlarm, onAdded, onCommand, onMessage, changed };
}

export const extensionPage: chrome.runtime.MessageSender = { id: EXT_ID, url: `${EXT_URL}src/options/index.html` };
export const page = (url: string, id = 1): chrome.runtime.MessageSender => ({ id: EXT_ID, url, tab: { id, url } as chrome.tabs.Tab, frameId: 0 });
