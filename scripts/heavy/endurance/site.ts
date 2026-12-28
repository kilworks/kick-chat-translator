/** How a chat page of this site is built, for the endurance run. Not shared: Kick and Twitch draw chat differently. */
export const ORIGIN = 'https://kick.com';
export const channelPath = (slug: string): string => `/${slug}`;

export const PAGE =
  '<div id="channel-chatroom"><div id="chatroom-messages"><div class="no-scrollbar"></div></div></div>';
export const LIST = '#channel-chatroom .no-scrollbar';
export const PANEL = '#channel-chatroom';

export function newRow(): HTMLElement {
  const row = document.createElement('div');
  row.setAttribute('data-index', '0');
  return row;
}

export function fillRow(row: HTMLElement, user: string, text: string): void {
  row.innerHTML = '<div class="w-full"><button class="font-bold"></button><span class="font-normal"></span></div>';
  row.querySelector('button')!.textContent = user;
  row.querySelector('span')!.textContent = text;
}

export const textNode = (row: Element): Element | null => row.querySelector('span.font-normal');

/** A moderator's deletion, as Kick redraws the line. */
export function deleteRow(row: HTMLElement): void {
  row.querySelector('span.font-normal')?.remove();
  const note = document.createElement('span');
  note.className = 'text-neutral';
  note.innerHTML = '<span class="font-semibold">Deleted by a moderator</span>';
  row.firstElementChild!.appendChild(note);
}
