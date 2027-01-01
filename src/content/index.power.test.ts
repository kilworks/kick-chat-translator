import { afterEach, describe, expect, it, vi } from 'vitest';
import { withPause, type ChannelPause } from '~/shared/channelLang';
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
/** The worker refuses the write, as over the sync quota. */
let refused = false;

vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(settings),
  // Like the worker: a change is announced, a write of the same values is not.
  patchSettings: (patch: Partial<Settings>, pause?: ChannelPause) => {
    if (refused) return Promise.reject(new Error('QUOTA_BYTES_PER_ITEM'));
    const next = { ...settings, ...patch };
    if (pause) next.pausedChannels = withPause(next.pausedChannels, pause);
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

type Listener = (msg: { type: string }, sender: unknown, sendResponse: (r: unknown) => void) => boolean;
let listener: Listener;
/** What the popup is told about this tab's channel. */
function startState(): unknown {
  let answer: unknown;
  listener({ type: 'start.state' }, {}, (r) => (answer = r));
  return answer;
}

async function open(slug: string): Promise<HTMLElement> {
  vi.stubGlobal('chrome', { runtime: { id: 'kt', onMessage: { addListener: (l: Listener) => (listener = l) }, getURL: (p: string) => p } });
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
  refused = false;
  document.querySelector('.kt-toast')?.remove();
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

  it.each([true, false])('keeps what another tab paused or resumed at the same instant (pausing: %s)', async (pausing) => {
    settings = { ...defaultSettings(), pausedChannels: pausing ? ['resumed_there'] : ['resumed_there', 'kt-power-race'] };
    const bar = await open('kt-power-race');
    // Written by the other tab, and this one has not been told yet.
    settings = { ...settings, pausedChannels: pausing ? ['paused_there'] : ['paused_there', 'kt-power-race'] };
    await press(bar, 1);
    expect(settings.pausedChannels).toEqual(pausing ? ['kt-power-race', 'paused_there'] : ['paused_there']);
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

describe('the bar says what the button will do, and what really happened', () => {
  const words = (bar: HTMLElement) => {
    const power = bar.querySelector<HTMLElement>('.kt-float-power')!;
    return { label: bar.querySelector('.kt-float-label')!.textContent, tip: power.title, name: power.getAttribute('aria-label') };
  };
  const everywhere = 'Turn on for all channels (other paused ones stay paused)';

  it.each(['auto', 'manual'] as const)('off for every channel, %s start: it says it turns all of them on', async (startMode) => {
    settings = { ...defaultSettings(), startMode, enabled: false, pausedChannels: ['paused_one'] };
    const bar = await open('kt-power-all');
    expect(words(bar)).toEqual({ label: 'Off everywhere', tip: everywhere, name: everywhere });
    await press(bar, 1);
    expect(words(bar)).toMatchObject({ label: 'Translating', tip: 'Pause on this channel' });
    expect(settings).toMatchObject({ enabled: true, pausedChannels: ['paused_one'] });
  });

  it('off for every channel and this one paused: it says the others stay paused, and turns this one on', async () => {
    settings = { ...defaultSettings(), enabled: false, pausedChannels: ['kt-power-here', 'paused_one'] };
    const bar = await open('kt-power-here');
    expect(words(bar).tip).toBe(everywhere);
    await press(bar, 1);
    expect(settings).toMatchObject({ enabled: true, pausedChannels: ['paused_one'] });
  });

  it('only this channel paused: it speaks of this channel', async () => {
    settings = { ...defaultSettings(), pausedChannels: ['kt-power-one'] };
    expect(words(await open('kt-power-one'))).toMatchObject({ label: 'Translation off', tip: 'Resume on this channel' });
  });

  it.each<[string, Partial<Settings>, string]>([
    ['turning everything on', { enabled: false }, 'false'],
    ['pausing', {}, 'true'],
    ['turning on in manual start', { enabled: false, startMode: 'manual' }, 'false'],
  ])('a refused write shows the real state: %s', async (_name, extra, shown) => {
    settings = { ...defaultSettings(), ...extra };
    const bar = await open('kt-power-refused');
    const before = words(bar);
    refused = true;
    await press(bar, 1);
    expect(bar.dataset.enabled).toBe(shown);
    expect(words(bar)).toEqual(before);
  });

  it.each([50, 60])('with %i channels paused, one more is refused out loud and none is turned back on', async (n) => {
    const pausedChannels = Array.from({ length: n }, (_, i) => `c${i}`);
    settings = { ...defaultSettings(), pausedChannels };
    const bar = await open('kt-power-full');
    await press(bar, 1);
    expect(settings.pausedChannels).toEqual(pausedChannels);
    expect(bar.dataset.enabled).toBe('true');
    expect(document.querySelector('.kt-toast')?.textContent).toBe(`Not paused: ${n} channels are already paused`);
  });

  it.each<[string, Partial<Settings>]>([
    ['manual start', { startMode: 'manual' }],
    ['this channel paused', { pausedChannels: ['kt-power-both'] }],
  ])('one press is enough with the writing preview off too: %s', async (_name, extra) => {
    settings = { ...defaultSettings(), enabled: false, composeEnabled: false, ...extra };
    const bar = await open('kt-power-both');
    await press(bar, 1);
    expect(bar.dataset.enabled).toBe('true');
    expect(read).toContain('otra linea despues');
  });

  it('a refused start is no start: turned on later from elsewhere, the channel still waits', async () => {
    settings = { ...defaultSettings(), startMode: 'manual', enabled: false };
    const bar = await open('kt-power-undone');
    refused = true;
    await press(bar, 1);
    settings = { ...settings, enabled: true };
    announce(settings);
    await wait(100);
    expect(bar.dataset.enabled).toBe('false');
  });
});

describe('manual start, what the popup is told', () => {
  it('a channel never started waits, and one paused from the bar says so, after a reload too', async () => {
    settings = { ...defaultSettings(), startMode: 'manual' };
    const bar = await open('kt_popup_paused');
    expect(startState()).toEqual({ waiting: true });
    await press(bar, 1);
    await press(bar, 2);
    expect(startState()).toEqual({ waiting: true, paused: true });
    await open('kt_popup_paused');
    expect(startState()).toEqual({ waiting: true, paused: true });
  });
});
