/**
 * Messages deleted by a moderator, kept on screen when the reader asks for it
 * (setting `keepDeleted`, off by default).
 *
 * Shared byte for byte by every site's extension (sister.txt). The site's own
 * observer says when a line it handed on was deleted; this module remembers what
 * that line said and draws what is kept. Nothing of the site's markup is copied:
 * the block is built from text alone (textContent), so a deleted line cannot
 * bring a link, an image or a script back with it.
 *
 * Two cases, because sites delete in two ways:
 * - the line is marked or emptied where it stands: the block goes into that
 *   line (`keepHere`);
 * - the line is taken off the page: the block, with the author's name, goes
 *   under the previous line still there (`keepGone`). A line taken from the top
 *   of the list (the site trimming its oldest lines), from its bottom (a list
 *   that only draws what is in view) or from a list left empty (chat cleared)
 *   keeps nothing: `removedAnchor` says which.
 *
 * Only lines handed on while the option was on are remembered: a line deleted
 * before it was read, or before the page was opened, has nothing to show.
 */
import { msg } from './msg';

export const KEPT_CLASS = 'kt-kept';
const KEPT_ATTR = 'data-kt-kept';
type Kind = 'here' | 'gone';

/** The words of our own translation in a line, whatever the display style. The badges carry no `dir`. */
const TRANSLATION_WORDS = '.kt-translation > [dir], .kt-translation-inline > [dir], .kt-translation-replace > [dir]';

interface Line {
  text: string;
  user: string;
}

export class KeptLines {
  private on = false;
  private lines = new WeakMap<Element, Line>();

  get enabled(): boolean {
    return this.on;
  }

  /** Turned off, every kept block under `root` goes and nothing is remembered any more. */
  setEnabled(on: boolean, root: ParentNode = document): void {
    if (this.on === on) return;
    this.on = on;
    if (on) return;
    this.lines = new WeakMap();
    removeKept(root);
  }

  /**
   * A line handed on for translation. Nothing is held while the option is off.
   * A row written again (the same words back, or a recycled row carrying another
   * message) loses the block of what it used to say.
   */
  remember(row: Element, target: Element, text: string, user: string): void {
    if (!this.on) return;
    const was = this.lines.get(row);
    clear(target, 'here');
    // A row not known yet may be a recycled one read while the option was off: what hangs under it is not its own.
    if (!was || was.text !== text || was.user !== user) clear(target, 'gone');
    this.lines.set(row, { text, user });
  }

  /**
   * The line was deleted where it stands. Called before anything takes our
   * translation out of it, so the translation can still be read. True when the
   * line has its block.
   */
  keepHere(row: Element, target: Element): boolean {
    const line = this.on && !hidden(row) ? this.lines.get(row) : undefined;
    if (!line) return false;
    if (!has(target, 'here')) target.appendChild(block(line, translationIn(row), 'here'));
    return true;
  }

  /**
   * The line left the page. Called once the site's batch of changes is over,
   * with what `removedAnchor` found when the line went: drawn only if the line
   * is still off the page (not moved) and both neighbours are still on it (not
   * a list emptied, or trimmed several lines at a time). `anchorTarget` is where
   * the previous line takes its translation. True when a block was drawn.
   */
  keepGone(row: Element, around: Neighbours, anchorTarget: Element): boolean {
    if (row.isConnected || !around.prev.isConnected || !around.next.isConnected) return false;
    const line = this.on && !hidden(row) ? this.lines.get(row) : undefined;
    if (!line) return false;
    this.lines.delete(row);
    anchorTarget.appendChild(block(line, translationIn(row), 'gone'));
    return true;
  }
}

/** The lines a removed row sat between. */
export interface Neighbours {
  prev: Element;
  next: Element;
}

/**
 * The lines a removed row sat between, when the removal may have deleted a
 * message: a row before it and a row after it. Anything else is the site
 * keeping its list short (oldest lines off the top, lines out of view off the
 * bottom) and keeps nothing. Both are checked again by `keepGone` once the
 * batch is over, since the next line may be on its way out too.
 */
export function removedAnchor(rec: MutationRecord, isRow: (el: Element) => boolean): Neighbours | null {
  const prev = rec.previousSibling;
  const next = rec.nextSibling;
  if (!(prev instanceof Element) || !(next instanceof Element)) return null;
  if (!prev.isConnected || !next.isConnected || !isRow(prev) || !isRow(next)) return null;
  return { prev, next };
}

/** Every kept block under `root`. */
export function removeKept(root: ParentNode): void {
  for (const el of Array.from(root.querySelectorAll(`.${KEPT_CLASS}`))) el.remove();
}

/** A line the reader's filters hide (a blocked keyword) is not brought back by its deletion. */
function hidden(row: Element): boolean {
  return (row as HTMLElement).style?.display === 'none';
}

function translationIn(row: Element): string {
  return row.querySelector(TRANSLATION_WORDS)?.textContent?.trim() ?? '';
}

function has(target: Element, kind: Kind): boolean {
  for (const child of target.children) if (child.getAttribute(KEPT_ATTR) === kind) return true;
  return false;
}

function clear(target: Element, kind: Kind): void {
  for (const child of Array.from(target.children)) if (child.getAttribute(KEPT_ATTR) === kind) child.remove();
}

function part(className: string, text: string, dir = false): HTMLElement {
  const el = document.createElement('span');
  el.className = className;
  if (dir) el.dir = 'auto';
  el.textContent = text;
  return el;
}

function block(line: Line, translation: string, kind: Kind): HTMLElement {
  const el = document.createElement('div');
  el.className = KEPT_CLASS;
  el.setAttribute(KEPT_ATTR, kind);
  el.appendChild(part('kt-kept-mark', msg('keptDeleted', 'Deleted')));
  if (kind === 'gone' && line.user) el.appendChild(part('kt-kept-user', line.user));
  el.appendChild(part('kt-kept-text', line.text, true));
  if (translation && translation !== line.text) el.appendChild(part('kt-kept-tr', translation, true));
  return el;
}
