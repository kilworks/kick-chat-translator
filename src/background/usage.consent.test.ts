/** Nothing is counted without consent, by any of the three doors, and everything is with it. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY_USAGE } from '~/shared/constants';
import type { Settings } from '~/shared/settings';

afterEach(() => vi.unstubAllGlobals());

async function load(usageStats: boolean) {
  const store: Record<string, unknown> = {};
  vi.stubGlobal('chrome', {
    storage: {
      local: {
        get: async (k: string) => (k in store ? { [k]: structuredClone(store[k]) } : {}),
        set: async (o: Record<string, unknown>) => void Object.assign(store, structuredClone(o)),
        remove: async (k: string) => void delete store[k],
      },
    },
    runtime: { getURL: () => 'chrome-extension://id/' },
    alarms: { onAlarm: { addListener: () => undefined } },
  });
  vi.resetModules();
  const usage = await import('./usage');
  usage.installUsage(() => ({ usageStats }) as Settings, () => undefined, Promise.resolve());
  await usage.addUsage({ skipped: 2 }, undefined);
  await usage.recordTranslation('google', false, 40);
  await usage.recordTranslation('google', true);
  await usage.recordProviderError();
  await usage.flushUsage();
  return store[STORAGE_KEY_USAGE] as { counts: Record<string, number>; lat: number[]; seen: number } | undefined;
}

describe('consent to the usage statistics', () => {
  it('counts nothing without it', async () => {
    expect(await load(false)).toBeUndefined();
  });

  it('writes nothing for a line that was being counted when it is withdrawn', async () => {
    const store: Record<string, unknown> = {};
    let read: () => void = () => undefined;
    vi.stubGlobal('chrome', {
      storage: {
        local: {
          get: () => new Promise((resolve) => (read = () => resolve({}))),
          set: async (o: Record<string, unknown>) => void Object.assign(store, structuredClone(o)),
          remove: async (k: string) => void delete store[k],
        },
      },
      runtime: { getURL: () => 'chrome-extension://id/' },
      alarms: { onAlarm: { addListener: () => undefined } },
    });
    vi.resetModules();
    const usage = await import('./usage');
    let usageStats = true;
    usage.installUsage(() => ({ usageStats }) as Settings, () => undefined, Promise.resolve());
    const counted = Promise.all([usage.addUsage({ skipped: 2 }, undefined), usage.recordTranslation('google', false, 40), usage.recordProviderError()]);
    await new Promise((r) => setTimeout(r, 0));
    usageStats = false;
    await usage.dropUsage();
    read();
    await counted;
    await usage.flushUsage();
    expect(store[STORAGE_KEY_USAGE]).toBeUndefined();
  });

  it('counts each thing once with it, and times only what went to the cloud', async () => {
    const day = await load(true);
    expect(day?.counts).toEqual({ skipped: 2, tr_google: 1, tr_cache: 1, err_provider: 1 });
    expect([day?.lat, day?.seen]).toEqual([[40], 1]);
  });
});
