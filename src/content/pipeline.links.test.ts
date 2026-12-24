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

  // A link hid the repetition, the lone word and the command at its side from what shortens a line.
  it.each([
    ['join now x.com/a join now x.com/a join now x.com/a join now x.com/a', 'join now x.com/a'],
    ['gol gol gol gol x.com/a', 'gol x.com/a'],
    ['x.com/a !drop hola amigo mio que tal', 'x.com/a hola amigo mio que tal'],
    ['FAKER x.com/a', 'FAKER x.com/a'],
    // One capital word and an emote's name: a link beside them does not make a shouted sentence.
    ['MICROWAVE \u041f\u0420\u0418\u0412\u0415\u0422 x.com/a', '\u041f\u0420\u0418\u0412\u0415\u0422 x.com/a'],
    ['I use macOS every day x.com/a', 'I use macOS every day x.com/a'],
  ])('shortens and lowers a line as if its link were not there: %s', async (line, sent) => {
    await reader({ localEnabled: false }).onDomMessage(domMsg(line));
    await flush();
    expect(sentText()).toBe(sent);
  });

  // The word dedup keys a word by its letters and digits: a mark made of its index was a typed "0".
  it('keeps the link of a repeated line that also says 0', async () => {
    await reader({ localEnabled: false }).onDomMessage(domMsg('0 go go go go go go go go go x.com/a'));
    await flush();
    expect(sentText()).toContain('x.com/a');
  });
});

// The checks that run once the answer is back read the words alone, as the ones before the request do.
describe('TranslationPipeline, a link beside words whose language is in doubt', () => {
  let n = 0;
  const line = (text: string) => ({ ...domMsg(text), id: `d${++n}`, username: `user${n}` });
  const answer = (translatedText: string, detectedLang: string) => ({
    type: 'translate.result',
    payload: { ok: true, result: { translatedText, detectedLang, provider: 'google', cached: false } },
  });
  beforeEach(() => {
    sendMock.mockReset();
    vi.mocked(inject).mockClear();
  });

  it('translates a kanji line of a Japanese chat the service calls Chinese, link or not', async () => {
    const p = reader({ localEnabled: false, targetLang: 'zh', minTextLength: 2 });
    sendMock.mockResolvedValue(answer('x', 'ja'));
    for (let i = 0; i < 40; i++) await p.onDomMessage(line(`\u3053\u308c\u306f\u672c\u5f53\u306b\u9762\u767d\u3044\u3067\u3059\u306d${i}`));
    await flush();
    vi.mocked(inject).mockClear();
    sendMock.mockResolvedValue(answer('\u4eca\u5929 x.com/abc', 'zh'));
    await p.onDomMessage(line('\u4eca\u65e5 x.com/abc'));
    await flush();
    expect(shownText()).toBe('\u4eca\u5929 x.com/abc');
  });

  it.each([
    ['a few words read as another language', 'abi naber lan x.com/a', 'ha', 'interdit', 2],
    ['one word handed back', 'gelirsin x.com/a', 'id', undefined, 1],
  ])('asks in the language of the channel by the words alone: %s', async (_why, text, detected, first, asks) => {
    const p = reader({ localEnabled: false });
    p.setChannelLang('chan', 'tr');
    sendMock.mockImplementation(async (m: { payload: { text: string } }) => answer(first ?? m.payload.text, detected));
    await p.onDomMessage(line(text));
    await flush();
    await flush();
    expect(sendMock.mock.calls.filter((c) => (c[0] as { type: string }).type === 'translate')).toHaveLength(asks);
  });

  it('shows nothing when the engine changed nothing but the place of the link', async () => {
    sendMock.mockResolvedValue(answer('mira hermano x.com/a', 'es'));
    await reader({ localEnabled: false }).onDomMessage(line('mira x.com/a hermano'));
    await flush();
    expect(vi.mocked(inject)).not.toHaveBeenCalled();
  });
});
