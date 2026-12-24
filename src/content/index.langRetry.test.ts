import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHANNEL_LANG_RETRY_MS } from '~/shared/constants';
import { defaultSettings } from '~/shared/settings';

/** A page opened before the stream starts: Kick has no language to give until it does. */
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve({ ...defaultSettings(), enabled: true }),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: () => () => undefined,
}));
let live: string | undefined;
const asked: string[] = [];
vi.mock('./kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: (slug: string) => {
    asked.push(slug);
    return Promise.resolve(live);
  },
}));
const applied: (string | undefined)[] = [];
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    setChannelGame(): void {}
    setChannelLang(_slug: string, lang: string | undefined): void {
      applied.push(lang);
    }
    dispose(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): void {}
    onDomMessage(): Promise<void> {
      return Promise.resolve();
    }
  },
}));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('a channel opened before it goes live', () => {
  it('gets its language once the stream starts, and is not asked again after', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/kt-live');
    document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar"></div></div>';
    await import('./index');
    await vi.advanceTimersByTimeAsync(100);
    expect(applied).toEqual([undefined]);

    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(CHANNEL_LANG_RETRY_MS);
    expect(asked, 'a hidden tab asks nothing').toHaveLength(1);

    hidden.mockReturnValue(false);
    live = 'ja';
    await vi.advanceTimersByTimeAsync(CHANNEL_LANG_RETRY_MS);
    expect(applied).toEqual([undefined, 'ja']);

    await vi.advanceTimersByTimeAsync(3 * CHANNEL_LANG_RETRY_MS);
    expect(asked).toEqual(['kt-live', 'kt-live']);
  });
});
