import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHANNEL_LANG_RETRY_MS } from '~/shared/constants';
import { defaultSettings } from '~/shared/settings';

/** The game of the broadcast, whose name the chat keeps as typed: a streamer changes it during a stream. */
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve({ ...defaultSettings(), enabled: true }),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: () => () => undefined,
}));
let game: string | undefined = 'Among Us';
const asked: string[] = [];
vi.mock('./kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: () => Promise.resolve('en'),
  fetchChannelGame: (slug: string) => {
    asked.push(slug);
    return Promise.resolve(game);
  },
}));
const games: (string | undefined)[] = [];
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    setChannelGame(_slug: string, name: string | undefined): void {
      games.push(name);
    }
    setChannelLang(): void {}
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

describe('the game of a live channel', () => {
  it('is asked again while the tab is shown, and not while it is hidden', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/kt-game');
    document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar"></div></div>';
    await import('./index');
    await vi.advanceTimersByTimeAsync(100);
    expect(games).toEqual(['Among Us']);

    const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    await vi.advanceTimersByTimeAsync(CHANNEL_LANG_RETRY_MS);
    expect(asked, 'a hidden tab asks nothing').toHaveLength(1);

    hidden.mockReturnValue(false);
    game = 'Just Chatting';
    await vi.advanceTimersByTimeAsync(CHANNEL_LANG_RETRY_MS);
    expect(games).toEqual(['Among Us', 'Just Chatting']);
  });
});
