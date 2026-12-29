/** What a page may ask the worker to write or spend, at its limits, and what the worker's own triggers do. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_TEXT_LENGTH, STORAGE_KEY_SETTINGS } from '~/shared/constants';

const spy = vi.hoisted(() => ({ pruned: 0 }));
vi.mock('./cache', () => ({
  TranslationCache: class {
    setConfig(): void {}
    async warm(): Promise<void> {}
    async prune(): Promise<void> {
      spy.pruned++;
    }
  },
  warmTargets: () => [],
}));
vi.mock('./keepalive', () => ({ listenKeepalive: () => undefined, armKeepalive: () => undefined, installKeepalive: async () => undefined, onLastTabGone: () => undefined }));
vi.mock('./updateChecker', () => ({ installUpdateCheck: () => undefined, getUpdateStatus: async () => ({}) }));

afterEach(() => vi.unstubAllGlobals());

type Fn = (...a: unknown[]) => unknown;

async function boot() {
  const sync: Record<string, unknown> = {};
  const injected: unknown[] = [];
  const on: Record<string, Fn> = {};
  // Every listener of an event is kept: the usage counts and the cache each listen to the alarms.
  const all: Record<string, Fn[]> = {};
  const hook = (name: string) => ({
    addListener: (f: Fn) => {
      (all[name] ??= []).push(f);
      on[name] = (...a) => all[name]!.map((g) => g(...a))[0];
    },
  });
  let written = true;
  const area = (store: Record<string, unknown>) => ({
    get: async () => structuredClone(store),
    set: async (o: Record<string, unknown>) => void Object.assign(store, structuredClone(o)),
    remove: async () => undefined,
  });
  vi.stubGlobal('chrome', {
    storage: { sync: area(sync), local: area({}), onChanged: { addListener: () => undefined } },
    runtime: { onMessage: hook('message'), onInstalled: hook('installed'), getManifest: () => ({ version: '0.0.0' }), getURL: (p = '') => `chrome-extension://id/${p}` },
    alarms: { get: async () => ({}), create: async () => undefined, clear: async () => true, onAlarm: hook('alarm') },
    commands: { onCommand: hook('command') },
    scripting: { executeScript: async (i: unknown) => (injected.push(i), [{ result: written }]) },
    tabs: { query: async () => [], sendMessage: async () => undefined },
  });
  vi.resetModules();
  await import('./index');
  const tab = { url: 'https://example.invalid/', tab: { id: 1 }, frameId: 0 };
  const ask = (msg: unknown): Promise<{ type: string }> => new Promise((ok) => on.message!(msg, tab, ok));
  const stored = () => (sync[STORAGE_KEY_SETTINGS] ?? {}) as { enabled?: boolean; composeEnabled?: boolean };
  return { ask, on, injected, stored, refuseWrite: () => (written = false) };
}

const tick = () => new Promise((r) => setTimeout(r, 30));

describe('the worker at its limits', () => {
  it('writes into the editor only what a message box can hold', async () => {
    const w = await boot();
    const long = 'a'.repeat(MAX_TEXT_LENGTH);
    for (const parts of [undefined, 'ab', [], Array<string>(201).fill('a'), ['a', 1], [`${long}a`]])
      expect((await w.ask({ type: 'compose.write', parts, box: 'b' })).type, JSON.stringify(parts)?.slice(0, 40)).toBe('error');
    for (const box of [undefined, 1, 'b'.repeat(65)]) expect((await w.ask({ type: 'compose.write', parts: ['a'], box })).type).toBe('error');
    expect(w.injected).toHaveLength(0);
    for (const parts of [Array<string>(200).fill('a'), [long]]) expect((await w.ask({ type: 'compose.write', parts, box: 'b' })).type).toBe('ack');
    w.refuseWrite();
    expect((await w.ask({ type: 'compose.write', parts: ['a'], box: 'b' })).type).toBe('error');
  });

  it('turns each feature over from its shortcut, and nothing from another', async () => {
    const w = await boot();
    await tick();
    w.on.command!('something-else');
    await tick();
    expect(w.stored()).toEqual({});
    w.on.command!('toggle-translation');
    await tick();
    expect([w.stored().enabled, w.stored().composeEnabled]).toEqual([false, true]);
    w.on.command!('toggle-compose');
    await tick();
    expect([w.stored().enabled, w.stored().composeEnabled]).toEqual([false, false]);
  });

  it('prunes the cache on its own alarm only', async () => {
    const w = await boot();
    spy.pruned = 0;
    w.on.alarm!({ name: 'something-else' });
    await tick();
    expect(spy.pruned).toBe(0);
    w.on.alarm!({ name: 'kt.cachePrune' });
    await tick();
    expect(spy.pruned).toBe(1);
  });
});
