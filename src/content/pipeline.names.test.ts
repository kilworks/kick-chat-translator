import { describe, it, expect, vi, beforeEach } from 'vitest';

// The name of a viewer typed without the at sign, and the game of the live, reached the
// engine as words: "bluemoon" came back as "luna azul", "path of exile" as "le chemin de l'exil".
const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));
vi.mock('./injector', () => ({
  inject: vi.fn(),
  incrementFloatingCount: vi.fn(),
  armHoverTranslate: vi.fn(),
  markSkipped: vi.fn(),
  removeAllArtifacts: vi.fn(),
  showError: vi.fn(),
  showLoading: vi.fn(),
  showThrottleIndicator: vi.fn(),
  showLangBlocked: vi.fn(),
  showToast: vi.fn(),
  updateActiveProvider: vi.fn(),
}));
vi.mock('./localEngine', () => ({
  localEngine: { present: () => false, noteSeen: vi.fn(), isReady: () => false, translate: vi.fn() },
}));
vi.mock('./memcache', () => ({ memCache: { get: () => undefined, set: vi.fn() } }));

let category: string | undefined;
vi.mock('./selectors', async (original) => ({ ...(await original<object>()), readCategory: () => category }));

import { TranslationPipeline } from './pipeline';
import { inject } from './injector';
import { defaultSettings } from '~/shared/settings';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const PLACE = '\u27e62\u27e7';

const domMsg = (line: string, username = 'someone', channel = 'chan') => {
  const rowElement = document.createElement('div');
  rowElement.className = 'chat-line__message';
  const injectionTarget = document.createElement('span');
  injectionTarget.className = 'font-normal';
  injectionTarget.setAttribute('data-a-target', 'chat-message-text');
  injectionTarget.textContent = line;
  rowElement.appendChild(injectionTarget);
  document.body.appendChild(rowElement);
  return { rowElement, injectionTarget, id: line, text: line, channel, username, isBot: false };
};
const reader = () => new TranslationPipeline({ ...defaultSettings(), enabled: true, targetLang: 'fr', pauseWhenHidden: false, localEnabled: false });
const answer = (translatedText: string) => ({ type: 'translate.result', payload: { ok: true, result: { translatedText, detectedLang: 'en', provider: 'google', cached: false } } });
const sent = (): string[] => sendMock.mock.calls.map((c) => c[0] as { type: string; payload: { text: string } }).filter((m) => m.type === 'translate').map((m) => m.payload.text);
const shown = (): string[] => vi.mocked(inject).mock.calls.map((c) => (c[1] as { translatedText: string }).translatedText);

describe('TranslationPipeline, names', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    category = undefined;
    sendMock.mockReset();
    vi.mocked(inject).mockClear();
  });

  it('keeps the name of a viewer who wrote before, as typed', async () => {
    const p = reader();
    sendMock.mockResolvedValue(answer(`je crois que ${PLACE} a raison`));
    await p.onDomMessage(domMsg('hello there my friends', 'blue_moon'));
    await p.onDomMessage(domMsg('i think Blue_moon is right about that'));
    await flush();
    expect(sent()[1]).toBe(`i think ${PLACE} is right about that`);
    expect(shown()[1]).toBe('je crois que Blue_moon a raison');
  });

  it('translates the same word when nobody of that name wrote, or in another channel', async () => {
    const p = reader();
    sendMock.mockResolvedValue(answer('x'));
    await p.onDomMessage(domMsg('hello there my friends', 'blue_moon'));
    await p.onDomMessage(domMsg('i think blue_moon is right about that', 'someone', 'other'));
    await flush();
    expect(sent()[1]).toBe('i think blue_moon is right about that');
  });

  it('keeps the game of the live', async () => {
    category = 'Path of Exile';
    sendMock.mockResolvedValue(answer(`${PLACE} est mieux que diablo`));
    await reader().onDomMessage(domMsg('path of exile is better than diablo'));
    await flush();
    expect(sent()).toEqual([`${PLACE} is better than diablo`]);
    expect(shown()).toEqual(['path of exile est mieux que diablo']);
  });

  it('puts the right name back when more names are learned before the answer', async () => {
    const p = reader();
    sendMock.mockResolvedValue(answer('x'));
    await p.onDomMessage(domMsg('hello there my friends', 'blue_moon'));
    let reply: (v: unknown) => void = () => undefined;
    sendMock.mockImplementationOnce(() => new Promise((resolve) => (reply = resolve)));
    await p.onDomMessage(domMsg('tell red_wolf that blue_moon is right about this'));
    await p.onDomMessage(domMsg('good evening everyone here', 'red_wolf'));
    reply(answer(`dis a red_wolf que ${PLACE} a raison`));
    await flush();
    expect(shown()).toContain('dis a red_wolf que blue_moon a raison');
  });

  it('keeps a name next to a link, each in its place', async () => {
    const p = reader();
    sendMock.mockResolvedValue(answer('regarde \u27e62\u27e7 sur \u27e63\u27e7 ce soir'));
    await p.onDomMessage(domMsg('hello there my friends', 'blue_moon'));
    await p.onDomMessage(domMsg('watch blue_moon on example.com/live tonight'));
    await flush();
    expect(shown()[1]).toBe('regarde blue_moon sur example.com/live ce soir');
  });

  it('leaves a line with brackets of its own as it is', async () => {
    const p = reader();
    sendMock.mockResolvedValue(answer('x'));
    await p.onDomMessage(domMsg('hello there my friends', 'blue_moon'));
    await p.onDomMessage(domMsg('look \u27e6 at blue_moon playing tonight'));
    await flush();
    expect(sent()[1]).toContain('blue_moon');
  });
});
