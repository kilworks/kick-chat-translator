/** A chat line driven through the real pipeline and the real injector; only the worker is a stand-in. */
import { vi } from 'vitest';

const state = vi.hoisted(() => ({
  sent: [] as { text: string; targetLang: string; sourceLangHint?: string; noCache?: boolean }[],
  engine: (text: string, _hint?: string): string | null => `QJ ${text}`,
  detected: 'xx',
}));
export const bus = state;
vi.mock('~/shared/messages', () => ({
  send: (msg: { type: string; payload?: unknown }) => {
    if (msg.type !== 'translate') return Promise.resolve({ type: 'noop' });
    const asked = msg.payload as (typeof state.sent)[number];
    state.sent.push(asked);
    const out = state.engine(asked.text, asked.sourceLangHint);
    return Promise.resolve({
      type: 'translate.result',
      payload: out === null
        ? { ok: false, error: { code: 'x', message: 'x' } }
        : { ok: true, result: { messageId: 'm', translatedText: out, detectedLang: asked.sourceLangHint ?? state.detected, provider: 'google', cached: false } },
    });
  },
}));

import { TranslationPipeline } from '~/content/pipeline';
import { memCache } from '~/content/memcache';
import { defaultSettings, type Settings } from '~/shared/settings';
import { extractMessageText, pickInjectionTarget } from '~/content/selectors';

export const CHANNEL = 'chan';
let serial = 0;

/** A row both sites' selectors read: author, words. */
export function row(text: string, user = `user${serial}`) {
  serial += 1;
  const el = document.createElement('div');
  el.setAttribute('data-index', String(serial));
  el.className = 'chat-line__message';
  el.setAttribute('data-a-user', user);
  const box = document.createElement('div');
  box.className = 'w-full min-w-0 shrink-0 group chat-line__message-container';
  const name = document.createElement('button');
  name.className = 'font-bold';
  name.title = user;
  name.setAttribute('data-a-target', 'chat-message-username');
  name.textContent = user;
  const span = document.createElement('span');
  span.className = 'font-normal';
  span.setAttribute('data-a-target', 'chat-message-text');
  span.textContent = text;
  box.append(name, span);
  el.append(box);
  document.body.append(el);
  return { el, span, user };
}

export const settingsFor = (over: Partial<Settings> = {}): Settings => ({
  ...defaultSettings(), enabled: true, targetLang: 'fr', pauseWhenHidden: false, ...over,
});

const tick = () => new Promise<void>((r) => setTimeout(r, 0));

export interface Outcome {
  read: string;
  sent: string[];
  hints: (string | undefined)[];
  shown: string | undefined;
  reason: string;
  translations: number;
  errors: number;
  line: Element;
  original: string;
  ms: number;
}

export async function run(pipeline: TranslationPipeline, text: string, opts: { user?: string; keep?: boolean; reread?: boolean; anchor?: string } = {}): Promise<Outcome> {
  const r = row(text, opts.user);
  if (opts.anchor) {
    // As both sites draw an address: an <a> of its own inside the words.
    const a = document.createElement('a');
    a.className = 'link-fragment underline';
    a.href = opts.anchor;
    a.textContent = opts.anchor;
    r.span.append(' ', a);
  }
  const before = bus.sent.length;
  const read = extractMessageText(r.el);
  const target = pickInjectionTarget(r.el);
  const t0 = performance.now();
  await pipeline.onDomMessage({ rowElement: r.el, injectionTarget: target, id: `l${serial}`, text: read, channel: CHANNEL, username: r.user.toLowerCase(), isBot: false });
  await tick();
  if (opts.reread) {
    // A setting changed, or the row was seen again: the same row is read a second time.
    await pipeline.onDomMessage({ rowElement: r.el, injectionTarget: target, id: `l${serial}`, text: read, channel: CHANNEL, username: r.user.toLowerCase(), isBot: false });
    await tick();
  }
  const ms = performance.now() - t0;
  const trs = r.el.querySelectorAll('.kt-translation, .kt-translation-inline, .kt-translation-replace');
  const words = trs[0]?.querySelector('[dir]');
  const out: Outcome = {
    read,
    sent: bus.sent.slice(before).map((s) => s.text),
    hints: bus.sent.slice(before).map((s) => s.sourceLangHint),
    shown: words ? (words.textContent ?? '') : undefined,
    reason: target.getAttribute('title') ?? '',
    translations: trs.length,
    errors: r.el.querySelectorAll('.kt-error').length,
    line: r.el,
    original: r.span.textContent ?? '',
    ms,
  };
  if (!opts.keep) r.el.remove();
  return out;
}

export const fresh = (over: Partial<Settings> = {}): TranslationPipeline => {
  memCache.clear();
  bus.sent.length = 0;
  bus.engine = (text) => `QJ ${text}`;
  bus.detected = 'xx';
  return new TranslationPipeline(settingsFor(over));
};
