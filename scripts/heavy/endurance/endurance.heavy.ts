/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-base-to-string -- stand-ins for browser APIs, async and loosely typed. */
/**
 * Hours of fast chat over the real content script and the real worker, on a simulated clock,
 * with a simulated translator. Lines come, are trimmed, recycled, deleted and edited, the list
 * is drawn again, the tab is hidden and shown, channels change, settings change.
 *
 * Properties: nothing throws, no line holds two translations, a translation is that of the words
 * on its line, a deleted line holds none, nothing stays on "…", every line still on screen ends
 * translated or says why not, and listeners, observers and timers do not pile up.
 *
 *   ENDURANCE_LINES=100000 ENDURANCE_SEED=1 npx vitest run --config scripts/heavy/vitest.config.ts endurance
 */
import { expect, it, vi } from 'vitest';
import * as site from './site';

const { idb } = vi.hoisted(() => ({ idb: new Map<string, unknown>() }));
vi.mock('idb-keyval', () => {
  const req = <T>(result: T) => ({ result }) as unknown as IDBRequest<T>;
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

const LINES = Number(process.env.ENDURANCE_LINES ?? 100_000);
const SEED = Number(process.env.ENDURANCE_SEED ?? 20261228);
let seed = SEED >>> 0;
const rnd = (): number => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
const int = (n: number): number => Math.floor(rnd() * n);
const pick = <T>(a: readonly T[]): T => a[int(a.length)]!;

// ─── A browser small enough for one content script and one worker ───────────
type Listener = (msg: any, sender: any, reply: (r: unknown) => void) => unknown;
const workerListeners: Listener[] = [];
const pageListeners: Listener[] = [];
let listeningAs: Listener[] = workerListeners;
const EXT = 'chrome-extension://abcdefghijklmnopabcdefghijklmnop/';
const areas: Record<string, Map<string, unknown>> = { sync: new Map(), local: new Map(), session: new Map() };
let storageWrites = 0;
const changed = new Set<(c: unknown, area: string) => void>();
const onChanged = { addListener: (l: (c: unknown, area: string) => void) => void changed.add(l), removeListener: (l: (c: unknown, area: string) => void) => void changed.delete(l) };
const area = (name: string) => ({
  get: async (keys?: unknown) => {
    const m = areas[name]!;
    const ks = keys === undefined || keys === null ? [...m.keys()] : typeof keys === 'string' ? [keys] : Array.isArray(keys) ? keys : Object.keys(keys);
    return Object.fromEntries(ks.filter((k) => m.has(k)).map((k) => [k, structuredClone(m.get(k))]));
  },
  set: async (items: Record<string, unknown>) => {
    storageWrites++;
    const changes: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(items)) {
      changes[k] = { oldValue: areas[name]!.get(k), newValue: v };
      areas[name]!.set(k, structuredClone(v));
    }
    // The worker tells the tabs of a change from here: without it no setting reached the page.
    for (const l of [...changed]) queueMicrotask(() => l(changes, name));
  },
  remove: async (keys: string | string[]) => void [keys].flat().forEach((k) => areas[name]!.delete(k)),
  clear: async () => areas[name]!.clear(),
  getBytesInUse: async () => 0,
  setAccessLevel: async () => undefined,
  onChanged: { addListener: () => undefined, removeListener: () => undefined },
});
const noop = { addListener: () => undefined, removeListener: () => undefined, hasListener: () => false };
let sent = 0;
function deliver(to: Listener[], msg: unknown, sender: unknown): Promise<unknown> {
  return new Promise((resolve) => {
    let kept = false;
    for (const l of [...to]) kept = l(structuredClone(msg), sender, (r) => resolve(structuredClone(r))) === true || kept;
    if (!kept) queueMicrotask(() => resolve(undefined));
  });
}
const chromeStub = {
  runtime: {
    id: 'abcdefghijklmnopabcdefghijklmnop',
    lastError: undefined,
    getURL: (p: string) => EXT + p,
    getManifest: () => ({ version: '9.9.9', content_scripts: [{ matches: [`${site.ORIGIN}/*`], js: ['content.js'] }] }),
    sendMessage: (msg: unknown, cb?: (r: unknown) => void) => {
      sent++;
      const p = deliver(workerListeners, msg, { id: 'abcdefghijklmnopabcdefghijklmnop', url: location.href, frameId: 0, tab: { id: 1, url: location.href } });
      if (cb) void p.then(cb);
      return cb ? undefined : p;
    },
    onMessage: {
      addListener: (l: Listener) => listeningAs.push(l),
      removeListener: (l: Listener) => {
        for (const list of [workerListeners, pageListeners]) if (list.includes(l)) list.splice(list.indexOf(l), 1);
      },
    },
    onInstalled: noop,
    onSuspend: noop,
    onStartup: noop,
    openOptionsPage: async () => undefined,
    getPlatformInfo: async () => ({ os: 'linux' }),
    setUninstallURL: async () => undefined,
  },
  storage: { sync: area('sync'), local: area('local'), session: area('session'), onChanged },
  alarms: { create: async () => undefined, clear: async () => true, get: async () => undefined, getAll: async () => [], onAlarm: noop },
  tabs: { query: async () => [{ id: 1, url: location.href }], sendMessage: async (_id: number, msg: unknown) => deliver(pageListeners, msg, { id: 'abcdefghijklmnopabcdefghijklmnop' }) },
  scripting: { executeScript: async () => [] },
  permissions: { onAdded: noop, onRemoved: noop, contains: async () => true },
  commands: { onCommand: noop },
  action: { setBadgeText: async () => undefined, setBadgeBackgroundColor: async () => undefined, setTitle: async () => undefined },
  i18n: { getUILanguage: () => 'en-US', getMessage: () => '' },
};

// ─── The translator: the text back, marked; sometimes slow, refused or silent ─
let calls = 0;
let linesAsked = 0;
let trouble = 0;
const json = (v: unknown) => new Response(JSON.stringify(v), { status: 200, headers: { 'content-type': 'application/json' } });
async function fakeFetch(input: unknown, init?: { body?: unknown; signal?: AbortSignal }): Promise<Response> {
  const u = new URL(String(input));
  if (u.hostname !== 'translate.googleapis.com') return new Response('{}', { status: u.hostname.includes('mymemory') ? 500 : 404 });
  calls++;
  const roll = rnd();
  const ms = roll < 0.002 ? 40_000 : 20 + int(300) + (roll > 0.98 ? 3000 : 0);
  await new Promise<void>((ok, ko) => {
    const t = setTimeout(ok, ms);
    init?.signal?.addEventListener('abort', () => {
      clearTimeout(t);
      ko(new DOMException('aborted', 'AbortError'));
    });
  });
  if (trouble > 0 && rnd() < 0.7) return new Response('no', { status: pick([429, 500, 503]) });
  if (u.pathname.endsWith('/t')) {
    const qs = new URLSearchParams(String(init?.body ?? '')).getAll('q');
    linesAsked += qs.length;
    return json(qs.map((q) => [`T:${q}`, 'es']));
  }
  linesAsked++;
  const q = u.searchParams.get('q') ?? '';
  return json([[[`T:${q}`, q]], null, 'es']);
}

// ─── What piles up ───────────────────────────────────────────────────────────
const listeners = new Set<string>();
let observers = 0;
let liveObservers = 0;
function countHeld(): void {
  let id = 0;
  const ids = new WeakMap<object, number>();
  const key = (fn: unknown): number => {
    const f = fn as object;
    if (!ids.has(f)) ids.set(f, ++id);
    return ids.get(f)!;
  };
  for (const [name, t] of [['document', document], ['window', window]] as const) {
    const add = t.addEventListener.bind(t);
    const rm = t.removeEventListener.bind(t);
    t.addEventListener = ((type: string, fn: any, o?: any) => {
      const k = `${name}:${type}:${key(fn)}:${typeof o === 'boolean' ? o : Boolean(o?.capture)}`;
      listeners.add(k);
      o?.signal?.addEventListener('abort', () => listeners.delete(k));
      add(type, fn, o);
    }) as typeof t.addEventListener;
    t.removeEventListener = ((type: string, fn: any, o?: any) => {
      listeners.delete(`${name}:${type}:${key(fn)}:${typeof o === 'boolean' ? o : Boolean(o?.capture)}`);
      rm(type, fn, o);
    }) as typeof t.removeEventListener;
  }
  const Real = window.MutationObserver;
  class Counted extends Real {
    private on = false;
    override observe(target: Node, options?: MutationObserverInit): void {
      if (!this.on) liveObservers++;
      this.on = true;
      observers++;
      super.observe(target, options);
    }
    override disconnect(): void {
      if (this.on) liveObservers--;
      this.on = false;
      super.disconnect();
    }
  }
  vi.stubGlobal('MutationObserver', Counted);
}

// ─── The page ────────────────────────────────────────────────────────────────
const WINDOW = 60;
const list = (): HTMLElement => document.querySelector<HTMLElement>(site.LIST)!;
const users = Array.from({ length: 400 }, (_, i) => `viewer_${i}`);
const words = 'hola amigo que tal estas gracias partida muy bien quiero jugar contigo ayer pero porque vamos equipo'.split(' ');
const phrase = (k: number): string => Array.from({ length: k }, () => pick(words)).join(' ');
const copypasta = ['vamos equipo que ganamos', 'que partida tan buena', 'saludos desde aqui amigos'];
let token = 0;
let written = 0;
function line(): string {
  const r = rnd();
  if (r < 0.08) return pick(copypasta);
  if (r < 0.12) return '😂😂🔥'.repeat(1 + int(5));
  const t = `zz${++token}zz`;
  if (r < 0.14) return `${t} ${phrase(50)}`;
  if (r < 0.18) return `${t} mira https://example.test/p/${token}?a=1&b=2 muy bueno`;
  return `${t} ${phrase(2 + int(8))}`;
}
function write(row: HTMLElement): void {
  written++;
  site.fillRow(row, pick(users), line());
}
let recycle = false;
function addLine(): void {
  const l = list();
  if (!l) return;
  let row: HTMLElement;
  if (recycle && l.children.length >= WINDOW) {
    row = l.firstElementChild as HTMLElement;
    write(row);
  } else {
    row = site.newRow();
    write(row);
  }
  l.appendChild(row);
  while (l.children.length > WINDOW) l.firstElementChild!.remove();
}
const someRow = (): HTMLElement | undefined => {
  const c = list()?.children;
  return c?.length ? (c[int(c.length)] as HTMLElement) : undefined;
};

let hidden = false;
const setHidden = (h: boolean): void => {
  hidden = h;
  document.dispatchEvent(new Event('visibilitychange'));
};

const TR = '.kt-translation, .kt-translation-inline, .kt-translation-replace';
const tokens = (s: string): string => (s.match(/zz\d+zz/g) ?? []).join();
interface Report {
  rows: number;
  translated: number;
  why: Record<string, number>;
  bad: string[];
}
function check(settled = true): Report {
  const report: Report = { rows: 0, translated: 0, why: {}, bad: [] };
  const why = (k: string) => (report.why[k] = (report.why[k] ?? 0) + 1);
  for (const row of list().children) {
    report.rows++;
    const own = site.textNode(row)?.textContent ?? '';
    const trs = row.querySelectorAll(TR);
    const errors = row.querySelectorAll('.kt-error');
    const loading = row.querySelectorAll('.kt-loading');
    const bad = (k: string) => report.bad.push(`${k}: ${row.outerHTML.slice(0, 500)}`);
    if (trs.length + errors.length + loading.length > 1) bad('two artifacts');
    if (settled && loading.length) bad('stuck on …');
    if (!own && trs.length) bad('translation on a deleted line');
    if (trs[0]) {
      report.translated++;
      const said = trs[0].querySelector('span[dir]')?.textContent ?? '';
      if (tokens(own) ? tokens(said) !== tokens(own) : !said.includes(own.slice(0, 20))) bad(`translation of another line (${said.slice(0, 60)})`);
      const link = /https:\/\/\S+/.exec(own)?.[0];
      if (link && !said.includes(link)) bad('link lost');
    } else if (own && settled) {
      const title = row.querySelector('[title^="Not translated"]')?.getAttribute('title');
      if (errors.length) why('failed, with retry');
      else if (title) why(title);
      else why('bare');
    }
  }
  return report;
}

it(`${LINES} lines of fast chat, seed ${SEED}`, async () => {
  const thrown: string[] = [];
  process.on('unhandledRejection', (e) => thrown.push(String(e)));
  const error = console.error;
  console.error = (...a: unknown[]) => void thrown.push(a.map(String).join(' '));

  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  vi.setSystemTime(new Date('2026-12-28T20:00:00Z'));
  vi.stubGlobal('chrome', chromeStub);
  vi.stubGlobal('fetch', vi.fn(fakeFetch));
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  countHeld();
  (window as unknown as { happyDOM: { setURL(u: string): void } }).happyDOM.setURL(site.ORIGIN + site.channelPath('channela'));
  document.body.innerHTML = site.PAGE;
  for (let i = 0; i < 20; i++) addLine();

  await import('~/background/index');
  await vi.advanceTimersByTimeAsync(100);
  listeningAs = pageListeners;
  const worker = (msg: unknown) => deliver(workerListeners, msg, { id: chromeStub.runtime.id, url: `${EXT}src/options/index.html` });
  void worker({ type: 'settings.set', payload: { targetLang: 'fr', perChannelBudgetPerMin: 2000 } });
  await vi.advanceTimersByTimeAsync(500);
  await import('~/content/index');
  await vi.advanceTimersByTimeAsync(2000);

  const settle = async (): Promise<void> => {
    trouble = 0;
    setHidden(false);
    await vi.advanceTimersByTimeAsync(45_000);
    // The reader stops scrolling: lines left bare for the moment are asked again.
    for (let i = 0; i < 3; i++) {
      list().dispatchEvent(new Event('scroll'));
      await vi.advanceTimersByTimeAsync(30_000);
    }
  };

  const held: { lines: number; listeners: number; observers: number; timers: number; nodes: number }[] = [];
  const totals: Record<string, number> = {};
  const failures: string[] = [];
  const ops: Record<string, number> = {};
  const recent: string[] = [];
  const op = (k: string) => {
    ops[k] = (ops[k] ?? 0) + 1;
    recent.push(`${k}@${steps}`);
    if (recent.length > 5) recent.shift();
  };
  const t0 = performance.now();
  const wall = process.hrtime.bigint();
  let checkpoints = 0;
  let checked = 0;
  let checkedLive = 0;
  let steps = 0;
  let next = 500;
  let rate = 100;
  let keep = false;
  while (written < LINES) {
    const r = rnd();
    if (r < 0.01) rate = pick([1, 10, 50, 100, 200]);
    else if (r < 0.012) { recycle = !recycle; op('recycle switched'); }
    else if (r < 0.04) { const row = someRow(); if (row && site.textNode(row)) { site.deleteRow(row); op('line deleted'); } }
    else if (r < 0.05) { const row = someRow(); if (row && site.textNode(row)) { write(row); op('line rewritten in place'); } }
    else if (r < 0.053) { const row = someRow(); row?.querySelector(TR)?.remove(); op('translation taken out by the site'); }
    else if (r < 0.055) {
      // The site draws the whole list again, rows and all.
      const l = list();
      const fresh = l.cloneNode(false) as HTMLElement;
      l.replaceWith(fresh);
      for (let i = 0; i < 20; i++) addLine();
      op('list redrawn');
    } else if (r < 0.0565) { document.querySelector('#kt-floating-bar')?.remove(); op('bar thrown away by the site'); }
    else if (r < 0.058) { setHidden(!hidden); op('tab hidden or shown'); }
    else if (r < 0.0595) {
      history.pushState(null, '', site.ORIGIN + site.channelPath(pick(['channela', 'channelb', 'channelc'])));
      // The address changes first, then the site draws the new channel's chat. Lines of the channel left
      // that stayed on screen would rightly never be translated under the new one.
      await vi.advanceTimersByTimeAsync(int(400));
      list().innerHTML = '';
      for (let i = 0; i < 10; i++) addLine();
      op('channel changed');
    } else if (r < 0.061) {
      // Hover one time in five: its lines stay untranslated until pointed at.
      void worker({ type: 'settings.set', payload: { displayStyle: rnd() < 0.8 ? pick(['below', 'inline', 'replace']) : 'hover' } });
      op('style changed');
    } else if (r < 0.0618) { void worker({ type: 'settings.set', payload: { enabled: false } }); await vi.advanceTimersByTimeAsync(int(3000)); void worker({ type: 'settings.set', payload: { enabled: true } }); op('off and on'); }
    else if (r < 0.0624) { keep = !keep; void worker({ type: 'settings.set', payload: { keepDeleted: keep } }); op('keep deleted switched'); }
    else if (r < 0.0632) { trouble = 1; await vi.advanceTimersByTimeAsync(int(4000)); trouble = 0; op('translator in trouble'); }
    else if (r < 0.064) { void worker({ type: 'settings.set', payload: { perChannelBudgetPerMin: pick([10, 200, 2000]) } }); op('budget changed'); }

    const step = 100;
    const n = Math.max(rate >= 10 ? 1 : 0, Math.round((rate * step) / 1000));
    for (let i = 0; i < n; i++) addLine();
    await vi.advanceTimersByTimeAsync(rate < 10 ? 1000 : step);
    // While the chat runs: never two artifacts, never the words of another line.
    // Not while hidden: nothing is followed then, and nobody sees it. The first sweep after the tab is shown is checked.
    if ((++steps % 7 === 0 || (ops['tab hidden or shown'] && recent.at(-1)?.startsWith('tab'))) && !hidden && list()) {
      const live = check(false);
      checkedLive += live.rows;
      for (const b of live.bad) if (failures.length < 20) failures.push(`line ${written}, running (hidden ${hidden}, last ${recent.join()}): ${b}`);
    }

    if (written >= next || written >= LINES) {
      next += 500;
      checkpoints++;
      void worker({ type: 'settings.set', payload: { enabled: true, displayStyle: 'below', perChannelBudgetPerMin: 2000, pausedChannels: [] } });
      await vi.advanceTimersByTimeAsync(200);
      await settle();
      const rep = check();
      checked += rep.rows;
      totals.translated = (totals.translated ?? 0) + rep.translated;
      for (const [k, v] of Object.entries(rep.why)) totals[k] = (totals[k] ?? 0) + v;
      for (const b of rep.bad) if (failures.length < 20) failures.push(`line ${written}: ${b}`);
      if (rep.why.bare && failures.length < 20) {
        const bare = [...list().children].find((row) => site.textNode(row) && !row.querySelector(`${TR}, .kt-error, [title^="Not translated"]`));
        failures.push(`line ${written}: bare after settling: ${bare?.outerHTML.slice(0, 400)}`);
      }
      held.push({ lines: written, listeners: listeners.size, observers: liveObservers, timers: vi.getTimerCount(), nodes: document.getElementsByTagName('*').length });
    }
  }

  const stats = (await worker({ type: 'stats.get' })) as { payload: { totalRequests: number; totalErrors: number; throttled?: number } };
  console.error = error;
  const seconds = Number(process.hrtime.bigint() - wall) / 1e9;
  process.stdout.write(
    `${JSON.stringify({ seed: SEED, written, simulatedMinutes: Math.round((performance.now() - t0) / 60_000), seconds: Math.round(seconds), checkpoints, checked, checkedLive, totals, ops, calls, linesAsked, messages: sent, storageWrites, observersEver: observers, stats: stats.payload, held: [held[0], held[held.length >> 1], held.at(-1)], cacheRows: idb.size })}\n`,
  );
  expect(thrown.slice(0, 5)).toEqual([]);
  expect(failures).toEqual([]);
  // Nothing piles up over the session: what is held at the end is what was held early on.
  const early = held[1] ?? held[0]!;
  const late = held.at(-1)!;
  expect(late.listeners).toBeLessThanOrEqual(early.listeners + 4);
  expect(late.observers).toBeLessThanOrEqual(early.observers + 2);
  expect(late.timers).toBeLessThanOrEqual(early.timers + 10);
  expect(document.querySelectorAll('#kt-floating-bar, #kt-float-lang-menu').length).toBeLessThanOrEqual(2);
});
