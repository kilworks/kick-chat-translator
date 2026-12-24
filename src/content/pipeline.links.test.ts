import { describe, it, expect, vi, beforeEach } from 'vitest';

// A link the parser knew was taken out of the line before translation, and the sentence
// lost it: measured on the free Google endpoint, "go to www.example.com/path for the
// giveaway" reached a French reader as "allez pour le cadeau". It now travels as typed.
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

import { TranslationPipeline } from './pipeline';
import { inject } from './injector';
import { defaultSettings } from '~/shared/settings';

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

const domMsg = (line: string) => {
  const rowElement = document.createElement('div');
  rowElement.className = 'chat-line__message';
  const injectionTarget = document.createElement('span');
  injectionTarget.className = 'font-normal';
  injectionTarget.setAttribute('data-a-target', 'chat-message-text');
  injectionTarget.textContent = line;
  rowElement.appendChild(injectionTarget);
  document.body.appendChild(rowElement);
  return { rowElement, injectionTarget, id: 'l1', text: line, channel: 'chan', username: 'user', isBot: false };
};
const reader = (settings: Partial<ReturnType<typeof defaultSettings>> = {}) =>
  new TranslationPipeline({ ...defaultSettings(), enabled: true, targetLang: 'fr', pauseWhenHidden: false, ...settings });
const sentText = (): string => (sendMock.mock.calls[0]?.[0] as { payload: { text: string } }).payload.text;
const shownText = (): string => (vi.mocked(inject).mock.calls[0]?.[1] as { translatedText: string }).translatedText;

describe('TranslationPipeline, links', () => {
  beforeEach(() => {
    sendMock.mockReset();
    vi.mocked(inject).mockClear();
  });

  it('sends a link the parser knows as typed, in its place in the sentence', async () => {
    sendMock.mockResolvedValue({ type: 'translate.result', payload: { ok: true, result: { translatedText: 'x', detectedLang: 'en', provider: 'google', cached: false } } });
    await reader({ localEnabled: false }).onDomMessage(domMsg('go to www.example.com/path for the giveaway'));
    await flush();
    expect(sentText()).toBe('go to www.example.com/path for the giveaway');
  });

  it('keeps a link out of what lowers capitals: an all caps line keeps its link as typed', async () => {
    sendMock.mockResolvedValue({ type: 'translate.result', payload: { ok: true, result: { translatedText: 'x', detectedLang: 'en', provider: 'google', cached: false } } });
    await reader({ localEnabled: false }).onDomMessage(domMsg('WATCH IT ON YOUTUBE.COM/WATCH?V=AbC12 NOW'));
    await flush();
    expect(sentText()).toBe('watch it on YOUTUBE.COM/WATCH?V=AbC12 now');
  });

  it('gives the on-device model a placeholder and the reader the link as typed', async () => {
    const { localEngine } = await import('./localEngine');
    const seen: string[] = [];
    Object.assign(localEngine, {
      present: () => true,
      isReady: () => true,
      translate: vi.fn(async (_s: string, _t: string, text: string) => {
        seen.push(text);
        return text.replace('follow me on', 'suivez-moi sur');
      }),
    });
    await reader({ localEnabled: true, engineMode: 'local-first' }).onDomMessage(domMsg('follow me on x.com/someone'));
    await flush();
    expect(seen).toEqual(['follow me on ⟦1⟧']);
    expect(shownText()).toBe('suivez-moi sur x.com/someone');
  });
});

describe('TranslationPipeline, links in a long or repeated line', () => {
  beforeEach(() => {
    sendMock.mockReset();
    sendMock.mockResolvedValue({ type: 'translate.result', payload: { ok: true, result: { translatedText: 'x', detectedLang: 'en', provider: 'google', cached: false } } });
  });

  // The worker refuses a text past the size limit: words that fit go without their link.
  it('sends the words alone when the link would push the line past the limit', async () => {
    await reader({ localEnabled: false }).onDomMessage(domMsg(`look at this https://example.com/${'a'.repeat(900)}`));
    await flush();
    expect(sentText()).toBe('look at this');
  });

  // The word dedup keys a word by its letters and digits: a mark made of its index was a typed "0".
  it('keeps the link of a repeated line that also says 0', async () => {
    await reader({ localEnabled: false }).onDomMessage(domMsg('0 go go go go go go go go go x.com/a'));
    await flush();
    expect(sentText()).toContain('x.com/a');
  });
});
