import { render } from 'preact';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import type { Settings } from '~/shared/settings';

/**
 * The browser lets the reader take the site away from the extension (Firefox add-on
 * manager, Chrome "on click"). The popup then looked as if everything worked: the tab's
 * address is hidden too, so nothing could tell a chat tab from any other page.
 */
const SITE = 'https://kick.com/*';
const CHAT = 'https://kick.com/some-channel';
const HOSTS = [SITE, 'https://api.deepl.com/*'];

let settings: Settings = defaultSettings();
let requests = 0;
vi.mock('~/shared/messages', () => ({
  send: vi.fn(async (m: { type: string }) => {
    if (m.type === 'settings.get') return { type: 'settings', payload: settings };
    if (m.type === 'stats.get') {
      return { type: 'stats', payload: { totalRequests: requests, totalCacheHits: 0, totalErrors: 0, byLang: {}, byProvider: {}, byChannel: {}, charsSent: 0, todayKey: 'today', history: [] } };
    }
    return { type: 'none' };
  }),
}));

const { App } = await import('./App');

type L = (p: { origins?: string[] }) => void;
let granted: boolean;
let scriptAnswers: boolean;
let urlShown: boolean;
let skipped: number;
let added: Set<L>;
let removed: Set<L>;
const request = vi.fn();
const reload = vi.fn();
const change = (on: boolean) => {
  granted = on;
  for (const l of on ? added : removed) l({ origins: [SITE] });
};

function stub(permissions: 'full' | 'no-request' | 'none' = 'full'): void {
  const event = (set: Set<L>) => ({ addListener: (l: L) => set.add(l), removeListener: (l: L) => set.delete(l) });
  vi.stubGlobal('chrome', {
    runtime: {
      getManifest: () => ({ version: '0.0.0', host_permissions: HOSTS, content_scripts: [{ matches: [SITE] }] }),
      openOptionsPage: vi.fn(),
      getURL: (p: string) => `ext://${p}`,
    },
    tabs: {
      query: vi.fn(async () => [{ id: 7, url: granted || urlShown ? CHAT : undefined }]),
      sendMessage: vi.fn(async (_id: number, m: { type: string }) => {
        if (!scriptAnswers) throw new Error('Could not establish connection');
        return m.type === 'start.state' ? { waiting: true } : { count: skipped };
      }),
      create: vi.fn(),
      reload,
    },
    ...(permissions !== 'none' && {
      permissions: {
        contains: vi.fn(async () => granted),
        onAdded: event(added),
        onRemoved: event(removed),
        ...(permissions === 'full' && { request }),
      },
    }),
  });
}

const settle = async (): Promise<void> => {
  for (let i = 0; i < 8; i++) await new Promise((r) => setTimeout(r, 0));
};
let root: HTMLElement;
async function mount(): Promise<void> {
  root = document.createElement('div');
  document.body.append(root);
  render(<App />, root);
  await settle();
}
const button = (name: string) => [...root.querySelectorAll('button')].find((b) => b.textContent === name);

const OFF = 'Access to Kick is turned off. The chat cannot be translated without it.';
const HELP = "Access to Kick is off. It can be turned on in the browser's extension settings.";
const BACK = 'Access to Kick is back on.';
const TAB = 'Access to Kick is temporary in this tab.';
const RELOAD = 'Reload this tab to translate its chat.';

describe('popup, access to the site taken away', () => {
  beforeEach(() => {
    settings = { ...defaultSettings(), enabled: true, usageStatsAsked: true };
    requests = 3;
    granted = false;
    scriptAnswers = true;
    urlShown = false;
    skipped = 0;
    added = new Set();
    removed = new Set();
    request.mockReset();
    reload.mockReset().mockResolvedValue(undefined);
  });
  afterEach(async () => {
    vi.useRealTimers();
    render(null, root);
    await settle(); // the clean-up runs after the unmount, and needs the stub
    document.body.innerHTML = '';
    vi.unstubAllGlobals();
  });

  it('says so in a live region, with the one green button, and drops the hint to open a channel', async () => {
    stub();
    await mount();
    expect(root.querySelector('[aria-live]')?.textContent).toContain(OFF);
    expect(button('Allow access')?.className.split(' ')).toContain('kt-btn');
    expect(button('Options')?.className).toContain('kt-btn-ghost');
    expect(root.textContent).not.toContain('Open a Kick channel');
    expect(root.textContent).not.toContain('Today');
  });

  it('comes before the first run card and the usage question', async () => {
    requests = 0;
    settings = { ...settings, usageStatsAsked: false };
    stub();
    await mount();
    expect(button('Allow access')).toBeDefined();
    expect(button('Open Kick')).toBeUndefined();
    expect(button('Share')).toBeUndefined();
  });

  // "On click": the press on the icon opens this one tab to the extension, and its chat is translated.
  it('does not call a chat untranslatable while the click has it translated', async () => {
    urlShown = true;
    scriptAnswers = false; // the script enters a moment after the popup opens
    stub();
    await mount();
    expect(root.textContent).not.toContain(OFF);
    scriptAnswers = true;
    await vi.waitFor(() => expect(root.textContent).toContain(TAB));
    expect(root.textContent).not.toContain(OFF);
    expect(button('Allow access')).toBeDefined();
    request.mockResolvedValue(false);
    button('Allow access')!.click();
    await settle();
    expect(root.textContent).toContain(TAB);
    change(true);
    await settle();
    expect(root.textContent).toContain(BACK);
  });

  it('takes "off" back when the script is only slow to enter', async () => {
    urlShown = true;
    scriptAnswers = false;
    stub();
    await mount();
    await vi.waitFor(() => expect(root.textContent).toContain(OFF), 3000);
    scriptAnswers = true;
    await vi.waitFor(() => expect(root.textContent).toContain(TAB));
  });

  it('keeps the pause card of a chat the click opened', async () => {
    urlShown = true;
    settings = { ...settings, pausedChannels: ['some-channel'] };
    stub();
    await mount();
    expect(root.textContent).toContain(TAB);
    expect(button('Resume')).toBeDefined();
  });

  it('still says which lines the language list left out of a chat the click opened', async () => {
    urlShown = true;
    skipped = 4;
    settings = { ...settings, sourceLangAllowlist: ['ko'] };
    stub();
    await mount();
    expect(root.textContent).toContain(TAB);
    expect(root.textContent).toContain('some recent lines were not translated.');
  });

  it('is said on a channel whose address shows but whose chat does not answer, over its pause card', async () => {
    urlShown = true;
    scriptAnswers = false;
    settings = { ...settings, pausedChannels: ['some-channel'] };
    stub();
    await mount();
    await vi.waitFor(() => expect(root.textContent).toContain(OFF), 3000);
    expect(button('Resume')).toBeUndefined();
  });

  it('asks the browser inside the click itself, for what the manifest already declares', async () => {
    stub();
    await mount();
    request.mockReturnValue(new Promise(() => undefined));
    button('Allow access')!.click();
    // No await before this line: a request sent after one has lost the click, and the browser refuses it.
    expect(request).toHaveBeenCalledExactlyOnceWith({ origins: HOSTS });
  });

  it('says it is back once allowed, and nothing more when the chat answers', async () => {
    stub();
    await mount();
    request.mockImplementation(async () => {
      change(true);
      return true;
    });
    button('Allow access')!.click();
    await settle();
    expect(root.textContent).toContain(BACK);
    expect(root.textContent).not.toContain(RELOAD);
    expect(button('Allow access')).toBeUndefined();
  });

  it('asks to reload the tab when its chat does not answer after the access is back', async () => {
    scriptAnswers = false;
    stub();
    await mount();
    vi.useFakeTimers();
    change(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(root.textContent).toContain(RELOAD);
    button('Reload')!.click();
    expect(reload).toHaveBeenCalledWith(7);
    await vi.advanceTimersByTimeAsync(10);
    expect(root.textContent).not.toContain(RELOAD);
  });

  it('offers to start the channel once the reloaded tab answers', async () => {
    settings = { ...settings, startMode: 'manual' };
    scriptAnswers = false;
    stub();
    await mount();
    vi.useFakeTimers();
    change(true);
    await vi.advanceTimersByTimeAsync(5000);
    button('Reload')!.click();
    await vi.advanceTimersByTimeAsync(5000); // a page slower than the 3 s of a script put back
    expect(root.textContent).not.toContain(RELOAD);
    scriptAnswers = true;
    await vi.advanceTimersByTimeAsync(1000);
    expect(button('Start')).toBeDefined();
  });

  it('stops asking for a reload once the chat answers', async () => {
    scriptAnswers = false;
    stub();
    await mount();
    vi.useFakeTimers();
    change(true);
    await vi.advanceTimersByTimeAsync(5000);
    expect(root.textContent).toContain(RELOAD);
    scriptAnswers = true;
    change(true);
    await vi.advanceTimersByTimeAsync(100);
    expect(root.textContent).toContain(BACK);
    expect(root.textContent).not.toContain(RELOAD);
  });

  it('does not let an older wait ask for a reload over a newer one', async () => {
    scriptAnswers = false;
    stub();
    await mount();
    vi.useFakeTimers();
    change(true);
    await vi.advanceTimersByTimeAsync(2000);
    change(false);
    change(true);
    await vi.advanceTimersByTimeAsync(1500); // the first wait is over, the second is not
    expect(root.textContent).toContain(BACK);
    expect(root.textContent).not.toContain(RELOAD);
  });

  // The question left on screen, the access given in the browser's own pages, then the question dismissed.
  it('does not take a late "no" for a site that is open by then', async () => {
    stub();
    await mount();
    let answer!: (v: boolean) => void;
    request.mockReturnValue(new Promise<boolean>((r) => (answer = r)));
    button('Allow access')!.click();
    change(true);
    await settle();
    answer(false);
    await settle();
    expect(root.textContent).toContain(BACK);
  });

  it('offers to start a channel that waits for it, once its script is back', async () => {
    settings = { ...settings, startMode: 'manual' };
    urlShown = true;
    scriptAnswers = false;
    stub();
    await mount();
    vi.useFakeTimers();
    change(true);
    await vi.advanceTimersByTimeAsync(400);
    scriptAnswers = true;
    await vi.advanceTimersByTimeAsync(1000);
    expect(root.textContent).toContain(BACK);
    expect(button('Start')).toBeDefined();
  });

  it.each([
    ['refused', () => Promise.resolve(false)],
    ['failed', () => Promise.reject(new Error('nope'))],
    ['thrown', () => { throw new Error('nope'); }],
  ])('keeps the button and names the settings when the request is %s', async (_n, answer) => {
    stub();
    await mount();
    request.mockImplementation(answer);
    button('Allow access')!.click();
    await settle();
    expect(root.querySelector('[aria-live]')?.textContent).toContain(HELP);
    expect(button('Allow access')).toBeDefined();
  });

  it('offers no dead button in a browser that cannot ask', async () => {
    stub('no-request');
    await mount();
    expect(root.textContent).toContain(HELP);
    expect(button('Allow access')).toBeUndefined();
  });

  it('follows an access taken away, then given back, while the popup is open', async () => {
    granted = true;
    stub();
    await mount();
    expect(root.textContent).not.toContain('Access to Kick');
    change(false);
    await settle();
    expect(root.textContent).toContain(OFF);
    change(true);
    await settle();
    expect(root.textContent).toContain(BACK);
  });

  it('stops listening when it closes', async () => {
    stub();
    await mount();
    expect(added.size + removed.size).toBe(2);
    render(null, root);
    await settle();
    expect(added.size + removed.size).toBe(0);
  });

  // Controls: access in place, or a browser without the API, and nothing changes.
  it.each(['full', 'none'] as const)('says nothing with the access in place (permissions API: %s)', async (api) => {
    granted = true;
    stub(api);
    await mount();
    expect(root.textContent).not.toContain('Access to Kick');
    expect(root.textContent).toContain('Today');
  });
});
