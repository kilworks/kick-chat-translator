import { afterEach, describe, expect, it, vi } from 'vitest';
import { CHANNEL_LANG_RETRY_MS } from '~/shared/constants';
import { defaultSettings, type Settings } from '~/shared/settings';

/** On a replay, the channel's live game is not the video's: no game is asked for. */
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(defaultSettings()),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: (_cb: (s: Settings) => void) => () => undefined,
}));
const game = 'Among Us';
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

describe('the game on a replay', () => {
  it('is never asked: the live one is not the video\'s', async () => {
    vi.useFakeTimers();
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/kt-game-vod/videos/0a1b2c3d');
    document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar"></div></div>';
    await import('./index');
    await vi.advanceTimersByTimeAsync(100);
    await vi.advanceTimersByTimeAsync(3 * CHANNEL_LANG_RETRY_MS);
    expect(asked).toEqual([]);
    expect(games.every((g) => g === undefined)).toBe(true);
  });
});
