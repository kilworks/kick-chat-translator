import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { toastSpy, sendSpy } = vi.hoisted(() => ({ toastSpy: vi.fn(), sendSpy: vi.fn() }));
vi.mock('./injector', () => ({ showToast: toastSpy }));
vi.mock('~/shared/messages', () => ({ send: sendSpy }));

import {
  insertIntoComposer,
  isComposePreviewVisible,
  mountComposePreview,
  readComposerText,
  unmountComposePreview,
  updateComposePreview,
} from './composeUi';
import { ecrireAutourDesEmotes } from '~/background/lexicalWrite';

const writeText = vi.fn(() => Promise.resolve());

beforeEach(() => {
  toastSpy.mockReset();
  sendSpy.mockReset();
  // No editor reachable in the page world unless a test says otherwise.
  sendSpy.mockResolvedValue({ type: 'error', payload: { message: 'no editor' } });
  writeText.mockReset();
  writeText.mockResolvedValue(undefined);
  vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: { writeText } });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('a mention in the preview', () => {
  it('is set apart from the Arabic or Hebrew words after it', () => {
    const box = document.body.appendChild(document.createElement('textarea'));
    mountComposePreview(box, 'ar', { onInsert: () => undefined });
    updateComposePreview({ kind: 'ready', text: '@viewer_23 مرحبا', provider: 'google' });
    const words = document.querySelector('.kt-compose-text');
    expect(words?.querySelector('bdi')?.textContent).toBe('@viewer_23');
    expect(words?.textContent).toBe('@viewer_23 مرحبا');
    unmountComposePreview();
  });
});

describe('a press on the preview', () => {
  /** How many times pressing the shown preview so inserted it, and whether the box kept the focus. */
  const press = (init: MouseEventInit): { inserted: number; focusKept: boolean } => {
    const onInsert = vi.fn();
    mountComposePreview(document.body.appendChild(document.createElement('textarea')), 'en', { onInsert });
    updateComposePreview({ kind: 'ready', text: 'hello', provider: 'google' });
    const event = new MouseEvent('mousedown', { bubbles: true, cancelable: true, ...init });
    document.querySelector('.kt-compose-text')!.dispatchEvent(event);
    unmountComposePreview();
    return { inserted: onInsert.mock.calls.length, focusKept: event.defaultPrevented };
  };

  it('inserts with the left button', () => {
    expect(press({ button: 0 })).toEqual({ inserted: 1, focusKept: true });
  });

  it.each([
    ['middle', 1],
    ['right', 2],
  ])('leaves the message alone with the %s button', (_, button) => {
    expect(press({ button })).toEqual({ inserted: 0, focusKept: true });
  });

  it('takes Ctrl and a click for the right button on a Mac, where it opens the menu', () => {
    expect(press({ button: 0, ctrlKey: true }).inserted).toBe(1);
    vi.stubGlobal('navigator', { platform: 'MacIntel' });
    expect(press({ button: 0, ctrlKey: true }).inserted).toBe(0);
    expect(press({ button: 0 }).inserted).toBe(1);
  });
});

describe('readComposerText', () => {
  it('reads a textarea value', () => {
    const el = document.createElement('textarea');
    el.value = 'bonjour';
    expect(readComposerText(el)).toBe('bonjour');
  });

  it('reads an input value', () => {
    const el = document.createElement('input');
    el.value = 'hola';
    expect(readComposerText(el)).toBe('hola');
  });

  it('reads a contenteditable as text', () => {
    const el = document.createElement('div');
    el.setAttribute('contenteditable', 'true');
    el.textContent = 'こんにちは';
    expect(readComposerText(el)).toBe('こんにちは');
  });

  it('returns empty string for an empty composer', () => {
    expect(readComposerText(document.createElement('div'))).toBe('');
  });

  // Kick's editor holds an open Korean or Japanese word beside a U+200B, gone once the word closes:
  // the same line read as another one, and was translated twice.
  it.each([
    ['at the end', '안녕하세요\u200b', '안녕하세요'],
    ['in the middle', '今日は\u200b いい天気', '今日は いい天気'],
    ['in front', '\u200b안녕', '안녕'],
    ['alone', '\u200b', ''],
  ])('leaves out the invisible mark of a word being written, %s', (_, held, read) => {
    const el = document.createElement('div');
    el.textContent = held;
    expect(readComposerText(el)).toBe(read);
    el.innerHTML = `<p>${held}<img data-emote-id="1" data-emote-name="hi"></p>`;
    expect(readComposerText(el)).toBe(`${read}[emote:1:hi]`);
  });
});

// The numbers are kick.com's (2026-12-17). The list's box grows with its padding
// once the padding is taller than it, as a real one does.
describe('the preview while a menu is open at the top of the chat', () => {
  const box = (el: HTMLElement, left: number, top: number, width: number, height: () => number): void => {
    el.getBoundingClientRect = () => new DOMRect(left, top, width, height());
  };

  it('stays on the composer and leaves the chat list alone', () => {
    vi.stubGlobal('innerHeight', 895);
    vi.stubGlobal('innerWidth', 1920);
    document.body.innerHTML = `
      <div id="channel-chatroom">
        <div id="kt-float-lang-menu-list" role="listbox"></div>
        <div id="chatroom-messages"></div>
        <div id="composer"></div>
      </div>`;
    const list = document.getElementById('chatroom-messages')!;
    const composer = document.getElementById('composer')!;
    box(document.getElementById('kt-float-lang-menu-list')!, 1443, 130, 396, () => 359);
    box(list, 1500, 176, 420, () => Math.max(548, parseFloat(list.style.paddingBottom) || 0));
    box(composer, 1565, 770, 293, () => 71);

    mountComposePreview(composer, 'en', { onInsert: () => {} });
    updateComposePreview({ kind: 'ready', text: 'hello everyone', provider: 'google' });
    for (let i = 0; i < 5; i++) window.dispatchEvent(new Event('scroll'));

    expect(document.getElementById('kt-compose-bar')!.style.bottom).toBe('131px'); // 895 - 770 + 6
    expect(list.style.paddingBottom).toBe('');
    unmountComposePreview();
  });
});

describe('insertIntoComposer', () => {
  it('copies without touching the composer in copy mode', () => {
    const el = document.createElement('textarea');
    el.value = 'salut';
    insertIntoComposer(el, 'hi', 'copy');

    expect(writeText).toHaveBeenCalledWith('hi');
    expect(el.value).toBe('salut');
    expect(toastSpy).toHaveBeenCalled();
  });

  // Kick's native textarea layouts: the value has to go through the prototype
  // setter or React's value tracker never sees the change.
  it('replaces a textarea value and fires input so the page notices', () => {
    const el = document.createElement('textarea');
    el.value = 'bonjour';
    document.body.appendChild(el);
    const seen = vi.fn();
    el.addEventListener('input', seen);

    insertIntoComposer(el, 'hello', 'insert');

    expect(el.value).toBe('hello');
    expect(seen).toHaveBeenCalled();
    expect(writeText).not.toHaveBeenCalled();
  });

  // A rich contenteditable that ignores the synthetic insert is exactly what the
  // clipboard fallback exists for: the translation must not be silently lost.
  it('falls back to the clipboard when the editor ignores the insert', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    el.setAttribute('contenteditable', 'true');
    el.textContent = 'bonjour';
    document.body.appendChild(el);

    insertIntoComposer(el, 'hello', 'insert');
    expect(writeText).not.toHaveBeenCalled();

    vi.advanceTimersByTime(200);
    expect(writeText).toHaveBeenCalledWith('hello');
    expect(toastSpy).toHaveBeenCalled();
  });

  // The "did it apply?" probe compares before and after, which cannot distinguish
  // success from failure when the translation equals what was typed. Guessing wrong
  // here overwrites the user's clipboard, so it must not guess.
  it('leaves the clipboard alone when the translation matches what was typed', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    el.setAttribute('contenteditable', 'true');
    el.textContent = 'ok';
    document.body.appendChild(el);
    el.addEventListener('beforeinput', (e) => {
      el.textContent = (e as InputEvent).data ?? '';
    });

    insertIntoComposer(el, 'ok', 'insert');
    vi.advanceTimersByTime(200);

    expect(writeText).not.toHaveBeenCalled();
  });

  it('stays quiet when the editor did apply the insert', () => {
    vi.useFakeTimers();
    const el = document.createElement('div');
    el.setAttribute('contenteditable', 'true');
    el.textContent = 'bonjour';
    document.body.appendChild(el);
    // Stand in for Lexical honouring the synthetic beforeinput.
    el.addEventListener('beforeinput', (e) => {
      el.textContent = (e as InputEvent).data ?? '';
    });

    insertIntoComposer(el, 'hello', 'insert');
    vi.advanceTimersByTime(200);

    expect(el.textContent).toBe('hello');
    expect(writeText).not.toHaveBeenCalled();
  });
});

// Read as gone while it was refreshed, Tab left the message box and Escape was the site's.
describe('isComposePreviewVisible', () => {
  it('counts a translation being refreshed, not a first one still on its way', () => {
    const composer = document.createElement('textarea');
    document.body.append(composer);
    mountComposePreview(composer, 'en', { onInsert: () => undefined });
    updateComposePreview({ kind: 'loading' });
    expect(isComposePreviewVisible()).toBe(false);
    updateComposePreview({ kind: 'ready', text: 'hello', provider: 'google' });
    updateComposePreview({ kind: 'loading' });
    expect(isComposePreviewVisible()).toBe(true);
    updateComposePreview({ kind: 'hidden' });
    expect(isComposePreviewVisible()).toBe(false);
    unmountComposePreview();
  });
});

describe('the box the page script writes in', () => {
  it('is only ever the last one written to', () => {
    document.body.innerHTML = '<div contenteditable="true"><img data-emote-id="1"></div>'.repeat(2);
    const [old, live] = [...document.body.children] as [HTMLElement, HTMLElement];
    insertIntoComposer(old, 'one', 'insert');
    insertIntoComposer(live, 'two', 'insert');
    expect([...document.querySelectorAll('[data-kt-composer]')]).toEqual([live]);
  });
});

/** Kick's box with an emote in it, and a worker that answers when told to. */
function slowBox() {
  const el = document.createElement('div');
  el.setAttribute('contenteditable', 'true');
  el.innerHTML = 'bonjour <img data-emote-id="1" data-emote-name="hi">';
  document.body.append(el);
  let draw = (): void => undefined;
  const emote = { type: 'custom-emote' };
  Object.assign(el, {
    __lexicalEditor: {
      getEditorState: () => ({ toJSON: () => ({ root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text: 'bonjour ' }, emote] }] } }) }),
      parseEditorState: (json: unknown) => json,
      setEditorState: (s: { root: { children: { children: { text?: string }[] }[] } }) =>
        void (draw = () => void (el.firstChild!.textContent = s.root.children[0]!.children[0]!.text ?? '')),
      focus: () => undefined,
    },
  });
  let settle = (_r: unknown): void => undefined;
  let result = false;
  sendSpy.mockImplementation(() => new Promise((ok) => (settle = ok)));
  return {
    el,
    /** The page script runs: the editor has the words at once, the box once drawn. */
    land: () => {
      const m = sendSpy.mock.lastCall![0] as { parts: string[]; box: string };
      result = ecrireAutourDesEmotes(m.parts, m.box);
      return () => draw();
    },
    answer: () => settle({ type: result ? 'ack' : 'error' }),
    sendFails: () => settle({ type: 'error' }),
  };
}

// A worker asleep or busy answers late, and the page script then wrote whatever the box held by that time.
describe('a write that is slow to land', () => {
  let el: HTMLElement;
  let land: () => () => void;
  let answer: () => void;
  let sendFails: () => void;
  let typed: string;
  beforeEach(() => {
    vi.useFakeTimers();
    ({ el, land, answer, sendFails } = slowBox());
    typed = readComposerText(el);
  });

  it('gives up past the wait: the translation is copied once, and the late write touches nothing', async () => {
    insertIntoComposer(el, 'hello', 'insert');
    await vi.advanceTimersByTimeAsync(3_100);
    expect(writeText).toHaveBeenCalledExactlyOnceWith('hello');
    land()();
    answer();
    await vi.advanceTimersByTimeAsync(300);
    expect(readComposerText(el)).toBe(typed);
    expect(writeText).toHaveBeenCalledTimes(1);
  });

  it('never replaces what was typed since, nor copies over the clipboard for it', async () => {
    insertIntoComposer(el, 'hello', 'insert');
    await vi.advanceTimersByTimeAsync(500);
    el.append(' y mas');
    const now = readComposerText(el);
    await vi.advanceTimersByTimeAsync(0);
    land()();
    answer();
    await vi.advanceTimersByTimeAsync(4_000);
    expect(readComposerText(el)).toBe(now);
    expect(writeText).not.toHaveBeenCalled();
  });

  it('does not write by the other way either once the text changed and the worker fails', async () => {
    insertIntoComposer(el, 'hello', 'insert');
    el.append(' y mas');
    const now = readComposerText(el);
    el.addEventListener('beforeinput', (e) => (el.textContent = (e as InputEvent).data));
    sendFails();
    await vi.advanceTimersByTimeAsync(4_000);
    expect(readComposerText(el)).toBe(now);
  });

  it('copies nothing when it landed just before the wait ended', async () => {
    insertIntoComposer(el, 'hello', 'insert');
    await vi.advanceTimersByTimeAsync(2_990);
    // The editor holds the words, a busy page draws them late.
    const draw = land();
    answer();
    await vi.advanceTimersByTimeAsync(400);
    draw();
    await vi.advanceTimersByTimeAsync(500);
    expect(readComposerText(el)).toContain('hello');
    expect(writeText).not.toHaveBeenCalled();
  });

  it('is over as soon as the text changed: what sends is not held for nothing', async () => {
    const over = vi.fn();
    void insertIntoComposer(el, 'hello', 'insert')!.done.then(over);
    await vi.advanceTimersByTimeAsync(200);
    expect(over).not.toHaveBeenCalled();
    el.append(' y mas');
    await vi.advanceTimersByTimeAsync(0);
    expect(over).toHaveBeenCalled();
  });

  it('copies nothing for a box the reader left with its channel', async () => {
    insertIntoComposer(el, 'hello', 'insert');
    el.remove();
    await vi.advanceTimersByTimeAsync(3_100);
    expect(writeText).not.toHaveBeenCalled();
  });

  it('is over once the other way has written, not after the look at the clipboard', async () => {
    el.addEventListener('beforeinput', (e) => (el.textContent = (e as InputEvent).data));
    const over = vi.fn();
    void insertIntoComposer(el, 'hello', 'insert')!.done.then(over);
    sendFails();
    await vi.advanceTimersByTimeAsync(20);
    expect(el.textContent).toBe('hello');
    expect(over).toHaveBeenCalled();
  });

  it('lets a write that lands in time through', async () => {
    insertIntoComposer(el, 'hello', 'insert');
    await vi.advanceTimersByTimeAsync(2_000);
    land()();
    answer();
    await vi.advanceTimersByTimeAsync(3_000);
    expect(readComposerText(el)).toContain('hello');
    expect(writeText).not.toHaveBeenCalled();
  });
});
