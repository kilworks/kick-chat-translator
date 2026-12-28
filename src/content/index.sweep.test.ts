import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';

/** The real pipeline under the sweeps of index.ts, with a worker that answers after `ANSWER_MS`. */
const ANSWER_MS = 900;
let asked: string[] = [];
let announce: (s: Settings) => void = () => undefined;
const settings = (): Settings => ({ ...defaultSettings(), enabled: true, targetLang: 'fr' });

vi.mock('~/shared/messages', async (orig) => ({
  ...(await orig<object>()),
  send: (m: { type: string; payload?: { text: string } }) => {
    if (m.type !== 'translate') return Promise.resolve({ type: 'ack' });
    const text = m.payload!.text;
    asked.push(text);
    return new Promise((ok) =>
      setTimeout(() => ok({ type: 'translate.result', payload: { ok: true, result: { messageId: 'dom', translatedText: `T:${text}`, detectedLang: 'es', provider: 'google', cached: false } } }), ANSWER_MS),
    );
  },
}));
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(settings()),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: (cb: (s: Settings) => void) => {
    announce = cb;
    return () => undefined;
  },
}));
vi.mock('./kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: () => Promise.resolve(undefined),
  fetchChannelGame: () => Promise.resolve(undefined),
}));

const row = (text: string, i: number): string =>
  `<div data-index="${i}"><div><button class="font-bold">viewer${i}</button><span class="font-normal">${text}</span></div></div>`;
const list = (): Element => document.querySelector('#channel-chatroom .no-scrollbar')!;
const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function open(slug: string, ...lines: string[]): Promise<void> {
  vi.stubGlobal('chrome', { runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p } });
  history.replaceState(null, '', `/${slug}`);
  document.body.innerHTML = `<div id="channel-chatroom"><div class="no-scrollbar">${lines.map(row).join('')}</div></div>`;
  vi.resetModules();
  await import('./index');
  await wait(50);
}

afterEach(() => {
  // The next copy of the script takes the page from this one.
  document.documentElement.removeAttribute('data-kt-instance');
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  asked = [];
  history.replaceState(null, '', '/');
});

describe('the scroll-stop sweep on a chat that follows its newest line', () => {
  // The site's own scroll to a new line is a scroll like any other, and the sweep that follows it
  // took a line still waiting for its answer (no "…" before a second) for one left alone.
  it('asks once for a line whose answer is slow', async () => {
    await open('kt-sweep', 'hola amigo que tal estas');
    list().dispatchEvent(new Event('scroll'));
    await wait(2000);
    expect(asked).toEqual(['hola amigo que tal estas']);
  });
});

describe('"pause when hidden" turned off while the tab is hidden', () => {
  it('translates from then on, without waiting for the tab to be shown', async () => {
    await open('kt-hidden', 'hola amigo que tal estas');
    await wait(1000);
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    announce({ ...settings(), pauseWhenHidden: false });
    await wait(50);
    list().insertAdjacentHTML('beforeend', row('buenas noches a todos los amigos', 1));
    await vi.waitFor(() => expect(asked).toContain('buenas noches a todos los amigos'));
  });
});
