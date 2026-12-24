import { afterEach, describe, expect, it } from 'vitest';
import { KEPT_CLASS, KeptLines, removedAnchor, removeKept } from './kept';

/** A chat line as any site draws one: the row, the part our translation goes into, the translation. */
function line(list: Element, text: string, translation?: string): { row: Element; target: Element } {
  const row = list.appendChild(document.createElement('div'));
  row.className = 'row';
  const target = row.appendChild(document.createElement('div'));
  const words = target.appendChild(document.createElement('span'));
  words.textContent = text;
  if (translation) {
    const tr = target.appendChild(document.createElement('div'));
    tr.className = 'kt-translation';
    const flag = tr.appendChild(document.createElement('span'));
    flag.className = 'kt-src-flag';
    flag.textContent = 'ES';
    const t = tr.appendChild(document.createElement('span'));
    t.dir = 'auto';
    t.textContent = translation;
  }
  return { row, target };
}

const isRow = (el: Element): boolean => el.classList.contains('row');
const kept = (root: ParentNode): HTMLElement[] => Array.from(root.querySelectorAll<HTMLElement>(`.${KEPT_CLASS}`));

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a line deleted where it stands', () => {
  it('keeps the mark, the words and the translation, in the line', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const { row, target } = line(document.body, 'hola amigos', 'hello friends');
    k.remember(row, target, 'hola amigos', 'ana');
    expect(k.keepHere(row, target)).toBe(true);
    const [block] = kept(target);
    expect(block?.querySelector('.kt-kept-mark')?.textContent).toBe('Deleted');
    expect(block?.querySelector('.kt-kept-text')?.textContent).toBe('hola amigos');
    expect(block?.querySelector('.kt-kept-tr')?.textContent).toBe('hello friends');
    // The author is right there on the line.
    expect(block?.querySelector('.kt-kept-user')).toBeNull();
  });

  it('draws one block however many times the site says so', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const { row, target } = line(document.body, 'hola');
    k.remember(row, target, 'hola', 'ana');
    k.keepHere(row, target);
    k.keepHere(row, target);
    expect(kept(target)).toHaveLength(1);
    expect(kept(target)[0]!.querySelector('.kt-kept-tr')).toBeNull();
  });

  it('goes when the line says something again', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const { row, target } = line(document.body, 'hola');
    k.remember(row, target, 'hola', 'ana');
    k.keepHere(row, target);
    k.remember(row, target, 'hola', 'ana');
    expect(kept(target)).toHaveLength(0);
  });

  it('keeps nothing for a line it never saw', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const { row, target } = line(document.body, 'hola');
    expect(k.keepHere(row, target)).toBe(false);
    expect(kept(document.body)).toHaveLength(0);
  });
});

describe('a line taken off the page', () => {
  /** What a MutationObserver records for `row` leaving, read the moment it leaves. */
  const leave = (row: Element) => {
    const rec = { previousSibling: row.previousSibling, nextSibling: row.nextSibling } as unknown as MutationRecord;
    row.remove();
    return rec;
  };

  it('is kept with its author under the line before it', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const before = line(document.body, 'primero');
    const { row, target } = line(document.body, 'hola amigos', 'hello friends');
    line(document.body, 'tercero');
    k.remember(row, target, 'hola amigos', 'ana');
    const around = removedAnchor(leave(row), isRow);
    expect(around?.prev).toBe(before.row);
    expect(k.keepGone(row, around!, before.target)).toBe(true);
    const [block] = kept(before.target);
    expect(block?.querySelector('.kt-kept-user')?.textContent).toBe('ana');
    expect(block?.querySelector('.kt-kept-text')?.textContent).toBe('hola amigos');
    expect(block?.querySelector('.kt-kept-tr')?.textContent).toBe('hello friends');
  });

  it('is not a deletion when the oldest line leaves the top, or the last one the bottom', () => {
    const a = line(document.body, 'uno');
    line(document.body, 'dos');
    const c = line(document.body, 'tres');
    expect(removedAnchor(leave(a.row), isRow)).toBeNull();
    expect(removedAnchor(leave(c.row), isRow)).toBeNull();
  });

  it('keeps nothing when the lines after it leave in the same batch (bottom trimmed, chat cleared)', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const rows = ['uno', 'dos', 'tres', 'cuatro'].map((t) => line(document.body, t));
    for (const r of rows) k.remember(r.row, r.target, r.row.textContent!, 'ana');
    // Removed top to bottom: the record of `dos` still sees `tres` on the page.
    const recs = rows.slice(1).map((r) => [r.row, removedAnchor(leave(r.row), isRow)] as const);
    expect(recs[0]![1]).not.toBeNull();
    for (const [row, around] of recs) if (around) k.keepGone(row, around, rows[0]!.target);
    expect(kept(document.body)).toHaveLength(0);
  });

  it('keeps nothing for a line moved rather than removed', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const a = line(document.body, 'uno');
    const b = line(document.body, 'dos');
    line(document.body, 'tres');
    k.remember(b.row, b.target, 'dos', 'bob');
    const around = removedAnchor(leave(b.row), isRow);
    document.body.appendChild(b.row);
    expect(k.keepGone(b.row, around!, a.target)).toBe(false);
    expect(kept(document.body)).toHaveLength(0);
  });

  it('keeps nothing for a line the reader filtered out (blocked keyword)', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const a = line(document.body, 'uno');
    const b = line(document.body, 'spoiler');
    line(document.body, 'tres');
    k.remember(b.row, b.target, 'spoiler', 'bob');
    (b.row as HTMLElement).style.display = 'none';
    expect(k.keepHere(b.row, b.target)).toBe(false);
    expect(k.keepGone(b.row, removedAnchor(leave(b.row), isRow)!, a.target)).toBe(false);
    expect(kept(document.body)).toHaveLength(0);
  });

  it('goes from a recycled line that now carries another message', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const before = line(document.body, 'primero');
    const gone = line(document.body, 'hola');
    line(document.body, 'tercero');
    k.remember(before.row, before.target, 'primero', 'bob');
    k.remember(gone.row, gone.target, 'hola', 'ana');
    k.keepGone(gone.row, removedAnchor(leave(gone.row), isRow)!, before.target);
    k.remember(before.row, before.target, 'primero', 'bob');
    expect(kept(before.target)).toHaveLength(1);
    k.remember(before.row, before.target, 'otro', 'eve');
    expect(kept(before.target)).toHaveLength(0);
  });

  it('goes from a recycled line read before the option was on', () => {
    const k = new KeptLines();
    const before = line(document.body, 'primero');
    const gone = line(document.body, 'hola');
    line(document.body, 'tercero');
    k.remember(before.row, before.target, 'primero', 'bob');
    k.setEnabled(true);
    k.remember(gone.row, gone.target, 'hola', 'ana');
    k.keepGone(gone.row, removedAnchor(leave(gone.row), isRow)!, before.target);
    expect(kept(before.target)).toHaveLength(1);
    k.remember(before.row, before.target, 'otro', 'eve');
    expect(kept(before.target)).toHaveLength(0);
  });
});

describe('the block', () => {
  it('is text only, whatever the line said', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const evil = '<img src=x onerror="alert(1)"><a href="https://example.com">x</a>';
    const { row, target } = line(document.body, evil);
    k.remember(row, target, evil, '<b>ana</b>');
    k.keepHere(row, target);
    const [block] = kept(target);
    expect(block!.querySelector('img, a, b')).toBeNull();
    expect(block!.querySelector('.kt-kept-text')!.textContent).toBe(evil);
  });
});

describe('the option', () => {
  it('off, remembers and keeps nothing', () => {
    const k = new KeptLines();
    const { row, target } = line(document.body, 'hola');
    k.remember(row, target, 'hola', 'ana');
    k.setEnabled(true);
    expect(k.keepHere(row, target)).toBe(false);
    expect(kept(document.body)).toHaveLength(0);
    expect(kept(document.body)).toHaveLength(0);
  });

  it('turned off, takes every kept block away and forgets', () => {
    const k = new KeptLines();
    k.setEnabled(true);
    const { row, target } = line(document.body, 'hola');
    k.remember(row, target, 'hola', 'ana');
    k.keepHere(row, target);
    expect(kept(document.body)).toHaveLength(1);
    k.setEnabled(false);
    expect(kept(document.body)).toHaveLength(0);
    k.setEnabled(true);
    expect(k.keepHere(row, target)).toBe(false);
  });

  it('removeKept leaves everything else in place', () => {
    const { target } = line(document.body, 'hola', 'hi');
    const block = target.appendChild(document.createElement('div'));
    block.className = KEPT_CLASS;
    removeKept(document.body);
    expect(target.querySelector('.kt-translation')).not.toBeNull();
    expect(kept(document.body)).toHaveLength(0);
  });
});
