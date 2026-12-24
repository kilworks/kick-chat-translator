import { describe, expect, it } from 'vitest';
import { setChatWords } from './bidi';

const drawn = (text: string): HTMLElement => {
  const el = document.createElement('span');
  setChatWords(el, text);
  return el;
};
const names = (el: Element): string[] => Array.from(el.querySelectorAll('bdi')).map((b) => b.textContent ?? '');

describe('chat words around a mention', () => {
  it('sets each mention apart, so the words alone give the direction', () => {
    const el = drawn('@viewer_23 مرحبا كيف حالك');
    expect(el.dir).toBe('auto');
    expect(names(el)).toEqual(['@viewer_23']);
  });

  it('keeps the text itself unchanged, for the copy and the kept line', () => {
    for (const text of ['@viewer_23 שלום לכולם!', 'مرحبا @viewer_23، كيف حالك @Other', '@viewer_23', 'no name here', '']) {
      expect(drawn(text).textContent).toBe(text);
    }
  });

  it('finds a mention in the middle, before punctuation, and in another script', () => {
    expect(names(drawn('مرحبا @viewer_23، كيف حالك (@Other)'))).toEqual(['@viewer_23', '@Other']);
    expect(names(drawn('@하늘별 שלום'))).toEqual(['@하늘별']);
  });

  it('leaves an address and a lone @ alone', () => {
    expect(names(drawn('mail me: someone@example.com @ 5pm'))).toEqual([]);
  });

  it('draws again over what was there', () => {
    const el = drawn('@viewer_23 שלום');
    setChatWords(el, 'hello');
    expect(el.innerHTML).toBe('hello');
  });
});
