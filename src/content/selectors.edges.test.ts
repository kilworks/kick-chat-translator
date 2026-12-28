import { afterEach, describe, expect, it } from 'vitest';
import { findChatContainer, findChatPanel, isShown } from './selectors';

/** Cases mutation testing found no test held: which list and panel are taken when a hidden copy is there. */
const list = (which: string, style = ''): string =>
  `<div id="channel-chatroom" data-which="${which}" style="${style}"><div class="no-scrollbar" data-which="${which}"><div data-index="0"></div></div></div>`;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a chat with a hidden copy', () => {
  it('takes the list on screen, wherever the copy sits', () => {
    document.body.innerHTML = list('copy', 'display:none') + list('live');
    expect(findChatContainer()?.getAttribute('data-which')).toBe('live');
    expect(findChatPanel()?.getAttribute('data-which')).toBe('live');
  });

  it('takes the first list with rows when none is on screen', () => {
    document.body.innerHTML = list('first', 'display:none') + list('second', 'display:none');
    expect(findChatContainer()?.getAttribute('data-which')).toBe('first');
    expect(findChatPanel()?.getAttribute('data-which')).toBe('first');
  });

  it('prefers a panel with rows to an empty one', () => {
    document.body.innerHTML = '<div id="channel-chatroom" data-which="empty"></div>' + list('rows', 'display:none');
    expect(findChatPanel()?.getAttribute('data-which')).toBe('rows');
  });
});

describe('a browser without checkVisibility', () => {
  it('counts the boxes an element is drawn in', () => {
    const el = document.createElement('div');
    Object.defineProperty(el, 'checkVisibility', { value: undefined });
    Object.defineProperty(el, 'getClientRects', { value: () => [] });
    expect(isShown(el)).toBe(false);
  });

  it('counts an element with a box as shown', () => {
    const el = document.createElement('div');
    Object.defineProperty(el, 'checkVisibility', { value: undefined });
    Object.defineProperty(el, 'getClientRects', { value: () => [{}] });
    expect(isShown(el)).toBe(true);
  });
});
