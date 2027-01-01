/* eslint-disable @typescript-eslint/no-unused-vars, prefer-const -- the mock header is the one of the suite it was taken from */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { pickInjectionTarget } from '~/content/selectors';

/**
 * What the content script does with a tab nobody is looking at, a copy that was
 * replaced, and a page with no chat on it. Same harness as index.relais.test.ts.
 */

const recues: string[] = [];
let nom = '';
let enPause: string[] = [];
/** The pipeline asks for a line read again unchanged: the emote it was hidden for is gone. */
let aRelire = false;
let over: Partial<Settings> = {};
const asked: string[] = [];
let annoncer: (s: Settings) => void = () => undefined;
const reglages = (): Settings => ({ ...defaultSettings(), enabled: true, pausedChannels: enPause, ...over });

vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(reglages()),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: (cb: (s: Settings) => void) => {
    annoncer = cb;
    return () => undefined;
  },
}));
vi.mock('~/content/kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: (slug: string) => {
    asked.push(slug);
    return Promise.resolve(undefined);
  },
}));
vi.mock('~/content/pipeline', () => ({
  TranslationPipeline: class {
    private readonly copie = nom;
    setChannelLang(): void {}
    setChannelGame(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): boolean {
      return aRelire;
    }
    dispose(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    onDomMessage(m: { text: string }): Promise<void> {
      recues.push(`${this.copie}:${m.text}`);
      return Promise.resolve();
    }
  },
}));

const rangee = (texte: string, i: number): string =>
  `<div data-index="${i}"><div class="w-full min-w-0 shrink-0">` +
  `<button class="font-bold" style="color: rgb(1,2,3)">pseudo${i}</button>` +
  `<span class="font-normal">${texte}</span></div></div>`;

describe('the chat page', () => {
  it('the writing preview switched on by itself attaches the channel', async () => {
    over = { enabled: false, composeEnabled: false };
    vi.stubGlobal('chrome', { runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p } });
    history.replaceState(null, '', '/kt_pa8');
    document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar"></div></div>';
    await import('~/content/index');
    await new Promise((r) => setTimeout(r, 50));
    expect(asked).toEqual([]);
    over = { enabled: false, composeEnabled: true };
    annoncer(reglages());
    await new Promise((r) => setTimeout(r, 50));
    expect(asked).toContain('kt_pa8');
  });
});
