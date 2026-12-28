import { afterEach, describe, expect, it } from 'vitest';
import { type Gone, KEPT_CLASS, KeptLines, noteGone } from './kept';

/** Cases mutation testing found no test held: whose line a redrawn or reused row is. */
const isRow = (el: Element): boolean => el.classList.contains('row');
const words = (root: ParentNode): string[] => [...root.querySelectorAll(`.${KEPT_CLASS} .kt-kept-text`)].map((e) => e.textContent ?? '');

function row(list: Element, k: KeptLines, text: string, user: string): HTMLElement {
  const el = list.appendChild(document.createElement('div'));
  el.className = 'row';
  k.remember(el, el, text, user);
  return el;
}

/** The changes `change` makes to the list, written down as the site's observer does. */
function takenOff(list: Element, change: () => void): Gone {
  const watch = new MutationObserver(() => undefined);
  watch.observe(list, { childList: true });
  change();
  const gone: Gone = new Map();
  for (const rec of watch.takeRecords()) noteGone(gone, rec, isRow);
  watch.disconnect();
  return gone;
}

const on = (): KeptLines => {
  const k = new KeptLines();
  k.setEnabled(true);
  return k;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a line taken off as another is drawn in its place', () => {
  it.each([
    ['another viewer saying the same words', 'gg', 'bea'],
    ['its author saying something else', 'otra cosa', 'ana'],
  ])('is kept when the new row is %s', (_, text, user) => {
    const k = on();
    const list = document.body.appendChild(document.createElement('div'));
    row(list, k, 'antes', 'cai');
    const deleted = row(list, k, 'gg', 'ana');
    row(list, k, 'despues', 'dan');
    let drawn!: HTMLElement;
    const gone = takenOff(list, () => {
      drawn = document.createElement('div');
      drawn.className = 'row';
      deleted.replaceWith(drawn);
    });
    // The observer reads the new rows of a batch before it looks at what left.
    k.remember(drawn, drawn, text, user);
    k.keepGone(gone, isRow, (el) => el, new Set([drawn]));
    expect(words(list)).toEqual(['gg']);
  });
});

describe('a deleted line its filters hide', () => {
  it('stays gone once its row is shown again', () => {
    const k = on();
    const el = row(document.body, k, 'gg', 'ana');
    el.style.display = 'none';
    expect(k.keepHere(el, el, 'ana')).toBe(false);
    el.style.display = '';
    expect(k.keepHere(el, el, 'ana')).toBe(false);
    expect(words(document.body)).toEqual([]);
  });
});

describe('a row given the same words by another viewer', () => {
  it('loses the line kept under it for the first one', () => {
    const k = on();
    const list = document.body.appendChild(document.createElement('div'));
    const above = row(list, k, 'gg', 'ana');
    const deleted = row(list, k, 'adios', 'bea');
    row(list, k, 'despues', 'cai');
    k.keepGone(takenOff(list, () => deleted.remove()), isRow, (el) => el);
    k.remember(above, above, 'gg', 'dan');
    expect(words(list)).toEqual([]);
  });
});
