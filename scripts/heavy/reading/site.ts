/** Kick's chat as read on live pages on 2026-12-28 (live, popout, VOD replay). Not shared. */
export const NAME: string = 'kick';
export const ORIGIN = 'https://kick.com';
export const channelPath = (slug: string): string => `/${slug}`;
export const vodPath = (slug: string): string => `/${slug}/videos/00000000-0000-4000-8000-000000000000`;
export const popoutPath = (slug: string): string => `/popout/${slug}/chat`;
export const clipsPath = (slug: string): string => `/${slug}/clips`;

const panel = '<div id="channel-chatroom"><div id="chatroom-messages"><div class="no-scrollbar"></div></div></div>';
export const PAGE = panel;
export const VOD_PAGE = panel;
export const LIST = '#channel-chatroom .no-scrollbar';

export function newRow(): HTMLElement {
  const row = document.createElement('div');
  row.setAttribute('data-index', '0');
  return row;
}

const el = (tag: string, cls: string, text?: string): HTMLElement => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export function fillRow(row: HTMLElement, user: string, text: string): void {
  const group = el('div', 'group/message relative px-2');
  const bubble = el('div', 'w-full min-w-0 shrink-0 rounded-lg');
  const head = el('div', 'inline-flex max-w-full flex-nowrap items-baseline');
  head.append(el('span', 'text-neutral pr-1 font-semibold', '10:16 AM'));
  const who = el('div', 'inline-flex min-w-0');
  who.append(el('div', 'flex items-center gap-1 self-center pr-1'));
  const name = el('button', 'inline font-bold truncate', user);
  name.title = user;
  who.append(name);
  head.append(who, el('span', 'inline-flex font-bold', ': '));
  bubble.append(head, el('span', 'leading-[1.55] font-normal', text));
  group.append(bubble);
  row.replaceChildren(group);
}

export const textNode = (row: Element): HTMLElement => row.querySelector<HTMLElement>('span.font-normal')!;
export const target = (row: Element): HTMLElement => row.querySelector<HTMLElement>('div.w-full.min-w-0.shrink-0')!;

export function emote(name: string): HTMLElement {
  const wrap = el('span', 'relative mx-px inline-block');
  wrap.dataset.emoteName = name;
  wrap.innerHTML = '<div data-state="closed"><img alt=""></div>';
  wrap.querySelector('img')!.alt = name;
  return wrap;
}

export function badge(row: Element, name: string): void {
  const box = el('div', 'inline-flex shrink-0 items-center');
  box.innerHTML = '<div data-state="closed"><img alt=""></div>';
  box.querySelector('img')!.alt = name;
  row.querySelector('button.font-bold')!.parentElement!.firstElementChild!.append(box);
}

export function link(href: string): HTMLElement {
  const a = el('a', 'underline', href) as HTMLAnchorElement;
  a.href = href;
  return a;
}

/** The quoted line Kick puts above a reply: the name and the words of another viewer. */
export function reply(row: Element, user: string, quoted: string): void {
  const bubble = target(row);
  const outer = el('div', 'w-full min-w-0 shrink-0 rounded-lg');
  outer.dataset.state = 'closed';
  const head = el('button', 'w-full min-w-0 shrink-0 truncate text-left');
  const span = el('span', 'ml-1', 'Replying to ');
  span.append(el('span', '', user), ': ', el('span', 'inline', quoted));
  head.append(span);
  bubble.replaceWith(outer);
  bubble.className = 'w-full min-w-0 shrink-0 wrap-break-word';
  outer.append(head, bubble);
}

/** A moderator's deletion, as Kick redraws the line. */
export function deleteRow(row: HTMLElement): void {
  textNode(row)?.remove();
  const note = el('span', 'text-neutral');
  note.append(el('span', 'font-semibold', 'Deleted by a moderator'));
  target(row).append(note);
}

/** A row of the list that is nobody's message. */
export function separatorRow(): HTMLElement {
  const row = newRow();
  row.innerHTML = '<div class="flex w-full min-w-0 shrink-0"><div class="h-px grow"></div><div class="text-sm font-semibold">New messages</div></div>';
  return row;
}

/** A line of the replay chat of a video: Kick draws it like a live one, with the time in the video. */
export function vodRow(user: string, text: string): HTMLElement {
  const row = newRow();
  fillRow(row, user, text);
  row.querySelector('span.text-neutral')!.textContent = '00:24';
  return row;
}

/** 7TV draws its own token for the words, the site's span staying beside it. */
export function sevenTv(row: Element): void {
  const native = textNode(row);
  native.after(el('span', 'seventv-text-token', native.textContent ?? ''));
}

/** More of the message after its first words: Kick puts everything inside the words' span. */
export function append(row: Element, ...parts: (string | HTMLElement)[]): void {
  textNode(row).append(...parts);
}
