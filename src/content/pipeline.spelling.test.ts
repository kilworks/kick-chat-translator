import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));
vi.mock('./injector', () => ({
  inject: vi.fn(),
  incrementFloatingCount: vi.fn(),
  armHoverTranslate: vi.fn(),
  markSkipped: vi.fn(),
  removeAllArtifacts: vi.fn(),
  showError: vi.fn(),
  showLoading: vi.fn(),
  showThrottleIndicator: vi.fn(),
  showLangBlocked: vi.fn(),
  showToast: vi.fn(),
  updateActiveProvider: vi.fn(),
}));
vi.mock('./localEngine', () => ({
  localEngine: { present: () => false, noteSeen: vi.fn(), isReady: () => false, translate: vi.fn() },
}));
vi.mock('./memcache', () => ({ memCache: { get: () => undefined, set: vi.fn() } }));

import { TranslationPipeline } from './pipeline';
import { inject } from './injector';
import { forgetTables } from './nativeSpelling';
import { defaultSettings } from '~/shared/settings';

const flush = () => new Promise((r) => setTimeout(r, 0));
const domMsg = (line: string, username = 'user') => {
  const rowElement = document.createElement('div');
  rowElement.className = 'chat-line__message';
  const injectionTarget = document.createElement('span');
  injectionTarget.className = 'font-normal';
  injectionTarget.setAttribute('data-a-target', 'chat-message-text');
  injectionTarget.textContent = line;
  rowElement.appendChild(injectionTarget);
  document.body.appendChild(rowElement);
  return { rowElement, injectionTarget, id: 'l1', text: line, channel: 'chan', username, isBot: false };
};
const reader = (settings: Partial<ReturnType<typeof defaultSettings>> = {}) =>
  new TranslationPipeline({ ...defaultSettings(), enabled: true, targetLang: 'fr', pauseWhenHidden: false, localEnabled: false, ...settings });

interface Asked {
  text: string;
  sourceLangHint?: string;
  skipCacheWrite?: boolean;
}
const asked = (): Asked[] => sendMock.mock.calls.map(([m]) => m as { type: string; payload: Asked }).filter((m) => m.type === 'translate').map((m) => m.payload);
const shown = (): string[] => vi.mocked(inject).mock.calls.map((c) => (c[1] as { translatedText: string }).translatedText);

/** The worker: the tables of the package, and `answer` for a translation. */
const worker = (answer: (text: string) => string): void => {
  sendMock.mockImplementation((m: { type: string; lang: string; payload: Asked }) => {
    if (m.type === 'spelling.table') return Promise.resolve({ type: 'spelling.table', payload: readFileSync(resolve(import.meta.dirname, `../../public/spelling/${m.lang}.txt`), 'utf8') });
    return Promise.resolve({ type: 'translate.result', payload: { ok: true, result: { translatedText: answer(m.payload.text), detectedLang: 'auto', provider: 'google', cached: false } } });
  });
};

describe('TranslationPipeline, a line typed without its letters', () => {
  beforeEach(() => {
    forgetTables();
    sendMock.mockReset();
    vi.mocked(inject).mockClear();
    document.body.replaceChildren();
    worker(() => 'traduit');
  });

  it.each([
    ['den katalava tipota apo afto', 'δεν κατάλαβα τίποτα από αυτό', 'el'],
    ['ne znam kakvo da pravq sega', 'не знам какво да правя сега', 'bg'],
    ['nem ertem ennek a szabalyait', 'nem értem ennek a szabályait', 'hu'],
    ['nevim proc to nefunguje', 'nevím proč to nefunguje', 'cs'],
  ])('sends "%s" as it is written, with its language', async (typed, plain, lang) => {
    const msg = domMsg(typed);
    await reader().onDomMessage(msg);
    await flush();
    expect(asked()).toEqual([expect.objectContaining({ text: plain, sourceLangHint: lang })]);
    expect(asked()[0]!.skipCacheWrite).toBeUndefined();
    expect(shown()).toEqual(['traduit']);
    // The message itself is the author's.
    expect(msg.injectionTarget.textContent).toBe(typed);
  });

  // Both were announced to the engine as French, and hidden from a French reader as already read.
  it.each(['nem értem ennek a kártyajátéknak a szabályait', 'nem ertem ennek a kartyajateknak a szabalyait'])('asks for "%s" as Hungarian', async (line) => {
    await reader().onDomMessage(domMsg(line));
    await flush();
    expect(asked().map((a) => a.sourceLangHint)).toEqual(['hu']);
  });

  it('keeps a link, a name and the game as typed', async () => {
    worker((text) => `traduit ${text.match(/⟦\d+⟧/gu)?.join(' ') ?? ''}`);
    const p = reader();
    p.setChannelGame('chan', 'Among Us');
    await p.onDomMessage(domMsg('gg', 'Tipota_99'));
    sendMock.mockClear();
    await p.onDomMessage(domMsg('den katalava tipota apo Tipota_99 kai Among Us sto example.com/einai @kala_1'));
    await flush();
    expect(asked()[0]!.text).toMatch(/^δεν κατάλαβα τίποτα από ⟦\d+⟧ και ⟦\d+⟧ στο ⟦\d+⟧ ⟦\d+⟧$/u);
    for (const kept of ['Tipota_99', 'Among Us', 'example.com/einai', '@kala_1']) expect(shown()[0]).toContain(kept);
  });

  it.each([
    ['written out', (text: string) => text],
    ['in Latin letters again', () => 'Den katalava tipota apo afto.'],
  ])('leaves the message alone when the service only hands it back %s', async (_, answer) => {
    worker(answer);
    await reader().onDomMessage(domMsg('den katalava tipota apo afto'));
    await flush();
    expect(shown()).toEqual([]);
    expect(asked()).toHaveLength(1);
  });

  it('leaves the message alone when a short negation comes back in Latin letters', async () => {
    worker(() => 'Den katalava tipota, min to kaneis afto.');
    await reader().onDomMessage(domMsg('dn katalava tipota, mn to kaneis afto'));
    await flush();
    expect(asked().map((a) => a.text)).toEqual(['δεν κατάλαβα τίποτα, μην το κάνεις αυτό']);
    expect(shown()).toEqual([]);
  });

  it.each([
    ['nem ertem miert vaaaaagy ilyen', 'nem értem miért vagy ilyen'],
    ['nem értem ennek a kártyajátéknak a szabályaittttt', 'nem értem ennek a kártyajátéknak a szabályait'],
  ])('asks once more without the stretched letters of "%s", still in its language', async (line, flat) => {
    worker((text) => (text === flat ? 'traduit' : text));
    await reader().onDomMessage(domMsg(line));
    await flush();
    await flush();
    expect(asked().map((a) => [a.text, a.sourceLangHint]).at(-1)).toEqual([flat, 'hu']);
    expect(asked()).toHaveLength(2);
    expect(shown()).toEqual(['traduit']);
  });

  // "mn" is slang of Portuguese ("mano") and the Greek "μην": read as Portuguese, the line got the word of the wrong language.
  it('is proved Greek before the slang of another language is said plainly', async () => {
    const p = reader();
    p.setChannelLang('chan', 'pt');
    await p.onDomMessage(domMsg('popo h fatsa tou filou mou ta leei ola aporo pos dn ekleise tin porta na mn akouei vlakies'));
    await flush();
    expect(asked()).toEqual([expect.objectContaining({ text: 'popo η φάτσα του φίλου μου τα λέει όλα απορώ πως δεν έκλεισε την πόρτα να μην ακούει βλακείες', sourceLangHint: 'el' })]);
  });

  it('judges the reader lists on the true language', async () => {
    await reader({ readLangs: ['el'] }).onDomMessage(domMsg('den katalava tipota apo afto'));
    await reader({ sourceLangAllowlist: ['es'] }).onDomMessage(domMsg('nem ertem ennek a szabalyait'));
    await flush();
    expect(asked()).toEqual([]);
    await reader({ sourceLangAllowlist: ['hu'] }).onDomMessage(domMsg('nem ertem ennek a szabalyait', 'other'));
    await flush();
    expect(asked()).toHaveLength(1);
  });

  it('sends a line of another language as typed, and loads nothing', async () => {
    await reader().onDomMessage(domMsg('no entiendo nada de lo que dice'));
    await flush();
    expect(sendMock.mock.calls.map(([m]) => (m as { type: string }).type)).toEqual(['translate']);
    expect(asked()[0]!.text).toBe('no entiendo nada de lo que dice');
  });
});
