/**
 * Kick chat DOM selectors as of 2026.
 *
 * Modern Kick uses a virtualised list (react-virtuoso style) where each chat row
 * is an `<div data-index="N">` positioned absolutely. `data-index` is RENUMBERED
 * by the virtualiser: it is not a message ID.
 *
 * 7TV (a popular emote extension) wraps text tokens in `span.seventv-text-token`
 * and adds the class `seventv-chat-observer` to the scroll container.
 */

import { linksIn, trimMarks } from '~/shared/links';
import { asRead } from '~/shared/normalize';

export const SELECTORS = {
  containers: [
    '#channel-chatroom .no-scrollbar',
    '#channel-chatroom [class*="virtuoso"]',
    '#channel-chatroom',
    // Legacy fallbacks
    '#chatroom-messages',
    '[data-chat-id]',
    '[data-testid="chat-messages"]',
  ],
  messageRows: ['div[data-index]'],
} as const;

/**
 * Candidate selectors for Kick's chat *composer* (the box you type into), ordered
 * most-specific first. Verified live (2026): Kick renders a Lexical editor —
 * `div.editor-input[role="textbox"][contenteditable="true"][data-testid="chat-input"]`.
 * The first and `[data-testid="chat-input"]` selectors both match it; the rest cover
 * legacy/mobile textarea layouts. If Kick renames things the feature simply doesn't
 * mount (graceful no-op).
 */
export const COMPOSE_SELECTORS = [
  '#channel-chatroom div[contenteditable="true"]',
  '#channel-chatroom [role="textbox"][contenteditable="true"]',
  '#channel-chatroom textarea',
  '[data-testid="chat-input"]',
  '[data-testid="message-input"]',
  'div[contenteditable="true"][data-editor]',
  '[contenteditable="true"][role="textbox"]',
] as const;

/** The button that sends the box. Read on two live channels, 2026-12-29. */
export const SEND_BUTTON = '#send-message-button';

/**
 * Find the chat composer element, or null when not present (e.g. not on a channel page).
 *
 * The one on screen first: after a channel switch Kick keeps the previous chat as a hidden
 * copy that comes first in the page (see findChatContainer), and its box is never typed in.
 */
export function findComposer(root: ParentNode = document): HTMLElement | null {
  // Among the matches of one selector only: the last ones match any field of the page.
  const sel = COMPOSE_SELECTORS.find((s) => root.querySelector(s));
  const boxes = sel ? [...root.querySelectorAll<HTMLElement>(sel)] : [];
  return boxes.find(isShown) ?? boxes[0] ?? null;
}

export function pickFirst(root: ParentNode, list: readonly string[]): Element | null {
  for (const sel of list) {
    try {
      const found = root.querySelector(sel);
      if (found) return found;
    } catch {
      /* invalid selector, ignore */
    }
  }
  return null;
}

/**
 * The chat container: the first candidate that actually holds message rows.
 *
 * Matching a container selector is not enough. On current Kick three elements
 * match `#channel-chatroom .no-scrollbar` and only the second one is the message
 * list, so taking the first match binds the observer to an element that never
 * receives a message and nothing is ever translated.
 *
 * Returns null while no candidate holds a row yet (chat still empty), so the
 * caller keeps polling rather than binding to the wrong element for good.
 *
 * A list on screen wins over one that is not. After a channel switch Kick keeps
 * the previous chat as a hidden copy, rows included, while the new list is still
 * empty: taking the first list with rows bound the observer to that copy, and
 * nothing was translated until a reload. Measured live, 0 of 13 new lines.
 */
export function findChatContainer(root: ParentNode = document): Element | null {
  let hidden: Element | null = null;
  for (const sel of SELECTORS.containers) {
    let nodes: NodeListOf<Element>;
    try {
      nodes = root.querySelectorAll(sel);
    } catch {
      continue; // invalid selector, ignore
    }
    for (const el of nodes) {
      if (!el.querySelector(SELECTORS.messageRows[0])) continue;
      if (isShown(el)) return el;
      hidden ??= el;
    }
  }
  return hidden;
}

/**
 * Laid out on screen: `display: none` on it or any ancestor leaves no box.
 *
 * `checkVisibility` answers the same question from computed style alone.
 * `getClientRects` needs geometry, so asked while a fast chat keeps the page
 * dirty it forces a full layout on the spot, and the two watchers that ask
 * twice a second each did exactly that for as long as the tab was open.
 * Browsers without it (Firefox before 106) keep the box count.
 */
export function isShown(el: Element): boolean {
  const v = el as Element & { checkVisibility?: () => boolean };
  if (typeof v.checkVisibility === 'function') return v.checkVisibility();
  return el.getClientRects().length > 0;
}

/**
 * The message row a mutation happened inside, if any.
 *
 * A virtual scroller reusing a row replaces its CONTENTS: the added nodes are
 * the new message's spans, and the row itself is only the mutation target.
 * Collecting candidates from added nodes and their descendants therefore never
 * reaches the row, and the new message is never translated. Nothing was left on
 * the line either, because nothing decided anything about it.
 */
export function enclosingMessageRow(node: Node): Element | undefined {
  const el = node instanceof Element ? node : node.parentElement;
  return el?.closest('div[data-index]') ?? undefined;
}

export function findAllRows(container: ParentNode): Element[] {
  return Array.from(container.querySelectorAll('div[data-index]'));
}

/**
 * The chat panel Kick is actually showing.
 *
 * Measured live: the page can hold two elements with id `channel-chatroom`. React
 * streaming leaves the server-rendered copy inside a suspense placeholder that it
 * hides with `display: none`, and that copy comes first in document order, so a
 * plain `querySelector('#channel-chatroom')` picks the dead one. The live panel is
 * the one holding message rows; when the chat is still empty, the one with a box.
 */
export function findChatPanel(root: ParentNode = document): Element | null {
  const panels = Array.from(root.querySelectorAll(CHAT_PANEL_SELECTOR));
  const hasRows = (p: Element) => p.querySelector(SELECTORS.messageRows[0]) !== null;
  return (
    // The hidden copy Kick keeps after a channel switch has rows too.
    panels.find((p) => hasRows(p) && isShown(p)) ??
    panels.find(hasRows) ??
    panels.find((p) => p.getBoundingClientRect().height > 0) ??
    panels[0] ??
    null
  );
}

export const CHAT_PANEL_SELECTOR = '#channel-chatroom';

/**
 * What the shared pipeline asks of a row. Kick needs neither: a deleted line loses the span its text
 * is read from, so it reads as empty (observer.ts), and it has no replay chat.
 */
export const isDeletedRow = (_row: Element): boolean => false;

/** The notice Kick puts after, or in place of, the words of a deleted line (read in its chat code, 2026-12-24). */
export const hasDeletionNotice = (row: Element): boolean =>
  row.querySelector('span.text-neutral > span.font-semibold:last-child') !== null;
export const isReplayRow = (_row: Element): boolean => false;

export function matchesMessageRow(el: Element): boolean {
  return el instanceof HTMLElement && el.hasAttribute('data-index');
}

/**
 * Extract just the message body (text only — no timestamp, no username, no separator),
 * preferring 7TV-tokenised text when present to avoid the native+7TV duplicate text bug.
 */
export function extractMessageText(row: Element): string {
  const sevenTv = row.querySelectorAll<HTMLElement>('span.seventv-text-token');
  if (sevenTv.length > 0) {
    return joinTexts(Array.from(sevenTv));
  }
  // Native Kick: text spans have class "font-normal" but NOT "font-bold" (which is username/separator)
  const native = Array.from(row.querySelectorAll<HTMLElement>('span.font-normal')).filter(
    (s) => !s.classList.contains('font-bold'),
  );
  if (native.length > 0) return joinTexts(native);
  // A message sent with a gift or a reward is drawn on a card, without font-normal
  // (live, 2026-12-24): these paid lines were never translated.
  return joinTexts(Array.from(row.querySelectorAll<HTMLElement>('span.whitespace-pre-line')));
}

/** Kick's own and 7TV's, inside the words of the message: the author's badges are pictures too, and so is a gift. */
const EMOTE_SELECTOR = ':is(span.font-normal, span.whitespace-pre-line, .seventv-emote-box) img[alt]';

/** The emotes of the message, by name: a picture whose `alt` says it. */
export function extractEmoteNames(row: Element): string[] {
  return Array.from(row.querySelectorAll(EMOTE_SELECTOR), (img) => img.getAttribute('alt')?.trim() ?? '').filter(Boolean);
}

/**
 * An anchor the parser knows for a link from end to end: kept out of what an engine reads, and shown
 * again. Any other one stays out of the line, as no address may reach an engine as words (PRIVACY.md).
 */
function isAddress(node: Node): boolean {
  if (!(node instanceof HTMLAnchorElement)) return false;
  const text = node.textContent ?? '';
  const [found] = linksIn(text);
  return found !== undefined && trimMarks(found[0]) === text;
}

function joinTexts(els: HTMLElement[]): string {
  const texts = els.map((e) => {
    // Only the words of a mixed span: an emote stands for a space, or
    // "luno<emote>pregunta" typed without one was read as the single word "lunopregunta".
    const text = Array.from(e.childNodes)
      // Kick draws an address as an <a> inside the span.
      .map((n) => (n.nodeType === Node.TEXT_NODE || isAddress(n) ? (n.textContent ?? '') : n.nodeType === Node.ELEMENT_NODE ? ' ' : ''))
      .join('');
    if (text.trim()) return text;
    // Words held deeper than the span itself, still without the address left out above.
    const deeper = e.cloneNode(true) as HTMLElement;
    for (const el of deeper.querySelectorAll('a, img')) if (!isAddress(el)) el.replaceWith(' ');
    return deeper.textContent ?? '';
  });
  return asRead(texts.join(' '));
}

/** Best-effort username extraction, as shown. */
export function extractDisplayName(row: Element): string | undefined {
  // Kick wraps the username in a button with title=<user> on hover-tooltipped variants
  const btn = row.querySelector('button[title]');
  const fromTitle = btn?.getAttribute('title');
  if (fromTitle) return fromTitle.trim();
  // Otherwise: the styled (colored) bold span is the username
  const styled = row.querySelector('span.inline-flex.font-bold[style*="color"]');
  if (styled?.textContent) return styled.textContent.trim();
  const anyBold = row.querySelector('button span.font-bold, button span[style*="color"]');
  if (anyBold?.textContent) return anyBold.textContent.trim();
  // Current Kick (checked against live chat, 2026-08): the name is the button's
  // own text with no inner span —
  // <button class="inline font-bold" style="color:…">name</button>.
  const nameButton = row.querySelector('button.font-bold');
  return nameButton?.textContent?.trim() ?? undefined;
}

/** The author, lowercased: how names are compared. */
export function extractUsername(row: Element): string | undefined {
  return extractDisplayName(row)?.toLowerCase();
}

/**
 * Pick the deepest container we should append our translation to,
 * so it stays inside the message bubble (rounded-lg padding) rather than
 * sitting outside the message row.
 */
export function pickInjectionTarget(row: Element): Element {
  return (
    row.querySelector('div.w-full.min-w-0.shrink-0') ??
    row.querySelector('div.group') ??
    (row.firstElementChild as Element | null) ??
    row
  );
}

const rowSerial = new WeakMap<Element, number>();
let nextSerial = 0;

/**
 * An id for the row: the element, and a hash of what it says. Never `data-index`: once the list
 * is full Kick renumbers every row at every message, and each line came back as a new one
 * (live, 2026-12-03: 2916 renumberings in 2.5 min, 159 lines handled twice).
 */
export function buildSyntheticId(row: Element, username: string, text: string): string {
  let serial = rowSerial.get(row);
  if (serial === undefined) {
    serial = nextSerial++;
    rowSerial.set(row, serial);
  }
  const seed = `${username}::${text}`;
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) | 0;
  }
  return `n${serial}_h${(h >>> 0).toString(36)}`;
}
