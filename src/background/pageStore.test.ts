import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getHint, getLastLang, INSERT_HINT_KEY, LASTLANG_MAX, setHint, setLastLang } from './pageStore';

/** What a Kick tab asks the worker to remember, and what it refuses. */

const local = new Map<string, unknown>();
let writes = 0;
beforeEach(() => {
  local.clear();
  writes = 0;
  vi.stubGlobal('chrome', {
    storage: {
      local: {
        get: async (k: string | string[]) => Object.fromEntries([k].flat().filter((x) => local.has(x)).map((x) => [x, local.get(x)])),
        set: async (o: Record<string, unknown>) => {
          writes++;
          for (const [k, v] of Object.entries(o)) local.set(k, v);
        },
        remove: async (k: string) => void local.delete(k),
      },
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe('the language of each channel', () => {
  it(`keeps the last ${LASTLANG_MAX} channels, the one picked again last`, async () => {
    for (let i = 0; i < LASTLANG_MAX; i++) await setLastLang(`c${i}`, 'ja');
    await setLastLang('c0', 'fr');
    await setLastLang('new', 'de');
    expect([await getLastLang('c0'), await getLastLang('c1'), await getLastLang('new')]).toEqual(['fr', undefined, 'de']);
  });

  it('writes nothing when the answer held is the same, and writes a changed one', async () => {
    await setLastLang('alpha', 'ja');
    writes = 0;
    await setLastLang('alpha', 'ja');
    expect(writes).toBe(0);
    await setLastLang('alpha', 'ko');
    expect(await getLastLang('alpha')).toBe('ko');
  });

  it('takes over the key an earlier build wrote for that channel', async () => {
    local.set('kt.lastlang.alpha', 'ja');
    expect(await getLastLang('alpha')).toBe('ja');
    await setLastLang('alpha', 'fr');
    expect(local.has('kt.lastlang.alpha')).toBe(false);
    expect(await getLastLang('alpha')).toBe('fr');
  });
});

describe('the count of the writing hint', () => {
  it('takes true and counts from 0 to 1000, and nothing else', async () => {
    for (const good of [0, 1, 1000, true]) expect(await setHint(good)).toBe(true);
    for (const bad of [-1, 1001, 1.5, false, '1', null]) expect(await setHint(bad)).toBe(false);
    expect(await getHint()).toBe(true);
    local.set(INSERT_HINT_KEY, 'yes');
    expect(await getHint()).toBeUndefined();
    local.set(INSERT_HINT_KEY, 3);
    expect(await getHint()).toBe(3);
  });
});
