import { afterEach, describe, expect, it } from 'vitest';
import { KeptWords } from './keptWords';
import { extractMessageText, extractUsername } from './selectors';

function liveRow(body: string, name: string): Element {
  const host = document.createElement('div');
  host.innerHTML = `
    <div data-index="1" class="absolute inset-x-0 top-0">
      <div class="group relative px-2 lg:px-3">
        <div class="w-full min-w-0 shrink-0 rounded-lg px-2 break-words">
          <div class="inline-flex min-w-0 flex-nowrap items-baseline rounded cursor-pointer">
            <button class="inline font-bold" data-prevent-expand="true" style="color: rgb(255, 255, 255);">${name}</button>
          </div>
          <span class="inline-flex font-bold" aria-hidden="true">:&nbsp;</span>
          <span class="leading-[1.55] font-normal">${body}</span>
        </div>
      </div>
    </div>`;
  document.body.appendChild(host);
  return host.querySelector('div[data-index]')!;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a name read from a real chat row', () => {
  it('is kept when typed with its capitals, though the row gives it in small letters', () => {
    const k = new KeptWords();
    for (const [name, body] of [['BobTheBuilder', 'hello chat'], ['3rd', 'hi'], ['100k', 'yo']] as const) {
      const row = liveRow(body, name);
      k.noteAuthor('chat', extractUsername(row)!);
    }
    const line = extractMessageText(liveRow('gg BobTheBuilder, the 3rd time, 100k views', 'ana'));
    expect(k.keep('chat', line, []).links).toEqual(['BobTheBuilder']);
  });
});
