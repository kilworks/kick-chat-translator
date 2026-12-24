import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';

/**
 * Kick keeps the previous chat in the page. Back on a channel it still holds, it may only switch which of the
 * two is displayed, a moment after the address: no node is added, so nothing woke the preview.
 */
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve({ ...defaultSettings(), enabled: true, composeEnabled: true }),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: () => () => undefined,
}));
vi.mock('./kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: () => Promise.resolve(undefined),
}));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

const chat = (id: string): string =>
  `<div id="${id}"><div id="channel-chatroom"><div class="no-scrollbar"></div><div><div class="editor-input" contenteditable="true" role="textbox"></div></div></div></div>`;

const show = (id: string): void => {
  for (const panel of document.body.children) if (/^[ab]$/.test(panel.id)) (panel as HTMLElement).style.display = panel.id === id ? '' : 'none';
};

const go = (slug: string): void => {
  history.pushState(null, '', `/${slug}`);
  dispatchEvent(new PopStateEvent('popstate'));
};

/** The panel sits on the body: the language button says which box the preview reads. */
const previewIn = (): string | undefined => document.getElementById('kt-lang-chip')?.closest('#a, #b')?.id;

type Visible = { checkVisibility?: () => boolean };
const native = (Element.prototype as Visible).checkVisibility;

beforeEach(() => {
  (Element.prototype as Visible).checkVisibility = function (this: HTMLElement) {
    return this.closest('[style*="none"]') === null;
  };
});
afterEach(() => {
  (Element.prototype as Visible).checkVisibility = native;
  vi.unstubAllGlobals();
});

describe('back on a channel whose chat is still in the page', () => {
  it('moves the preview to the box on screen when only the display changes, a second after the address', async () => {
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/aaa');
    document.body.innerHTML = chat('a');
    vi.resetModules();
    await import('./index');
    await wait(100);
    expect(previewIn()).toBe('a');

    go('bbb');
    document.body.insertAdjacentHTML('beforeend', chat('b'));
    show('b');
    await wait(1100);
    expect(previewIn()).toBe('b');

    go('aaa');
    await wait(1000);
    show('a');
    await wait(700);
    expect(previewIn()).toBe('a');

    vi.unstubAllGlobals();
    await wait(600);
  }, 10_000);
});
