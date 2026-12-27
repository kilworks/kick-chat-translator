import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { setStarted } from '~/shared/startedChannels';

/**
 * The bar's power button does what the bar then says. "Translating" over a chat nothing
 * reads was reachable two ways: translation switched off for every channel (popup,
 * shortcut), and a channel paused before "only after I switch it on" was turned on.
 */

let settings: Settings = defaultSettings();
let announce: (s: Settings) => void = () => undefined;
const read: string[] = [];

vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(settings),
  // Like the worker: a change is announced, a write of the same values is not.
  patchSettings: (patch: Partial<Settings>) => {
    const next = { ...settings, ...patch };
    const changed = JSON.stringify(next) !== JSON.stringify(settings);
    settings = next;
    if (changed) announce(next);
    return Promise.resolve(next);
  },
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
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    setChannelLang(): void {}
    setChannelGame(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): boolean {
      return false;
    }
    dispose(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    onDomMessage(m: { text: string }): Promise<void> {
      read.push(m.text);
      return Promise.resolve();
    }
  },
}));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));
const row = (text: string, i: number): string =>
  `<div data-index="${i}"><div class="w-full min-w-0 shrink-0"><button class="font-bold" style="color: rgb(1,2,3)">viewer${i}</button><span class="font-normal">${text}</span></div></div>`;

async function open(slug: string): Promise<HTMLElement> {
  vi.stubGlobal('chrome', { runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p } });
  history.replaceState(null, '', `/${slug}`);
  document.body.innerHTML = `<div id="channel-chatroom"><div class="no-scrollbar">${row('hola amigo que tal', 0)}</div></div>`;
  vi.resetModules();
  await import('./index');
  await wait(100);
  return document.querySelector<HTMLElement>('#kt-floating-bar')!;
}

async function press(bar: HTMLElement, i: number): Promise<void> {
  bar.querySelector<HTMLElement>('.kt-float-power')!.click();
  await wait(100);
  document.querySelector('#channel-chatroom .no-scrollbar')!.insertAdjacentHTML('beforeend', row('otra linea despues', i));
  await wait(200);
}

afterEach(() => {
  vi.unstubAllGlobals();
  read.length = 0;
  sessionStorage.clear();
  history.replaceState(null, '', '/');
});

describe('the power button of the bar', () => {
  it('turns translation on when it is off for every channel', async () => {
    settings = { ...defaultSettings(), enabled: false };
    const bar = await open('kt-power-global');
    await press(bar, 1);
    expect(bar.dataset.enabled).toBe('true');
    expect(read).toContain('otra linea despues');
    expect(settings.enabled).toBe(true);
  });

  it('turns on a channel that was paused before manual start was chosen', async () => {
    settings = { ...defaultSettings(), startMode: 'manual', pausedChannels: ['kt-power-manual', 'other'] };
    const bar = await open('kt-power-manual');
    await press(bar, 1);
    expect(bar.dataset.enabled).toBe('true');
    expect(read).toContain('otra linea despues');
    expect(settings.pausedChannels).toEqual(['other']);
  });

  it('still only pauses this channel', async () => {
    settings = defaultSettings();
    const bar = await open('kt-power-pause');
    await press(bar, 1);
    expect(bar.dataset.enabled).toBe('false');
    expect(settings.enabled).toBe(true);
    expect(settings.pausedChannels).toEqual(['kt-power-pause']);
  });

  it('in manual start, switching off writes nothing', async () => {
    setStarted('kt-power-off', true);
    settings = { ...defaultSettings(), startMode: 'manual' };
    const before = settings;
    const bar = await open('kt-power-off');
    await press(bar, 1);
    expect(bar.dataset.enabled).toBe('false');
    expect(settings).toEqual(before);
  });
});
