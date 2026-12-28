import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatObserver } from './observer';

/** What a long session asks of the observer: a chat that is not there yet, and a list drawn again. */
const row = (text: string): string => `<div data-index="0"><div><button class="font-bold">a</button><span class="font-normal">${text}</span></div></div>`;
const panel = (rows: string, attrs = ''): string => `<div id="channel-chatroom"><div class="no-scrollbar" ${attrs}>${rows}</div></div>`;

let seen: string[] = [];
let observer: ChatObserver;
beforeEach(() => {
  seen = [];
  vi.useFakeTimers();
  observer = new ChatObserver((m) => seen.push(m.text));
});
afterEach(() => {
  observer.stop();
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('a chat that is not there', () => {
  it('is looked for twice a second for ten seconds, then less and less', () => {
    document.body.innerHTML = '';
    const looked: number[] = [];
    const query = document.querySelectorAll.bind(document);
    vi.spyOn(document, 'querySelectorAll').mockImplementation((s: string) => {
      if (s === '#channel-chatroom .no-scrollbar') looked.push(Date.now());
      return query(s);
    });
    const from = Date.now();
    observer.start();
    vi.advanceTimersByTime(120_000);
    const gaps = looked.slice(1).map((t, i) => t - looked[i]!);
    expect(gaps.slice(0, 20)).toEqual(Array(20).fill(500));
    expect(gaps.slice(20, 40)).toEqual(Array(20).fill(1000));
    expect(gaps.slice(40, 60)).toEqual(Array(20).fill(2000));
    expect(new Set(gaps.slice(60))).toEqual(new Set([5000]));
    expect(looked[0]).toBe(from);
  });
});

describe('a list the site draws again', () => {
  it('is followed once the old one leaves the page', async () => {
    document.body.innerHTML = panel(row('one'));
    observer.start();
    document.querySelector('#channel-chatroom')!.innerHTML = '<div class="no-scrollbar">' + row('two') + '</div>';
    await vi.advanceTimersByTimeAsync(100);
    document.querySelector('.no-scrollbar')!.insertAdjacentHTML('beforeend', row('three'));
    await vi.advanceTimersByTimeAsync(100);
    expect(seen).toEqual(['one', 'two', 'three']);
  });

  it('is followed when the old one stays in the page, hidden', async () => {
    document.body.innerHTML = panel(row('one'));
    observer.start();
    await vi.advanceTimersByTimeAsync(600);
    const old = document.querySelector<HTMLElement>('#channel-chatroom')!;
    old.style.display = 'none';
    document.body.insertAdjacentHTML('beforeend', panel(row('two')));
    await vi.advanceTimersByTimeAsync(100);
    document.querySelectorAll('.no-scrollbar')[1]!.insertAdjacentHTML('beforeend', row('three'));
    await vi.advanceTimersByTimeAsync(100);
    expect(seen).toEqual(['one', 'two', 'three']);
  });
});
