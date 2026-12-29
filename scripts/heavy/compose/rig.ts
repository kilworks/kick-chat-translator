/**
 * A page for the writing side, the same on Kick and Twitch: the real controller, the real panel
 * and the real selectors over a fake message box, with the background faked. Nothing is ever sent:
 * the box has no site behind it, and `sent` counts the plain Enters that reached it.
 */
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { vi } from 'vitest';
import type { ComposeController as Controller } from '~/content/compose';
import type { Settings } from '~/shared/settings';

export const TWITCH = existsSync(resolve(import.meta.dirname, '../../../src/content/platform/twitch.ts'));

interface Payload {
  text: string;
  targetLang: string;
  sourceLangHint?: string;
  formal?: boolean;
  noCache?: boolean;
  skipCacheWrite?: boolean;
}

export const net = {
  asked: [] as Payload[],
  /** How long the engine takes, per request. */
  delay: 0 as number | ((p: Payload, n: number) => number),
  /** 'ok' answers; 'fail' answers ok:false; 'throw' rejects; 'never' stays silent. */
  mode: 'ok' as 'ok' | 'fail' | 'throw' | 'never',
  answer: (p: Payload): string => `${p.targetLang.toUpperCase()} ${p.text}`,
  detected: undefined as string | undefined,
  provider: 'google',
  /** compose.write: how long the page world takes, and whether it finds the editor. */
  writeDelay: 0,
  writeOk: true,
  writes: [] as unknown[],
};

vi.mock('~/shared/messages', () => ({
  send: async (m: { type: string; payload?: Payload; text?: string; parts?: string[]; box?: string }) => {
    if (m.type === 'translate') {
      const p = m.payload!;
      net.asked.push({ ...p });
      const n = net.asked.length;
      const wait = typeof net.delay === 'function' ? net.delay(p, n) : net.delay;
      if (wait) await new Promise((r) => setTimeout(r, wait));
      if (net.mode === 'never') return new Promise(() => {});
      if (net.mode === 'throw') throw new Error('no background');
      if (net.mode === 'fail') return { type: 'translate.result', payload: { ok: false, error: 'x' } };
      return {
        type: 'translate.result',
        payload: { ok: true, result: { translatedText: net.answer(p), detectedLang: p.sourceLangHint ?? net.detected ?? 'auto', provider: net.provider, cached: false } },
      };
    }
    if (m.type === 'compose.write') {
      net.writes.push(m.parts ?? m.text);
      if (net.writeDelay) await new Promise((r) => setTimeout(r, net.writeDelay));
      if (!net.writeOk) return { type: 'error', payload: { message: 'no editor' } };
      const el = document.querySelector<HTMLElement>(`[data-kt-composer="${m.box}"]`);
      if (!el) return { type: 'error', payload: { message: 'no editor' } };
      if (m.parts) writeAround(el, m.parts);
      else setBox(el, m.text!);
      el.removeAttribute('data-kt-composer');
      return { type: 'ack' };
    }
    return { type: 'ack' };
  },
}));

export const usage: string[] = [];
vi.mock('~/content/usage', () => ({ countUsage: (k: string) => void usage.push(k), setUsageEnabled: () => {} }));

/** happy-dom lays nothing out: an element is as tall as its data-h says, and innerText is the blocks. */
Element.prototype.getBoundingClientRect = function (this: Element) {
  const h = Number((this as HTMLElement).dataset?.h ?? 0);
  const top = Number((this as HTMLElement).dataset?.top ?? 600);
  return { x: 10, y: top, top, left: 10, width: h ? 300 : 0, height: h, right: h ? 310 : 10, bottom: top + h, toJSON: () => ({}) } as DOMRect;
};
Object.defineProperty(HTMLElement.prototype, 'innerText', {
  configurable: true,
  get(this: HTMLElement) {
    const blocks = [...this.children].filter((c) => c.tagName === 'P' || c.getAttribute('data-slate-node') === 'element');
    // A browser puts an empty line between two paragraphs, which the reader has to fold back.
    return blocks.length ? blocks.map((b) => b.textContent ?? '').join('\n\n') : (this.textContent ?? '');
  },
});

const BOX = TWITCH
  ? '<div data-a-target="chat-input" data-slate-editor="true" contenteditable="true" role="textbox" data-h="40"></div>'
  : '<div id="channel-chatroom"><div id="chatroom-messages" data-h="400" data-top="190"></div><div data-testid="chat-input" class="editor-input" contenteditable="true" role="textbox" data-h="40"></div></div>';

function paragraph(line: string): HTMLElement {
  const p = document.createElement(TWITCH ? 'div' : 'p');
  if (TWITCH) p.setAttribute('data-slate-node', 'element');
  p.textContent = line;
  return p;
}

export function setBox(el: HTMLElement, text: string): void {
  if (el instanceof HTMLTextAreaElement) {
    el.value = text;
    return;
  }
  el.replaceChildren(...text.split('\n').map(paragraph));
}

/** An emote the site draws in the box: an image, on Kick with its id and name. */
export function emote(name: string, id = '37226'): HTMLImageElement {
  const img = document.createElement('img');
  img.alt = name;
  if (!TWITCH) {
    img.dataset.emoteId = id;
    img.dataset.emoteName = name;
  }
  return img;
}

/** Words and emotes, in order; a string is text. */
export function setMixed(el: HTMLElement, ...bits: (string | HTMLImageElement)[]): void {
  const p = paragraph('');
  p.append(...bits);
  el.replaceChildren(p);
}

/** What lexicalWrite does to the editor, on the DOM: the words between the emotes, the emotes kept. */
function writeAround(el: HTMLElement, parts: string[]): void {
  const imgs = [...el.querySelectorAll('img')];
  if (imgs.length !== parts.length - 1) return void setBox(el, parts.join(' '));
  const p = paragraph('');
  parts.forEach((part, i) => {
    if (part) p.append(part);
    if (imgs[i]) p.append(imgs[i]);
  });
  el.replaceChildren(p);
}

/** The box as the reader sees it, emotes by name. */
export function seen(el: HTMLElement): string {
  if (el instanceof HTMLTextAreaElement) return el.value;
  const clone = el.cloneNode(true) as HTMLElement;
  for (const img of clone.querySelectorAll('img')) img.replaceWith(`{${img.alt}}`);
  return [...clone.children].map((c) => c.textContent ?? '').join('\n') || (clone.textContent ?? '');
}

export interface Rig {
  box: () => HTMLElement;
  type: (text: string) => Promise<void>;
  settle: (ms?: number) => Promise<void>;
  key: (key: string, more?: KeyboardEventInit & { keyCode?: number }, on?: EventTarget) => KeyboardEvent;
  panel: () => HTMLElement | null;
  shown: () => string | undefined;
  state: () => string;
  click: (button?: number) => void;
  controller: Controller;
  settings: Settings;
  set: (patch: Partial<Settings>) => void;
  /** Keys that reached the site's own box listener (stopPropagation keeps them from it). */
  reached: string[];
  stop: () => void;
}

let live: Rig | undefined;

export async function rig(patch: Partial<Settings> = {}, channel: string | null = 'es'): Promise<Rig> {
  const { ComposeController } = await import('~/content/compose');
  const { defaultSettings } = await import('~/shared/settings');
  live?.stop();
  vi.useFakeTimers();
  net.asked = [];
  net.writes = [];
  net.delay = 0;
  net.mode = 'ok';
  net.answer = (p) => `${p.targetLang.toUpperCase()} ${p.text}`;
  net.detected = undefined;
  net.provider = 'google';
  net.writeDelay = 0;
  net.writeOk = true;
  usage.length = 0;
  document.body.innerHTML = BOX;
  const find = (): HTMLElement => document.querySelector<HTMLElement>('[role="textbox"], textarea')!;
  let settings: Settings = { ...defaultSettings(), composeEnabled: true, showComposerChip: false, ...patch };
  const reached: string[] = [];

  /** The editor's own handling, a frame late as Lexical and Slate are. */
  const editor = (e: Event): void => {
    const ie = e as InputEvent;
    const el = e.currentTarget as HTMLElement;
    if (ie.inputType !== 'insertText' || !ie.data) return;
    e.preventDefault();
    const data = ie.data;
    setTimeout(() => setBox(el, data), 16);
  };
  const site = (e: Event): void => void reached.push(`${(e as KeyboardEvent).ctrlKey ? 'C-' : ''}${(e as KeyboardEvent).metaKey ? 'M-' : ''}${(e as KeyboardEvent).key}`);
  const bind = (el: HTMLElement): void => {
    el.addEventListener('beforeinput', editor);
    el.addEventListener('keydown', site);
  };
  bind(find());

  const controller = new ComposeController(settings, (p) => r.set(p));
  const settle = async (ms = 1_000): Promise<void> => void (await vi.advanceTimersByTimeAsync(ms));
  const r: Rig = {
    box: find,
    settings,
    reached,
    controller,
    settle,
    set(p) {
      settings = { ...settings, ...p };
      r.settings = settings;
      controller.updateSettings(settings);
    },
    async type(text) {
      const el = find();
      setBox(el, text);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      await settle();
    },
    key(key, more = {}, on = find()) {
      const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...more });
      if (more.keyCode) Object.defineProperty(e, 'keyCode', { value: more.keyCode });
      on.dispatchEvent(e);
      return e;
    },
    panel: () => document.getElementById('kt-compose-bar'),
    state: () => r.panel()?.dataset.state ?? 'absent',
    shown: () => (r.state() === 'hidden' || r.state() === 'absent' ? undefined : (r.panel()!.querySelector('.kt-compose-text')!.textContent ?? '')),
    click(button = 0) {
      r.panel()!.dispatchEvent(new MouseEvent('mousedown', { button, bubbles: true, cancelable: true }));
    },
    stop() {
      controller.stop();
      vi.clearAllTimers();
      vi.useRealTimers();
      live = undefined;
    },
  };
  controller.setChannelLang(channel ?? undefined);
  controller.start();
  await settle(100);
  live = r;
  return r;
}

export function endRig(): void {
  live?.stop();
}
