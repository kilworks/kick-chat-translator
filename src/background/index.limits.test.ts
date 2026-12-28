/** The last value a page's request may carry, and the first it may not. */
import { describe, expect, it, vi } from 'vitest';
import { MAX_TEXT_LENGTH } from '~/shared/constants';

vi.hoisted(() => {
  const nothing = { addListener: () => undefined };
  const area = { get: async () => ({}), set: async () => undefined, remove: async () => undefined };
  vi.stubGlobal('chrome', {
    storage: { sync: area, local: area, onChanged: nothing },
    runtime: { onMessage: nothing, onInstalled: nothing, getURL: (p = '') => `chrome-extension://id/${p}`, getManifest: () => ({ version: '0.0.0' }) },
    alarms: { get: async () => ({}), create: async () => undefined, clear: async () => true, onAlarm: nothing },
    tabs: { query: async () => [] },
  });
});

const { validTranslateRequest } = await import('./index');

const good = { messageId: 'm', text: 'hola', targetLang: 'de' };

describe('a translation request from a page', () => {
  it.each([
    ['messageId', 200],
    ['text', MAX_TEXT_LENGTH],
    ['targetLang', 20],
    ['sourceLangHint', 20],
    ['channel', 64],
  ])('takes %s up to its limit and no further', (field, limit) => {
    expect(validTranslateRequest({ ...good, [field]: 'a'.repeat(limit) })).toBe(true);
    expect(validTranslateRequest({ ...good, [field]: 'a'.repeat(limit + 1) })).toBe(false);
  });

  it('refuses what is not an object, and a field of the wrong kind', () => {
    for (const bad of [null, undefined, 'x', 1, { ...good, messageId: 1 }, { ...good, text: null }, { ...good, targetLang: [] }, { ...good, channel: 'a b' }, { ...good, channel: '' }])
      expect(validTranslateRequest(bad), JSON.stringify(bad)).toBe(false);
  });
});
