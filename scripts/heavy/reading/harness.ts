/* eslint-disable @typescript-eslint/no-explicit-any -- stand-ins for browser APIs, loosely typed. */
/**
 * The real content script of this site on a page of the test's own, with a simulated worker and
 * translator. Shared: only site.ts differs between Kick and Twitch.
 */
import { vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import * as site from './site';

export { site };

export interface Ask {
  text: string;
  channel: string;
  noCache: boolean;
}
export interface Sim {
  asks: Ask[];
  settings: Settings;
  /** Set to hold every answer until `release()`. */
  hold: boolean;
  held: (() => void)[];
  /** How long an answer takes, in ms. */
  delay: () => number;
  /** 'ok', or the error code the worker answers. */
  outcome: (text: string) => 'ok' | 'saturated' | 'channel_budget' | 'no_provider' | 'throw';
  errors: unknown[];
  release(): void;
  change(patch: Partial<Settings>): void;
  hide(hidden: boolean): void;
  go(path: string): void;
}

/** The translation of the simulated service: the words, in a frame that says whose they are. */
export const tr = (text: string): string => `ZZ ${text}`;

export const tick = (ms = 0): Promise<void> => new Promise((ok) => setTimeout(ok, ms));
export const settle = (): Promise<void> => tick(30);

let copies = 0;

export async function boot(opts: { path?: string; settings?: Partial<Settings>; html?: string; rows?: HTMLElement[] } = {}): Promise<Sim> {
  const listeners: ((msg: unknown, sender: unknown, reply: (r: unknown) => void) => unknown)[] = [];
  let hidden = false;
  const sim: Sim = {
    asks: [],
    settings: { ...defaultSettings(), targetLang: 'fr', ...opts.settings },
    hold: false,
    held: [],
    delay: () => 0,
    outcome: () => 'ok',
    errors: [],
    release() {
      for (const go of sim.held.splice(0)) go();
    },
    change(patch) {
      sim.settings = { ...sim.settings, ...patch };
      for (const l of listeners) l({ type: 'settings.changed' }, {}, () => undefined);
    },
    hide(value) {
      hidden = value;
      document.dispatchEvent(new Event('visibilitychange'));
    },
    go(path) {
      history.pushState(null, '', path);
    },
  };
  const answer = (msg: any): unknown => {
    switch (msg.type) {
      case 'settings.get':
        return { type: 'settings', payload: structuredClone(sim.settings) };
      case 'settings.set': {
        sim.settings = { ...sim.settings, ...msg.payload };
        if (msg.pause) {
          const rest = sim.settings.pausedChannels.filter((c) => c !== msg.pause.slug);
          sim.settings.pausedChannels = msg.pause.on ? [...rest, msg.pause.slug] : rest;
        }
        queueMicrotask(() => listeners.forEach((l) => l({ type: 'settings.changed' }, {}, () => undefined)));
        return { type: 'settings', payload: structuredClone(sim.settings) };
      }
      case 'translate': {
        const { text, channel, noCache, targetLang } = msg.payload as { text: string; channel: string; noCache?: boolean; targetLang: string };
        sim.asks.push({ text, channel, noCache: Boolean(noCache) });
        const how = sim.outcome(text);
        const reply = () =>
          how === 'ok'
            ? { type: 'translate.result', payload: { ok: true, result: { messageId: 'dom', translatedText: tr(text), detectedLang: 'es', provider: 'google', cached: false, targetLang } } }
            : how === 'throw'
              ? undefined
              : { type: 'translate.result', payload: { ok: false, error: { code: how, message: how } } };
        return new Promise((ok) => {
          const later = () => setTimeout(() => ok(reply()), sim.delay());
          if (sim.hold) sim.held.push(later);
          else later();
        });
      }
      default:
        return { type: 'ack' };
    }
  };
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      lastError: undefined,
      getURL: (p: string) => p,
      sendMessage: (msg: unknown, cb?: (r: unknown) => void) => {
        const p = Promise.resolve(answer(msg));
        if (cb) void p.then(cb);
        return cb ? undefined : p;
      },
      onMessage: { addListener: (l: (typeof listeners)[number]) => listeners.push(l), removeListener: () => undefined },
    },
  });
  vi.stubGlobal('fetch', () => Promise.resolve(new Response('{}', { status: 404 })));
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  (window as unknown as { happyDOM: { setURL(u: string): void } }).happyDOM.setURL(site.ORIGIN + (opts.path ?? site.channelPath(`kt${++copies}chan`)));
  document.body.innerHTML = opts.html ?? site.PAGE;
  if (opts.rows) list().append(...opts.rows);
  vi.resetModules();
  // The binary language model, for the module copy the content script gets.
  await import('../../../src/test/lidSetup');
  await import('../../../src/content/index');
  await tick(60);
  return sim;
}

/** Every copy booted before stops at its next turn: a newer name holds the page. */
export async function shutdown(): Promise<void> {
  document.documentElement.setAttribute('data-kt-instance', 'gone');
  document.body.innerHTML = '';
  await tick(20);
}

export const list = (): HTMLElement => document.querySelector<HTMLElement>(site.LIST)!;
export const rows = (): HTMLElement[] => [...list().children] as HTMLElement[];

export function line(user: string, text: string): HTMLElement {
  const row = site.newRow();
  site.fillRow(row, user, text);
  return row;
}
export function say(user: string, text: string): HTMLElement {
  const row = line(user, text);
  list().appendChild(row);
  return row;
}

const WORDS = '.kt-translation > [dir], .kt-translation-inline > [dir], .kt-translation-replace > [dir]';
/** The translations a line shows. */
export const shown = (row: Element): string[] => [...row.querySelectorAll(WORDS)].map((e) => e.textContent ?? '');
export const loading = (row: Element): number => row.querySelectorAll('.kt-loading').length;
export const kept = (root: Element = list()): string[] => [...root.querySelectorAll('.kt-kept-text')].map((e) => e.textContent ?? '');
export const why = (row: Element): string => row.querySelector('[title^="Not translated"]')?.getAttribute('title') ?? '';
