/* eslint-disable @typescript-eslint/no-unused-vars -- the mock header is the one of the suite it was taken from */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Headless the pipeline: stub the DOM/runtime side-effecting modules so we can drive
// the message path and assert on what gets dispatched to the service worker.
const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));
vi.mock('~/content/injector', async (orig) => ({
  ...(await orig<object>()),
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
vi.mock('~/content/localEngine', () => ({
  localEngine: { present: () => false, noteSeen: vi.fn(), isReady: () => false, translate: vi.fn() },
}));
vi.mock('~/content/memcache', () => ({ memCache: { get: () => undefined, set: vi.fn() } }));

import { TranslationPipeline } from '~/content/pipeline';
import { chatLength } from '~/content/filters';
import { setChatTable } from '~/content/msg';
import { inject, markSkipped, showError, showThrottleIndicator } from '~/content/injector';
import { defaultSettings, type Settings } from '~/shared/settings';
import { KeptLines } from '~/content/kept';
import { memCache } from '~/content/memcache';
import { detectLanguage, detectLanguageWithBrowser } from '~/content/langDetect';

const JP = 'これはテストメッセージです';
let lines = 0;
/** A chat line as the DOM observer hands it over: a row with Kick's and Twitch's markers, attached, its own author. */
const lineMsg = (text: string) => {
  const rowElement = document.createElement('div');
  rowElement.className = 'chat-line__message';
  const injectionTarget = document.createElement('div');
  const span = document.createElement('span');
  span.className = 'font-normal';
  span.setAttribute('data-a-target', 'chat-message-text');
  span.textContent = text;
  injectionTarget.appendChild(span);
  rowElement.appendChild(injectionTarget);
  document.body.appendChild(rowElement);
  lines += 1;
  return { rowElement, injectionTarget, id: `l${lines}`, text, channel: 'chan', username: `user${lines}`, isBot: false };
};
/** onDomMessage does not await the translate path, so let it settle before asserting. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

import { armHoverTranslate, removeAllArtifacts } from '~/content/injector';
import { findChatPanel } from '~/content/selectors';
import { setContentLocale, msg, chatDir } from '~/content/msg';
import { HAN_ONLY, skipOnVerdictForStream, sourceHintForStream } from '~/content/filters';
import { parseChatContent } from '~/content/emoteParser';
import { linkMark } from '~/shared/links';
const on = () => ({ ...defaultSettings(), enabled: true, targetLang: 'en', pauseWhenHidden: false });
const ok = (translatedText: string, detectedLang = 'es') => ({ type: 'translate.result', payload: { ok: true, result: { translatedText, detectedLang, provider: 'google', cached: false } } });
const bad = (code: string) => ({ type: 'translate.result', payload: { ok: false, error: { code, message: code } } });
beforeEach(() => { sendMock.mockReset(); vi.mocked(inject).mockClear(); vi.mocked(showError).mockClear(); });
afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ''; });
describe('the chat page', () => {
  it('a disposed pipeline writes nothing when its request settles', async () => {
    let reject!: (e: Error) => void;
    sendMock.mockReturnValueOnce(new Promise((_, r) => { reject = r; }));
    const p = new TranslationPipeline(on());
    const pending = p.onDomMessage(lineMsg('hola amigo como estas'));
    await flush();
    p.dispose();
    reject(new Error('Extension context invalidated'));
    await pending; await flush();
    expect([vi.mocked(showError).mock.calls.length, vi.mocked(inject).mock.calls.length]).toEqual([0, 0]);
  });
  it('lines refused on the channel left are not asked again', async () => {
    vi.useFakeTimers();
    sendMock.mockResolvedValue(bad('saturated'));
    const p = new TranslationPipeline(on());
    p.resetLangBlocked('chan');
    await p.onDomMessage(lineMsg('bonjour tout le monde'));
    await vi.advanceTimersByTimeAsync(100);
    p.resetLangBlocked('bob');
    sendMock.mockClear();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(sendMock).not.toHaveBeenCalled();
  });
  it('an answer "disabled" to the second asking leaves the line unread', async () => {
    sendMock.mockResolvedValueOnce(ok('and', 'et')).mockResolvedValueOnce(bad('disabled'));
    const p = new TranslationPipeline(on());
    p.setChannelLang('chan', 'de');
    const m = lineMsg('ja');
    await p.onDomMessage(m); await flush(); await flush();
    expect([sendMock.mock.calls.length, vi.mocked(inject).mock.calls.length]).toEqual([2, 0]);
  });
  it('a recycled line is not rescued onto the row of a blocked user', async () => {
    let answer!: (v: unknown) => void;
    sendMock.mockReturnValueOnce(new Promise((r) => { answer = r; }));
    const p = new TranslationPipeline({ ...on(), blacklistUsers: ['troll'], hideBlockedUsers: false });
    const panel = document.createElement('div'); panel.id = 'channel-chatroom'; document.body.appendChild(panel);
    const a = lineMsg('bonjour a tous les amis'), t = lineMsg('bonjour a tous les amis');
    a.rowElement.setAttribute('data-index', '0'); t.rowElement.setAttribute('data-index', '1');
    panel.append(a.rowElement, t.rowElement);
    for (const [m, who] of [[a, a.username], [t, 'troll']] as const) { const b = document.createElement('button'); b.className = 'font-bold'; b.textContent = who; b.setAttribute('data-a-user', who); m.rowElement.prepend(b); }
    const pending = p.onDomMessage(a); await flush();
    await p.onDomMessage({ ...t, username: 'troll' });
    a.rowElement.querySelector('span')!.textContent = 'autre message';
    answer(ok('hello friends', 'fr')); await pending; await flush();
    expect(vi.mocked(inject).mock.calls.map((c) => t.rowElement.contains(c[0] as Element))).not.toContain(true);
  });
  it('the panel on screen comes before a hidden one that still holds lines', () => {
    document.body.innerHTML = '<div id="channel-chatroom"><div data-index="0">old</div></div><div id="channel-chatroom"></div>';
    const [old, live] = [...document.querySelectorAll<HTMLElement>('#channel-chatroom')] as [HTMLElement, HTMLElement];
    old.checkVisibility = () => false; old.getBoundingClientRect = () => ({ height: 0 }) as DOMRect;
    live.checkVisibility = () => true; live.getBoundingClientRect = () => ({ height: 600 }) as DOMRect;
    expect(findChatPanel(document)).toBe(live);
  });
  it('a new locale does not keep speaking the old one while its table travels', () => {
    setContentLocale('fr');
    setChatTable({ barOn: 'Traduction active' });
    setContentLocale('ar');
    expect(msg('barOn' as never, 'Translating')).toBe('Translating');
    setContentLocale('en');
  });
  it('a repeated link is listed once, with one mark', () => {
    const parsed = parseChatContent('check https://a.com and https://a.com then https://b.com');
    expect(parsed.links).toEqual(['https://a.com', 'https://b.com']);
    expect(parsed.links.every((_, i) => parsed.linked.includes(linkMark(i)))).toBe(true);
  });
});

describe('the chat page', () => {
  it('a row recycled while its line was read is not armed with the old words', async () => {
    sendMock.mockReset();
    vi.mocked(armHoverTranslate).mockClear();
    const p = new TranslationPipeline({ ...on(), displayStyle: 'hover' });
    const m = lineMsg('hola amigo como estas');
    const done = p.onDomMessage(m);
    m.rowElement.querySelector('span')!.textContent = 'bonjour tout le monde';
    await done;
    await flush();
    expect(armHoverTranslate).not.toHaveBeenCalled();
  });
});

describe('a link repeated after another', () => {
  it('keeps the mark of its first place', () => {
    const parsed = parseChatContent('see a.com/x b.com/y a.com/x now');
    expect(parsed.linked).toBe(`see ${linkMark(0)} ${linkMark(1)} ${linkMark(0)} now`);
  });
});
