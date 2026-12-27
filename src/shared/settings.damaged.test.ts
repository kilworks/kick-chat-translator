import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { STORAGE_KEY_DEEPL_KEY, STORAGE_KEY_MYMEMORY_EMAIL, STORAGE_KEY_SETTINGS } from './constants';
import { defaultSettings, loadSettings, saveSettings } from './settings';

/**
 * Stored settings this build cannot fully read: a newer version on another synced
 * device wrote a value unknown here, or a record was damaged. What cannot be read
 * costs that setting only, never the others, and never what the next save writes.
 */

const sync = new Map<string, unknown>();
const local = new Map<string, unknown>();
const area = (m: Map<string, unknown>) => ({
  get: (k: string) => Promise.resolve(m.has(k) ? { [k]: m.get(k) } : {}),
  set: (o: Record<string, unknown>) => {
    for (const [k, v] of Object.entries(o)) m.set(k, v);
    return Promise.resolve();
  },
  remove: (k: string) => Promise.resolve(void m.delete(k)),
});

beforeEach(() => {
  sync.clear();
  local.clear();
  vi.stubGlobal('chrome', { storage: { sync: area(sync), local: area(local) } });
});
afterEach(() => vi.unstubAllGlobals());

const mine = { targetLang: 'ja', blacklistUsers: ['someone'], glossary: ['a->b'], pauseWhenHidden: false };
const stored = (extra: Record<string, unknown>) => sync.set(STORAGE_KEY_SETTINGS, { ...defaultSettings(), ...mine, ...extra });
const blob = () => sync.get(STORAGE_KEY_SETTINGS) as Record<string, unknown>;

describe('a stored value this build cannot read', () => {
  it.each<[string, Record<string, unknown>]>([
    ['an interface language from a newer version', { uiLang: 'sw' }],
    ['a display style from a newer version', { displayStyle: 'bubble' }],
    ['a number out of bounds', { cacheMaxEntries: 9_000_000 }],
    ['a list of the wrong type', { channelLangs: 'oops' }],
  ])('%s costs that setting only, and the next save keeps the rest', async (_name, extra) => {
    stored(extra);
    const read = await loadSettings();
    expect(read).toMatchObject(mine);
    const key = Object.keys(extra)[0] as keyof ReturnType<typeof defaultSettings>;
    expect(read[key]).toEqual(defaultSettings()[key]);
    await saveSettings({ showOriginal: false });
    expect(blob()).toMatchObject({ ...mine, showOriginal: false });
  });

  it('keeps the engines the reader had when one in the list is unknown, and adds none back', async () => {
    stored({ providerOrder: ['newengine', 'google'] });
    expect((await loadSettings()).providerOrder).toEqual(['google']);
  });

  it('keeps the default engines when every stored one is unknown', async () => {
    stored({ providerOrder: ['newengine'] });
    expect((await loadSettings()).providerOrder).toEqual(defaultSettings().providerOrder);
  });

  it('does not take a longer chain for the old default one', async () => {
    stored({ providerOrder: ['google', 'mymemory', 'lingva', 'newengine'] });
    expect((await loadSettings()).providerOrder).toEqual(['google', 'mymemory', 'lingva']);
  });

  it('a record that is not an object reads as the defaults', async () => {
    sync.set(STORAGE_KEY_SETTINGS, 'garbage');
    expect(await loadSettings()).toEqual(defaultSettings());
  });

  it.each([STORAGE_KEY_DEEPL_KEY, STORAGE_KEY_MYMEMORY_EMAIL])('a damaged %s on this device does not stop settings from saving', async (key) => {
    local.set(key, 42);
    await saveSettings({ targetLang: 'fr' });
    expect((await loadSettings()).targetLang).toBe('fr');
  });
});
