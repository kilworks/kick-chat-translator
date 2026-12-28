import { afterEach, describe, expect, it, vi } from 'vitest';
import { ChatObserver } from './observer';

/**
 * The edges of following the newest line and of looking for the chat, which mutation testing found no
 * test held: each limit is checked on both sides.
 */
let resize: (height: number) => void = () => undefined;
let watched: Element[] = [];
let made = 0;
class FakeResize {
  constructor(private readonly cb: ResizeObserverCallback) {
    made++;
  }
  observe(el: Element): void {
    watched.push(el);
    resize = (height) => this.cb([{ contentRect: { height } } as ResizeObserverEntry], this as unknown as ResizeObserver);
  }
  disconnect(): void {
    resize = () => undefined;
  }
}

const CHAT = '<div id="channel-chatroom"><div id="chatroom-messages"><div class="no-scrollbar"><div data-index="1"></div></div></div></div>';

/** A 600 px scroller, `gap` px above its bottom once its 5000 px of rows have grown by `grown`. */
function grownBy(grown: number, gap: number, before?: (list: HTMLElement) => void): boolean {
  vi.stubGlobal('ResizeObserver', FakeResize);
  document.body.innerHTML = CHAT;
  const list = document.getElementById('chatroom-messages')!;
  let height = 5000;
  Object.defineProperty(list, 'scrollHeight', { get: () => height });
  Object.defineProperty(list, 'clientHeight', { get: () => 600 });
  const observer = new ChatObserver(() => undefined);
  observer.start();
  resize(height);
  height += grown;
  list.scrollTop = height - 600 - gap;
  before?.(list);
  resize(height);
  const moved = list.scrollTop === height;
  observer.stop();
  return moved;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  watched = [];
  made = 0;
  document.body.innerHTML = '';
});

describe('the list followed to its bottom', () => {
  it.each([
    [20, 1, true],
    [20, 22, true],
    [20, 23, false],
    [1, 1, true],
  ])('grown by %i px, %i px above the bottom: moved %s', (grown, gap, moved) => {
    expect(grownBy(grown, gap)).toBe(moved);
  });

  it('is not moved when nothing grew', () => {
    expect(grownBy(0, 1)).toBe(false);
  });

  it('is what Kick gives the height of the rows', () => {
    grownBy(20, 1);
    expect(watched.map((el) => el.className)).toEqual(['no-scrollbar']);
  });

  it('is not left by a wheel turned sideways', () => {
    expect(grownBy(20, 20, (list) => list.dispatchEvent(new WheelEvent('wheel', { deltaY: 0, deltaX: 80 })))).toBe(true);
  });

  it('stops listening to the wheel once stopped, and is followed once however often the chat is read again', () => {
    vi.stubGlobal('ResizeObserver', FakeResize);
    document.body.innerHTML = CHAT;
    const list = document.getElementById('chatroom-messages')!;
    const off = vi.spyOn(list, 'removeEventListener');
    const observer = new ChatObserver(() => undefined);
    observer.start();
    observer.reset();
    observer.reset();
    expect(made).toBe(1);
    expect(off).not.toHaveBeenCalled();
    observer.stop();
    expect(off).toHaveBeenCalledWith('wheel', expect.any(Function));
  });
});

describe('looking for a chat that is not there', () => {
  it('starts quick again after a chat was found and lost', async () => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    const seen: string[] = [];
    const observer = new ChatObserver((m) => seen.push(m.text));
    observer.start();
    // Long enough to be asking every five seconds.
    await vi.advanceTimersByTimeAsync(120_000);
    document.body.innerHTML = CHAT;
    await vi.advanceTimersByTimeAsync(5000);
    document.body.innerHTML = '';
    await vi.advanceTimersByTimeAsync(10);
    observer.reset();
    document.body.innerHTML = CHAT.replace('<div data-index="1"></div>', '<div data-index="1"><span class="font-normal">hola</span></div>');
    await vi.advanceTimersByTimeAsync(500);
    expect(seen).toEqual(['hola']);
    observer.stop();
  });
});
