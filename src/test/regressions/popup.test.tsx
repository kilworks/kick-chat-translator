/* eslint-disable @typescript-eslint/no-unused-vars, prefer-const -- the mock header is the one of the suite it was taken from */
import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { leavePage } from '~/test/leavePage';
import { defaultSettings } from '~/shared/settings';
import type { Settings } from '~/shared/settings';

/** Manual start: the popup must not say "on" over a silent channel, and must start it in the tab. */
let settings: Settings = defaultSettings();
let refuse = false;
let slow: (() => void) | undefined;
let held = false;

vi.mock('~/shared/messages', () => ({
  send: vi.fn(async (m: { type: string; pause?: { slug: string } }) => {
    if (m.type === 'settings.get') {
      const now = settings;
      if (held) await new Promise<void>((r) => (slow = r));
      return { type: 'settings', payload: now };
    }
    if (m.type === 'settings.set' && !refuse) {
      settings = { ...settings, ...(m as { payload?: object }).payload, pausedChannels: settings.pausedChannels.filter((c) => c !== m.pause?.slug) };
      return { type: 'settings', payload: settings };
    }
    if (m.type === 'stats.get') {
      return {
        type: 'stats',
        payload: {
          totalRequests: 3,
          totalCacheHits: 0,
          totalErrors: 0,
          byLang: {},
          byProvider: {},
          byChannel: {},
          charsSent: 0,
          todayKey: 'today',
          history: [],
        },
      };
    }
    return { type: 'none' };
  }),
}));

const { App } = await import('~/popup/App');

const sendMessage = vi.fn();
function stubTab(waiting: boolean | 'none', setAnswer = false): void {
  sendMessage.mockReset();
  sendMessage.mockImplementation(async (_id: number, m: { type: string }) => {
    if (waiting === 'none') throw new Error('Could not establish connection');
    if (m.type === 'start.state') return { waiting };
    if (m.type === 'start.set') return { waiting: setAnswer };
    return undefined;
  });
  vi.stubGlobal('chrome', {
    runtime: {
      getManifest: () => ({ version: '0.0.0' }),
      openOptionsPage: vi.fn(),
      getURL: (p: string) => `ext://${p}`,
    },
    tabs: {
      query: vi.fn(async () => [{ url: 'https://kick.com/some-channel', id: 7 }]),
      sendMessage,
      create: vi.fn(),
    },
  });
}

async function mount(): Promise<HTMLElement> {
  const root = document.createElement('div');
  document.body.append(root);
  render(<App />, root);
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0));
  return root;
}
const start = (root: HTMLElement) =>
  [...root.querySelectorAll('button')].find((b) => b.textContent === 'Start');

const tick = () => new Promise((r) => setTimeout(r, 0));
const enable = (root: HTMLElement) => root.querySelector<HTMLInputElement>('input[type=checkbox]')!;
afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ''; held = false; });
describe('options and popup', () => {
  beforeEach(() => { settings = { ...defaultSettings(), enabled: true, usageStatsAsked: true }; });
  it('settings read at the opening do not undo a switch made since', async () => {
    stubTab(false);
    held = true;
    const root = await mount();
    enable(root).click();
    for (let i = 0; i < 6; i++) await tick();
    slow?.();
    for (let i = 0; i < 6; i++) await tick();
    expect(enable(root).checked).toBe(false);
  });
  it('the second save keeps its own "Saved" for its whole time', async () => {
    stubTab(false);
    const root = await mount();
    vi.useFakeTimers();
    enable(root).click();
    await vi.advanceTimersByTimeAsync(1400);
    enable(root).click();
    await vi.advanceTimersByTimeAsync(200);
    expect(root.textContent).toMatch(/Saved/i);
  });
});

describe('options and popup', () => {
  it('a start the tab did not answer leaves the card up', async () => {
    settings = { ...defaultSettings(), enabled: true, usageStatsAsked: true, startMode: 'manual' };
    stubTab(true);
    const root = await mount();
    sendMessage.mockImplementation(async () => { throw new Error('Receiving end does not exist'); });
    start(root)!.click();
    for (let i = 0; i < 6; i++) await tick();
    expect(root.textContent).toContain('Not started on this channel');
  });
});
