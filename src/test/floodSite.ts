/**
 * Kick's half of the emoji flood: its chat list and rows. `emojiFlood.test.ts` and the browser
 * harness `test/e2e/emoji-flood.mjs` are shared with the sister repository, this file is not.
 * No syntax here that Node cannot strip, the harness imports this file.
 */
import type { FloodLine } from './emojiFlood.ts';

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const image = (name: string): string => `<span class="relative" data-emote-name="${name}"><img alt="${name}" src="data:,"></span>`;

export const PAGE_URL = 'https://kick.com/kt-flood';
/** The rows Kick keeps in the page (docs/kick-chat-2026-12-perf.md, 1.1). */
export const ROWS_IN_PAGE = 27;
export const LIST = '#chatroom-messages .no-scrollbar';
export const ROW = 'div[data-index]';
/** The element another emote extension redraws. */
export const BODY = 'span.font-normal';

/** The message as the site draws it: emote images, or their bare names when another extension draws them. */
export function bodyHtml(line: FloodLine): string {
  return line.parts.map((p) => ('text' in p ? esc(p.text) : line.late ? ` ${p.emote}` : image(p.emote))).join('');
}

/** The same message once 7TV has drawn its emotes: the words in tokens, the names gone. */
export function lateBodyHtml(line: FloodLine): string {
  return line.parts.map((p) => ('text' in p ? `<span class="seventv-text-token">${esc(p.text)}</span>` : image(p.emote))).join('');
}

/** A row, from live kick.com chat (selectors.test.ts). */
export function rowHtml(line: FloodLine, index: number): string {
  return `<div data-index="${index}" class="absolute inset-x-0 top-0"><div class="group relative px-2 lg:px-3"><div class="w-full min-w-0 shrink-0 rounded-lg px-2 break-words"><span class="text-neutral pr-1 font-semibold">04:16 AM</span><div class="inline-flex min-w-0 flex-nowrap items-baseline rounded cursor-pointer"><div class="flex items-center gap-1 self-center pr-1"><div class="inline-flex shrink-0 items-center"><div data-state="closed"><img alt="Level 39" src="data:,"></div></div></div><button class="inline font-bold" data-prevent-expand="true" style="color: rgb(255, 255, 255);">${line.user}</button></div><span class="inline-flex font-bold" aria-hidden="true">:&nbsp;</span><span class="leading-[1.55] font-normal">${bodyHtml(line)}</span></div></div></div>`;
}

/** The chat around `rows`, as nested on the live page. */
export function chatHtml(rows: string): string {
  return `<div id="channel-chatroom"><div class="no-scrollbar"></div><div id="chatroom-messages"><div class="no-scrollbar">${rows}</div></div><div contenteditable="true" role="textbox" data-testid="chat-input" class="editor-input"></div></div>`;
}

export const CSS = `#channel-chatroom{position:fixed;top:0;right:0;bottom:0;width:340px;display:flex;flex-direction:column}
#chatroom-messages{flex:1;min-height:0;position:relative;overflow-y:auto;contain:strict}
#chatroom-messages .no-scrollbar{position:relative}
.absolute{position:absolute}.inset-x-0{left:0;right:0}.top-0{top:0}.break-words{overflow-wrap:break-word}
.inline-flex{display:inline-flex}img{width:24px;height:24px;vertical-align:middle}[data-testid]{min-height:40px}`;

/**
 * Kick's list, run in the page: up to 300 messages kept, the last 27 mounted, rows keyed by message,
 * placed by a transform from their measured height, renumbered once the store is full, and new
 * messages released every 550 ms on a fast chat (docs/kick-chat-2026-12-perf.md, 1.2).
 */
export function mountChat(list: HTMLElement): (html: string) => HTMLElement[] {
  const scroller = list.parentElement!;
  const store: { id: number; html: string }[] = [];
  const mounted = new Map<number, HTMLElement>();
  const heights = new Map<number, number>();
  const ids = new Map<Element, number>();
  let last = 0;
  let queue: { id: number; html: string }[] = [];
  list.replaceChildren();
  const place = (): void => {
    let top = 0;
    store.forEach((m, i) => {
      const row = mounted.get(m.id);
      if (row) {
        row.dataset.index = String(i);
        row.style.transform = `translateY(${top}px)`;
      }
      top += (heights.get(m.id) ?? 80) + 2;
    });
    list.style.height = `${top}px`;
  };
  const measure = new ResizeObserver((entries) => {
    for (const e of entries) heights.set(ids.get(e.target)!, e.borderBoxSize[0]!.blockSize);
    place();
  });
  const release = (): HTMLElement[] => {
    store.push(...queue);
    queue = [];
    for (const old of store.splice(0, Math.max(0, store.length - 300))) heights.delete(old.id);
    const shown = store.slice(-27);
    const keep = new Set(shown.map((m) => m.id));
    for (const [id, row] of mounted) {
      if (keep.has(id)) continue;
      measure.unobserve(row);
      row.remove();
      mounted.delete(id);
    }
    const added: HTMLElement[] = [];
    for (const m of shown) {
      if (mounted.has(m.id)) continue;
      const box = document.createElement('div');
      box.innerHTML = m.html;
      const row = box.firstElementChild as HTMLElement;
      mounted.set(m.id, row);
      ids.set(row, m.id);
      list.append(row);
      measure.observe(row);
      added.push(row);
    }
    place();
    scroller.scrollTop = scroller.scrollHeight;
    return added;
  };
  let released = 0;
  return (html) => {
    if (html) queue.push({ id: last++, html });
    if (queue.length === 0 || performance.now() - released < 550) return [];
    released = performance.now();
    return release();
  };
}
