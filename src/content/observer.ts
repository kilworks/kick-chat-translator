import {
  buildSyntheticId,
  enclosingMessageRow,
  extractMessageText,
  extractUsername,
  findAllRows,
  findChatContainer,
  hasDeletionNotice,
  isShown,
  matchesMessageRow,
  pickInjectionTarget,
} from './selectors';
import { removeAllArtifacts } from './injector';
import { noteGone, type Gone, type KeptLines } from './kept';
import { rootLogger } from '~/shared/logger';
import { createMetrics } from '~/shared/metrics';

const log = rootLogger.child('observer');
const metrics = createMetrics('content');

export interface DomMessage {
  /** The row element (`div[data-index]`). */
  rowElement: Element;
  /** Container we should append translations into (kept INSIDE the message bubble). */
  injectionTarget: Element;
  id: string;
  text: string;
  usernameGuess: string | undefined;
  /** The row held another message before this one. */
  reused: boolean;
}

type Callback = (msg: DomMessage) => void;

const PROCESSED_MARK = 'data-kt-id';

/**
 * Signe la marque de CETTE instance du script.
 *
 * Une mise a jour de l'extension laisse l'ancien script dans la page, coupe de
 * `chrome.runtime` mais toujours observateur. Son MutationObserver a ete cree
 * le premier, donc il marque chaque nouvelle ligne avant le nouveau script, qui
 * la prenait pour deja traitee : l'onglet ne traduisait plus rien. Les versions
 * deja publiees ecrivent l'id nu ; une marque prefixee par instance ne peut pas
 * leur etre egale.
 */
export const INSTANCE = Math.random().toString(36).slice(2, 8);

/** True while the row still holds the message its mark was written for. */
export function holdsMarkedMessage(row: Element): boolean {
  const id = buildSyntheticId(row, extractUsername(row) ?? '', extractMessageText(row));
  return row.getAttribute(PROCESSED_MARK) === `${INSTANCE}:${id}`;
}

/** The stamp inject() puts on a line that holds a translation: without one, nothing may hide the original. */
function dropStaleStamp(target: Node): void {
  if (!(target instanceof Element) || !target.hasAttribute('data-kt-tr')) return;
  for (const child of target.children) if (child.className.toString().startsWith('kt-translation')) return;
  target.removeAttribute('data-kt-tr');
}

/**
 * Kick (2026-12) scrolls to the newest message when one arrives, never when a
 * row grows: a translation landing after that left the newest line under the
 * fold until the next message, 40 % of the time on a fast chat against 0.5 %
 * without us (docs/kick-chat-2026-12-perf.md). `sizer` is the element Kick gives
 * the height of the whole list. Only a list that was at its bottom before it
 * grew is moved, so a reader gone back up stays where they are.
 */
function keepAtBottom(sizer: Element): (() => void) | undefined {
  const list = sizer.closest('#chatroom-messages');
  if (!list || list === sizer || typeof ResizeObserver === 'undefined') return undefined;
  // A wheel turned up starts a smooth scroll whose first pixels still look like the bottom. Kick's own list
  // distrusts the position for 400 ms; on a busy chat that still pulled readers back 5 times in 77 (Firefox).
  let leavingUntil = 0;
  const onWheel = (event: Event): void => {
    if ((event as WheelEvent).deltaY < 0) leavingUntil = Date.now() + 2000;
  };
  list.addEventListener('wheel', onWheel, { passive: true });
  let height: number | undefined;
  const watcher = new ResizeObserver((entries) => {
    const now = entries[entries.length - 1]!.contentRect.height;
    const grown = now - (height ?? now);
    height = now;
    if (grown <= 0 || Date.now() < leavingUntil) return;
    // Read right after layout, so nothing is recalculated for it.
    const gap = list.scrollHeight - list.scrollTop - list.clientHeight;
    if (gap >= 1 && gap - grown <= 2) list.scrollTop = list.scrollHeight;
  });
  watcher.observe(sizer);
  return () => {
    watcher.disconnect();
    list.removeEventListener('wheel', onWheel);
  };
}

export class ChatObserver {
  private listObserver: MutationObserver | undefined;
  private containerWatcher: MutationObserver | undefined;
  private releaseBottom: (() => void) | undefined;
  /** The list `releaseBottom` lets go of. */
  private followed: Element | undefined;
  private container: Element | undefined;
  private pollHandle: ReturnType<typeof setTimeout> | undefined;
  private cb: Callback;
  private running = false;
  /** Changes at every teardown, so a scan knows that a line it delivered took it down. */
  private attachment = 0;

  /** True while a hidden tab should still be translated: "pause when hidden" is off. */
  private attachWhenHidden: () => boolean;

  /** Deleted lines kept on screen, when the reader asked for it. */
  private kept: KeptLines | undefined;

  /** A row no message is handed on for: nothing to translate (a lone emote, a deleted line), or read again unchanged. */
  /** A row with no new words to read. True back: read it as a new message all the same. */
  private onUntold: ((row: Element, deleted: boolean) => boolean | void) | undefined;

  constructor(
    cb: Callback,
    attachWhenHidden: () => boolean = () => false,
    kept?: KeptLines,
    onUntold?: (row: Element, deleted: boolean) => boolean | void,
  ) {
    this.cb = cb;
    this.attachWhenHidden = attachWhenHidden;
    this.kept = kept;
    this.onUntold = onUntold;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.tryAttach();
  }

  /** The tab is hidden: the list is still followed, a translation asked before can land under its last line. */
  pause(): void {
    this.running = false;
    this.detach();
  }

  stop(): void {
    this.pause();
    this.releaseBottom?.();
    this.releaseBottom = undefined;
    this.followed = undefined;
  }

  reset(): void {
    this.detach();
    if (this.running) this.tryAttach();
  }

  /** Single teardown path: the observers are dropped together or none is. */
  private detach(): void {
    this.attachment += 1;
    this.misses = 0;
    // A pending poll is part of what is attached: left running, it attaches a
    // second pair of observers beside the next one (two reset() calls while the
    // list is missing, measured: three pairs left connected).
    clearTimeout(this.pollHandle);
    this.pollHandle = undefined;
    this.listObserver?.disconnect();
    this.listObserver = undefined;
    this.containerWatcher?.disconnect();
    this.containerWatcher = undefined;
    this.container = undefined;
  }

  private tryAttach(): void {
    if (!this.running) return;
    // A hidden tab has nobody to translate for: no scan, and the poll below backs off.
    // Unless the reader turned "pause when hidden" off: a channel opened in a
    // background tab must translate without waiting for the tab to be shown.
    const hidden = document.hidden && !this.attachWhenHidden();
    const container = hidden ? null : findChatContainer(document);
    if (container) {
      if (__KT_METRICS__) metrics.count('dom.attach');
      this.misses = 0;
      this.attach(container);
      return;
    }
    // Selector health, the early warning for a Kick redesign. Today the only
    // signal is a toast the user sees once the extension is already broken; this
    // is the same fact, an hour earlier, in a number that can be read on demand.
    if (__KT_METRICS__) metrics.count('dom.container.miss');
    // 500 ms for the first ten seconds, when a chat that is about to appear should
    // be caught at once, then slower: a channel with no chat (offline, followers
    // only) scanned the whole document twice a second for as long as the tab lived.
    // A hidden tab does not count and waits 2 s, so coming back to it is not a 5 s lag.
    const delay = hidden ? 2000 : this.misses < 20 ? 500 : this.misses < 40 ? 1000 : this.misses < 60 ? 2000 : 5000;
    if (!hidden) this.misses += 1;
    this.pollHandle = setTimeout(() => this.tryAttach(), delay);
  }

  private attach(container: Element): void {
    log.debug('attached to', container.tagName, container.className);
    this.container = container;

    const mine = this.attachment;
    for (const row of findAllRows(container)) {
      this.process(row);
      // The line was the first of another channel: the route change stopped or replaced this scan.
      if (this.attachment !== mine) return;
    }

    // Virtual scrollers recycle DOM nodes: when a row is reused its inner content
    // is REPLACED (a childList mutation on the subtree), so childList+subtree is
    // sufficient. We deliberately do NOT watch characterData/attributes — on a
    // fast chat those fire constantly and would thrash the callback for no gain.
    this.listObserver = new MutationObserver((mutations) => {
      const candidates = new Set<Element>();
      const gone: Gone = new Map();
      const added = new Set<Element>();
      for (const mut of mutations) {
        // A translation taken out by the site (Kick or 7TV re-rendering the row)
        // leaves the stamp that hides the original behind: take it off.
        if (mut.removedNodes?.length) {
          dropStaleStamp(mut.target);
          // A line taken off the page from between two others was deleted (a ban): kept, when asked, under the one before.
          if (this.kept?.enabled) noteGone(gone, mut, matchesMessageRow);
        }
        for (const node of mut.addedNodes) {
          if (!(node instanceof Element)) continue;
          if (matchesMessageRow(node)) {
            candidates.add(node);
            added.add(node);
          } else {
            for (const row of findAllRows(node)) candidates.add(row);
          }
        }
        // Upward, for the recycling case the comment above describes. Replacing
        // a row's contents makes the row the mutation TARGET and never an added
        // node, so the loop above walks past it: measured with the extension
        // loaded, eight recycled rows were left untranslated, with no reason on
        // the line and no provider call. Re-processing a row whose text has not
        // changed costs nothing, since `process` returns on the id it already
        // carries, which is what keeps our own insertions from looping.
        const row = enclosingMessageRow(mut.target);
        if (row) candidates.add(row);
      }
      for (const row of candidates) {
        this.process(row);
        if (this.attachment !== mine) return;
      }
      // Last, once the batch is over: a line moved rather than removed, a chat emptied or a list
      // trimmed several lines at once in the same batch keeps nothing (keepGone checks).
      if (gone.size) this.kept?.keepGone(gone, matchesMessageRow, pickInjectionTarget, added);
    });
    this.listObserver.observe(container, { childList: true, subtree: true });
    if (this.followed !== container) {
      this.releaseBottom?.();
      this.releaseBottom = keepAtBottom(container);
      this.followed = container;
    }

    // Detect re-mount of the container (channel switch) at the document level.
    //
    // Removal is one way to lose it, hiding is the other: on a channel switch
    // Kick keeps the previous chat as a hidden copy and never removes it, so a
    // watcher that only checked `document.contains` stayed on a list that would
    // never receive another message. Checked at most twice a second, because
    // reading the layout on every mutation of a fast chat is not free.
    let lastShownCheck = 0;
    this.containerWatcher = new MutationObserver(() => {
      if (!document.contains(container)) {
        log.debug('container removed, rescanning');
        if (__KT_METRICS__) metrics.count('dom.container.remount');
        this.reset();
        return;
      }
      const now = Date.now();
      if (now - lastShownCheck < 500) return;
      lastShownCheck = now;
      if (isShown(container)) return;
      const onScreen = findChatContainer(document);
      if (onScreen && onScreen !== container && isShown(onScreen)) {
        log.debug('container hidden, moving to the one on screen');
        if (__KT_METRICS__) metrics.count('dom.container.hidden');
        this.reset();
      }
    });
    this.containerWatcher.observe(document.body, { childList: true, subtree: true });
  }

  /** Rows seen without a word (a lone emote, a deleted line): the message they get next is not their first. */
  private wordless = new WeakSet<Element>();

  private process(row: Element): void {
    if (__KT_METRICS__) metrics.count('dom.row.seen');
    const text = extractMessageText(row);
    if (!text) {
      this.wordless.add(row);
      // A row the observer matched but whose text selector returned nothing. A
      // handful is normal (system lines, emote-only rows). A ratio climbing
      // toward dom.row.seen means the message selectors stopped matching, which
      // is exactly what a Kick markup change looks like from in here.
      if (__KT_METRICS__) metrics.count('dom.row.textEmpty');
      // A line that had words and lost them was deleted, or its author banned or timed
      // out: Kick redraws it in place ("Deleted by a moderator") and our translation, a
      // sibling of the text, stayed readable under it. The mark goes with it, so the
      // same words coming back are a new line.
      const target = pickInjectionTarget(row);
      if (this.kept?.enabled) {
        // Kept, when asked, before the translation it shows is taken out. Only on Kick's own notice:
        // a recycled row whose new message is a lone emote reads as empty too.
        if (hasDeletionNotice(row)) this.kept.keepHere(row, target, extractUsername(row));
        else this.kept.forget(row, target);
      }
      if (row.hasAttribute(PROCESSED_MARK)) {
        removeAllArtifacts(target);
        row.removeAttribute(PROCESSED_MARK);
      }
      this.onUntold?.(row, hasDeletionNotice(row));
      return;
    }
    const username = extractUsername(row) ?? '';
    if (__KT_METRICS__ && !username) metrics.count('dom.row.noUsername');
    const id = buildSyntheticId(row, username, text);

    // If the row already carries our id mark AND it matches, we already processed it.
    const mark = `${INSTANCE}:${id}`;
    if (row.getAttribute(PROCESSED_MARK) === mark) {
      // On screen before the option was turned on: known from now on, or a redraw would take what hangs under it for a stranger's.
      this.kept?.rememberAgain(row, text, username);
      // Its emotes are not in the mark: one drawn after the words may be blocked. Hidden for one that
      // is gone, the same words were never translated: they go as a new message.
      if (this.onUntold?.(row, false) === true) {
        this.cb({ rowElement: row, reused: false, injectionTarget: pickInjectionTarget(row), id, text, usernameGuess: username || undefined });
      }
      return;
    }
    const reused = this.wordless.delete(row) || row.hasAttribute(PROCESSED_MARK);
    row.setAttribute(PROCESSED_MARK, mark);
    const target = pickInjectionTarget(row);
    this.kept?.remember(row, target, text, username);

    this.cb({
      rowElement: row,
      reused,
      injectionTarget: target,
      id,
      text,
      usernameGuess: username || undefined,
    });
  }

  /** Polls in a row that found no chat. */
  private misses = 0;
}
