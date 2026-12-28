/* eslint-disable @typescript-eslint/require-await -- a fake browser and network: async because the real ones are */
import { vi } from 'vitest';
import type { RuntimeMessage, RuntimeResponse } from '~/shared/messages';
import type { Settings } from '~/shared/settings';
import { STORAGE_KEY_DEEPL_KEY, STORAGE_KEY_SETTINGS } from '~/shared/constants';

/** A fake network: every host behaves as programmed. tr() keeps the line inside the answer. */
export type Mode =
  | 'ok' | '403' | '429' | '500' | '503' | '404' | '456' | 'offline' | 'hang' | 'html' | 'empty' | 'blank' | 'truncated'
  | 'object' | 'null' | 'short' | 'long' | 'mmquota' | 'mmlimit' | 'mmbadmail' | 'same' | 'nullfields';
export type Host = 'google' | 'mymemory' | 'deepl' | 'lingva';
export const tr = (text: string, tl: string): string => `<${tl}>${text}`;

/** What each host does, how late, and what it was asked. */
export const net = {
  mode: {} as Record<Host, Mode | ((q: string[]) => Mode)>,
  delay: {} as Partial<Record<Host, () => number>>,
  calls: [] as { host: Host; q: string[]; tl: string; sl: string; url: string; init?: RequestInit; at: number }[],
  reset(): void {
    this.mode = { google: 'ok', mymemory: 'ok', deepl: 'ok', lingva: 'ok' };
    this.delay = {};
    this.calls = [];
  },
};

const res = (body: string, status = 200): Response => new Response(body, { status });

export async function fakeFetch(input: string | URL, init?: RequestInit): Promise<Response> {
  const url = new URL(String(input));
  const host: Host = url.host.includes('googleapis') ? 'google' : url.host.includes('mymemory') ? 'mymemory' : url.host.includes('deepl') ? 'deepl' : 'lingva';
  let q: string[];
  let tl = '';
  let sl = '';
  const multi = url.pathname === '/translate_a/t';
  if (host === 'google') {
    tl = url.searchParams.get('tl')!;
    sl = url.searchParams.get('sl')!;
    q = multi ? new URLSearchParams(init!.body as URLSearchParams).getAll('q') : [url.searchParams.get('q')!];
  } else if (host === 'mymemory') {
    [sl, tl] = url.searchParams.get('langpair')!.split('|') as [string, string];
    q = [url.searchParams.get('q')!];
  } else if (host === 'deepl') {
    const form = new URLSearchParams(init!.body as string);
    q = form.getAll('text');
    tl = form.get('target_lang') ?? '';
    sl = form.get('source_lang') ?? '';
  } else {
    const parts = url.pathname.split('/');
    [sl, tl] = [parts[3]!, parts[4]!];
    q = [decodeURIComponent(parts[5]!)];
  }
  net.calls.push({ host, q, tl, sl, url: url.toString(), init, at: Date.now() });
  const m = net.mode[host];
  const mode = typeof m === 'function' ? m(q) : m;
  const wait = net.delay[host]?.() ?? 1;
  await new Promise<void>((ok, ko) => {
    const t = setTimeout(ok, mode === 'hang' ? 3_600_000 : wait);
    init?.signal?.addEventListener('abort', () => {
      clearTimeout(t);
      ko(new DOMException('aborted', 'AbortError'));
    });
  });
  if (mode === 'offline') throw new TypeError('NetworkError when attempting to fetch resource.');
  if (['403', '429', '500', '503', '404', '456'].includes(mode)) return res('denied', Number(mode));
  if (mode === 'html') return res('<html><body>Our systems have detected unusual traffic</body></html>');
  if (mode === 'empty') return res('');
  if (mode === 'truncated') return res('[[["<fr>hel');
  if (mode === 'object') return res('{"error":{"code":1}}');
  if (mode === 'null') return res('null');
  const out = q.map((x) => (mode === 'blank' ? '' : mode === 'same' ? x : tr(x, tl)));
  if (host === 'google') {
    if (multi) {
      let pairs: unknown[] = out.map((o) => (sl === 'auto' ? [o, 'es'] : o));
      if (mode === 'short') pairs = pairs.slice(0, -1);
      if (mode === 'long') pairs = [...pairs, pairs[0]];
      if (mode === 'nullfields') pairs = pairs.map(() => [null, null]);
      return res(JSON.stringify(pairs));
    }
    if (mode === 'nullfields') return res('[null,null,"es"]');
    // Long text comes back in segments.
    const whole = out[0]!;
    const segs: [string, string][] = [];
    for (let i = 0; i < whole.length; i += 37) segs.push([whole.slice(i, i + 37), 'x']);
    return res(JSON.stringify([segs.length ? segs : [['', '']], null, 'es']));
  }
  if (host === 'mymemory') {
    if (mode === 'mmquota') {
      const w = 'MYMEMORY WARNING: YOU USED ALL AVAILABLE FREE TRANSLATIONS FOR TODAY. NEXT AVAILABLE IN  24 HOURS 00 MINUTES 00 SECONDS';
      return res(JSON.stringify({ responseData: { translatedText: w }, responseDetails: w, responseStatus: 429 }), 429);
    }
    const bytes = new TextEncoder().encode(q[0]!).length;
    if (mode === 'mmlimit' || bytes > 500) {
      const w = 'QUERY LENGTH LIMIT EXCEEDED. MAX ALLOWED QUERY : 500 CHARS';
      return res(JSON.stringify({ responseData: { translatedText: w }, responseDetails: w, responseStatus: '403', matches: '' }));
    }
    if (mode === 'mmbadmail') return res(JSON.stringify({ responseData: { translatedText: 'INVALID EMAIL PROVIDED' }, responseDetails: 'INVALID EMAIL PROVIDED', responseStatus: '403' }));
    if (mode === 'nullfields') return res('{"responseData":null,"responseStatus":200}');
    return res(JSON.stringify({ responseData: { translatedText: out[0] }, responseStatus: 200, matches: [] }));
  }
  if (host === 'deepl') {
    if (mode === 'nullfields') return res('{}');
    let t = out.map((o) => ({ text: o, detected_source_language: 'ES' }));
    if (mode === 'short') t = t.slice(0, -1);
    return res(JSON.stringify({ translations: t }));
  }
  if (mode === 'nullfields') return res('{}');
  return res(JSON.stringify({ translation: out[0], info: { detectedSource: 'es' } }));
}

const shared = globalThis as unknown as { __db?: Map<string, unknown> };
/** One store for every copy of this module: the worker is loaded afresh and must see the same one. */
export const db: Map<string, unknown> = (shared.__db ??= new Map());

type Listener = (msg: RuntimeMessage, sender: chrome.runtime.MessageSender, reply: (r: RuntimeResponse) => void) => unknown;
export const EXT = 'chrome-extension://abcdefghijklmnop/';
export const TAB: chrome.runtime.MessageSender = { tab: { id: 1 } as chrome.tabs.Tab, url: 'https://example.invalid/a-chat' };
export const OPTIONS: chrome.runtime.MessageSender = { url: `${EXT}src/options/index.html` };

export async function loadWorker(settings: Partial<Settings> = {}, deeplKey = ''): Promise<{
  ask: (m: RuntimeMessage, s?: chrome.runtime.MessageSender) => Promise<RuntimeResponse>;
  set: (patch: Partial<Settings>) => Promise<unknown>;
}> {
  vi.resetModules();
  vi.stubGlobal('__KT_METRICS__', false);
  vi.stubGlobal('__KT_DEV__', false);
  let listener: Listener | undefined;
  const event = () => ({ addListener: () => undefined, removeListener: () => undefined, hasListener: () => false });
  const area = (m: Record<string, unknown>) => ({
    get: async (k?: string | string[] | null) => (k === null || k === undefined ? { ...m } : Object.fromEntries([k].flat().filter((x) => x in m).map((x) => [x, m[x]]))),
    set: async (w: Record<string, unknown>) => void Object.assign(m, w),
    remove: async (k: string | string[]) => void [k].flat().forEach((x) => delete m[x]),
    setAccessLevel: async () => undefined,
  });
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'abcdefghijklmnop',
      getURL: (p: string) => `${EXT}${p}`,
      getManifest: () => ({ version: '9.9.9', content_scripts: [{ matches: ['https://example.invalid/*'], js: ['c.js'] }] }),
      onMessage: { addListener: (l: Listener) => (listener = l), removeListener: () => undefined },
      onInstalled: event(),
      onSuspend: event(),
      lastError: undefined,
      openOptionsPage: async () => undefined,
    },
    storage: {
      sync: area({ [STORAGE_KEY_SETTINGS]: settings }),
      local: area(deeplKey ? { [STORAGE_KEY_DEEPL_KEY]: deeplKey } : {}),
      session: area({}),
      onChanged: event(),
    },
    alarms: { create: () => undefined, get: async () => ({}), clear: async () => true, onAlarm: event() },
    tabs: { query: async () => [], sendMessage: async () => undefined },
    scripting: { executeScript: async () => [] },
  });
  vi.stubGlobal('fetch', fakeFetch);
  await import('~/background/index');
  const ask = (m: RuntimeMessage, s: chrome.runtime.MessageSender = TAB): Promise<RuntimeResponse> =>
    new Promise((resolve) => {
      listener!(m, s, resolve);
    });
  return { ask, set: (patch) => ask({ type: 'settings.set', payload: patch }, OPTIONS) };
}
