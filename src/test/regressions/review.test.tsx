// @vitest-environment happy-dom
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, expect, it, vi } from 'vitest';
import { confidentLanguage, detectLanguageWithBrowser, setSyncLidPredictor } from '~/content/langDetect';
import { localEngine } from '~/content/localEngine';
import { EngineCard } from '~/options/sections/EngineCard';
import { FilterSection } from '~/options/sections/FilterSection';
import { isArabizi } from '~/shared/arabizi';
import { translationReport } from '~/shared/report';
import { romanisedLanguage } from '~/shared/romanised';
import { defaultSettings, type Settings } from '~/shared/settings';

const host = () => document.body.appendChild(document.createElement('div'));
const tick = (ms = 0) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = ''; });

it.each(['my rtx3090ti is dead', 'ak47s are broken', 's23fe', 'x570e', 'b350m board', 'f35s are cool', 'ak47😂'])('%s is not arabizi', (line) => {
  expect(isArabizi(line)).toBe(false);
});
it.each(['hada ma39oul', 'ma39oula', 'ma32oul', 'sa77'])('%s still is', (line) => {
  expect(isArabizi(line)).toBe(true);
});

it('takes no stretched English word for Russian', () => {
  expect(['actuallyy', 'literallyy', 'finallyy', 'babyy', 'familyy', 'storyy', 'enemyy'].filter((w) => romanisedLanguage(w))).toEqual([]);
  expect(['krasnyy', 'dobryy', 'novyy', 'malyy'].map((w) => romanisedLanguage(w))).toEqual(['ru', 'ru', 'ru', 'ru']);
});

it('reads a Finnish verb that opens on y, not a stretched English word', () => {
  expect(['yhtyy', 'yltyy', 'ylittyy'].map((w) => confidentLanguage(w))).toEqual(['fi', 'fi', 'fi']);
  expect(['yayy', 'yuppyy', 'yeyy'].map((w) => confidentLanguage(w))).toEqual([undefined, undefined, undefined]);
});

it('lets the browser correct a leaning between neighbours', async () => {
  setSyncLidPredictor(() => undefined);
  vi.stubGlobal('chrome', { i18n: { detectLanguage: async () => ({ isReliable: true, languages: [{ language: 'et', percentage: 100 }] }) } });
  expect(await detectLanguageWithBrowser('xqzt taas wvbn')).toBe('et');
});

it('leaves no end of a name that a symbol glues to a word', () => {
  const out = translationReport({ original: '@john-doe😂hello', translated: '@john-doe bonjour 😂', from: 'en', to: 'fr', provider: 'google' }, 'Wrong meaning', '', '1.0');
  expect(out).not.toContain('doe');
});

it('joins a download another page started', async () => {
  vi.stubGlobal('Translator', { availability: async () => 'downloading', create: async () => ({ translate: async () => 'x' }) });
  await localEngine.probe('sv', 'en');
  await localEngine.download([{ src: 'sv', tgt: 'en' }]);
  expect(localEngine.isReady('sv', 'en')).toBe(true);
});

it('says the other models wait while one downloads', async () => {
  vi.stubGlobal('Translator', { availability: async () => 'downloadable', create: () => new Promise(() => {}) });
  const h = host();
  await act(() => render(<EngineCard settings={{ ...defaultSettings(), targetLang: 'en' }} onPatch={() => {}} />, h));
  await tick(20);
  const chips = () => [...h.querySelectorAll<HTMLButtonElement>('button[data-state]')];
  await act(() => chips()[0]!.click());
  expect(chips().map((c) => c.getAttribute('aria-disabled'))).not.toContain(null);
});

it('sends a refused list again once it is typed over', async () => {
  const sent: string[][] = [];
  const h = host();
  await act(() => render(<FilterSection settings={{ ...defaultSettings(), whitelistChannels: ['zz_start'] }} onPatch={(p: Partial<Settings>) => p.whitelistChannels && sent.push(p.whitelistChannels)} />, h));
  const box = [...h.querySelectorAll('textarea')].find((a) => a.value === 'zz_start')!;
  const type = async (v: string) => { await act(() => { box.value = v; box.dispatchEvent(new Event('input', { bubbles: true })); }); await tick(650); };
  box.dispatchEvent(new Event('focus'));
  await type('zz_start\nfoo');
  await type('zz_start\nfoo ');
  expect(sent).toEqual([['zz_start', 'foo'], ['zz_start', 'foo']]);
});

