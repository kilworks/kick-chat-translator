// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { isArabizi } from '~/shared/arabizi';
import { romanisedLanguage } from '~/shared/romanised';
import { getSemanticOverride, isTransliteration } from '~/shared/transliterationGuard';
import { isLaughter, laughterLanguage } from '~/shared/laughter';
import { STORAGE_KEY_SETTINGS, CHANNEL_LANG_MAX } from '~/shared/constants';
import { loadSettings } from '~/shared/settings';
import { normalizeLang } from '~/shared/languages';
import { linkMark } from '~/shared/links';
import { lowerShouted } from '~/shared/normalize';
import { memoriserLangueChaine } from '~/shared/channelLang';
afterEach(() => vi.unstubAllGlobals());
describe('shared code', () => {
  it('stretched English words in -yy are not Russian', () => {
    expect(['sorryy i missed that', 'that was reallyy funnyy', 'im so happyy'].map((s) => romanisedLanguage(s))).toEqual([undefined, undefined, undefined]);
  });
  it('a composed emoji does not blind the guard', () => {
    const heart = '\u2764\uFE0F';
    expect(getSemanticOverride('merci ' + heart, 'ja')).toBe('ありがとう ' + heart);
    expect(isTransliteration('bonjour ' + heart, 'ボンジュール ' + heart, 'ja')).toBe(true);
  });
  it('a laugh beside a joined emoji is a laugh', () => {
    const face = '\u{1F926}\u200D\u2642\uFE0F';
    expect([isLaughter('kkkkk ' + face), laughterLanguage('kkkkk ' + face)]).toEqual([true, 'pt']);
  });
  it('the migration of engineMode is marked done', async () => {
    const sync: Record<string, unknown> = { [STORAGE_KEY_SETTINGS]: { engineMode: 'local-first', engineModeMoved: false } };
    vi.stubGlobal('chrome', { storage: { sync: { get: async () => structuredClone(sync), set: async (o: object) => void Object.assign(sync, o) }, local: { get: async () => ({}), set: async () => undefined } } });
    await loadSettings();
    expect((sync[STORAGE_KEY_SETTINGS] as { engineModeMoved?: boolean }).engineModeMoved).toBe(true);
  });
  it('fil-PH is Filipino', () => {
    expect(normalizeLang('fil-PH')).toBe('tl');
  });
  it('a link mark is not a word of a shouted line', () => {
    const line = 'USA ' + linkMark(0);
    expect(lowerShouted(line)).toBe(line);
  });
  it('a channel named in figures is not the first forgotten', () => {
    let mem: Record<string, string> = {};
    for (let i = 1; i < CHANNEL_LANG_MAX; i++) mem = memoriserLangueChaine(mem, 'chan' + i, 'fr');
    mem = memoriserLangueChaine(mem, '12345', 'ja');
    mem = memoriserLangueChaine(mem, 'chan_new', 'es');
    expect([mem['12345'], mem['chan1']]).toEqual(['ja', undefined]);
  });
});

describe('figures beside accented words', () => {
  it('are not Arabic', () => {
    expect(['les 3èmes', 'hace 7días'].map((s) => isArabizi(s))).toEqual([false, false]);
  });
});

describe('a device named with its model number', () => {
  it('is not Arabic', () => {
    expect(['got a rtx3070ti', 'my rtx4070super', 'rtx3080ti', 'new s23ultra', 's24 plus'].map((x) => isArabizi(x))).toEqual([false, false, false, false, false]);
  });
});

describe('two figures that are two Arabic letters', () => {
  it('are still read as Arabic', () => {
    expect(['ma32oul', 'ma32ad', 'ma39oul'].map((x) => isArabizi(x))).toEqual([true, true, true]);
  });
});
