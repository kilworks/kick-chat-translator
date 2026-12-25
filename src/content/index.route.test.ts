import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';

/**
 * Two channel changes in quick succession: the broadcast language of the channel
 * left behind must not land on the new one when its answer comes last.
 */
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve({ ...defaultSettings(), enabled: true }),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: () => () => undefined,
}));
const answers = new Map<string, (lang: string) => void>();
vi.mock('./kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: (slug: string) => new Promise<string>((ok) => answers.set(slug, ok)),
}));
const applied: [string, string | undefined][] = [];
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    setChannelGame(): void {}
    setChannelLang(slug: string, lang: string | undefined): void {
      applied.push([slug, lang]);
    }
    dispose(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    onDomMessage(): Promise<void> {
      return Promise.resolve();
    }
  },
}));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('channel change before the previous channel language arrived', () => {
  it('drops the late answer', async () => {
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/aaa');
    document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar"></div></div>';
    vi.resetModules();
    await import('./index');
    await wait(50);
    history.replaceState(null, '', '/bbb');
    dispatchEvent(new PopStateEvent('popstate'));
    answers.get('bbb')!('de');
    answers.get('aaa')!('ja');
    await wait(0);
    expect(applied).toEqual([['bbb', 'de']]);
    // Let the route poll see the copy is gone before the environment is torn down.
    vi.unstubAllGlobals();
    await wait(600);
  });
});
