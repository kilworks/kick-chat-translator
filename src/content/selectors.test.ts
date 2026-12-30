import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  findChatPanel,
  extractEmoteNames,
  extractMessageText,
  extractDisplayName,
  extractUsername,
  findAllRows,
  findChatContainer,
  isShown,
  matchesMessageRow,
  pickFirst,
  pickInjectionTarget,
  SELECTORS,
  findComposer,
} from './selectors';

/**
 * Markup copied from live kick.com chat (2026-08). The badges are <img>/<svg>
 * inside <div>s, the name is a <button> carrying its own text, the separator and
 * the timestamp are bold/semibold spans, and only the message body is font-normal.
 */
function liveRow(body: string, name = '8Iackmamba'): Element {
  const host = document.createElement('div');
  host.innerHTML = `
    <div data-index="63" class="absolute inset-x-0 top-0">
      <div class="group relative px-2 lg:px-3">
        <div class="w-full min-w-0 shrink-0 rounded-lg px-2 break-words">
          <span class="text-neutral pr-1 font-semibold">04:16 AM</span>
          <div class="inline-flex min-w-0 flex-nowrap items-baseline rounded cursor-pointer">
            <div class="flex items-center gap-1 self-center pr-1">
              <div class="inline-flex shrink-0 items-center">
                <div data-state="closed"><img alt="Level 39" src="badge.png"></div>
              </div>
            </div>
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

describe('extractUsername on the live Kick layout', () => {
  // Regression: every earlier strategy looked for a title attribute or a span
  // inside the button. Kick now puts the name straight on the button, so all of
  // them returned undefined and the user blacklist silently stopped matching.
  it('reads the name from the button itself', () => {
    expect(extractUsername(liveRow('hola amigos'))).toBe('8iackmamba');
  });

  it('still reads a title attribute when one is present', () => {
    const host = document.createElement('div');
    host.innerHTML = `<div data-index="1"><button title="OldStyle">x</button></div>`;
    document.body.appendChild(host);
    expect(extractUsername(host.querySelector('div[data-index]')!)).toBe('oldstyle');
  });

  it('still reads a styled bold span when one is present', () => {
    const host = document.createElement('div');
    host.innerHTML = `<div data-index="1"><span class="inline-flex font-bold" style="color: rgb(1,2,3)">Legacy</span></div>`;
    document.body.appendChild(host);
    expect(extractUsername(host.querySelector('div[data-index]')!)).toBe('legacy');
  });

  it('returns undefined when there is no name at all', () => {
    const host = document.createElement('div');
    host.innerHTML = `<div data-index="1"><span class="font-normal">just text</span></div>`;
    document.body.appendChild(host);
    expect(extractUsername(host.querySelector('div[data-index]')!)).toBeUndefined();
  });
});

describe('extractMessageText on the live Kick layout', () => {
  it('takes the body without the timestamp, the name or the separator', () => {
    expect(extractMessageText(liveRow('hola amigos'))).toBe('hola amigos');
  });

  it('treats an emote-only message as empty rather than as its alt text', () => {
    const row = liveRow(
      '<span class="relative" data-emote-name="Flowie"><img alt="Flowie" src="e.png"></span>',
    );
    expect(extractMessageText(row)).toBe('');
  });

  // Seen on live chat, 2026-12-24: emotes typed against the words around them.
  it('keeps the words on both sides of an emote apart', () => {
    const emote = '<span class="relative" data-emote-name="KEKW"><img alt="KEKW" src="e.png"></span>';
    expect(extractMessageText(liveRow(`hola amigo${emote}pregunta otra vez`))).toBe('hola amigo pregunta otra vez');
    expect(extractMessageText(liveRow(`hola ${emote}${emote} amigo`))).toBe('hola amigo');
  });

  it('reads one run of text the page split in two as one', () => {
    const row = liveRow('');
    row.querySelector('span.font-normal')!.append('ho', document.createComment(''), 'la');
    expect(extractMessageText(row)).toBe('hola');
  });

  it('prefers 7TV tokens when that extension is present', () => {
    const host = document.createElement('div');
    host.innerHTML = `<div data-index="1">
      <span class="font-normal">duplicated native text</span>
      <span class="seventv-text-token">hello</span>
      <span class="seventv-text-token">there</span>
    </div>`;
    document.body.appendChild(host);
    expect(extractMessageText(host.querySelector('div[data-index]')!)).toBe('hello there');
  });

  // Kick draws an address as <a class="underline"> inside the words (live, 2026-12-28). Read as a picture,
  // it left the line: "donate at https://..." reached the reader as "donate at".
  it('reads an address Kick drew as a link, where it was typed', () => {
    const link = '<a class="underline" href="https://example.com/a">https://example.com/a</a>';
    expect(extractMessageText(liveRow(`donate at ${link} thank you`))).toBe('donate at https://example.com/a thank you');
    expect(extractMessageText(liveRow(`${link}`))).toBe('https://example.com/a');
  });

  it('reads the words around a single emote drawn in the same span', () => {
    expect(extractMessageText(liveRow('luno<img alt="KEKW">pregunta'))).toBe('luno pregunta');
    expect(extractMessageText(liveRow('<img alt="KEKW">'))).toBe('');
    expect(extractMessageText(liveRow('<b>luno<img alt="KEKW">pregunta</b>'))).toBe('luno pregunta');
    expect(extractMessageText(liveRow('<b>visit<a class="underline">example.dev</a>today</b>'))).toBe('visit today');
  });

  it('leaves out an anchor the parser does not know for a link, which would reach an engine as words', () => {
    expect(extractMessageText(liveRow('<a class="underline">example.dev</a>'))).toBe('');
    expect(extractMessageText(liveRow('visit <a class="underline">example.dev</a> today'))).toBe('visit today');
    // A Korean particle the site took into the address: the parser cuts it later, the line keeps both.
    expect(extractMessageText(liveRow('<a class="underline">https://example.com/a?b=1에서</a> 봤어'))).toBe('https://example.com/a?b=1에서 봤어');
  });
});

describe('row and container selectors', () => {
  // Copied from live chat, 2026-12-24, names and words replaced.
  it('reads the message sent with a gift, not the notice around it', () => {
    document.body.innerHTML = `
      <div data-index="7"><div class="relative mx-2 my-0.5 flex flex-col overflow-visible rounded border px-4 py-2">
        <div class="flex flex-1 gap-4"><div class="flex min-w-0 flex-1 flex-col justify-center gap-2 overflow-hidden">
          <div class="shrink-0 break-normal"><span class="relative z-1 inline-block align-baseline whitespace-nowrap">
            <div class="inline-flex"><button class="inline font-bold" data-prevent-expand="true" style="color: rgb(188, 102, 255);">Viewer_One</button></div></span>
            sent <div class="inline-flex items-center gap-1 align-middle font-semibold"><span><span dir="auto" title="500">500</span></span></div></div>
          <span class="block py-[0.2em]"><span class="max-w-full overflow-visible text-left leading-[1.55] whitespace-pre-line">hola amigos</span></span>
        </div><img alt="sticker" src="gift.webp"></div>
      </div></div>`;
    const row = document.querySelector('div[data-index]')!;
    expect(extractMessageText(row)).toBe('hola amigos');
    expect(extractUsername(row)).toBe('viewer_one');
    expect(pickInjectionTarget(row).className).toContain('rounded border');
  });

  it('finds the row and its injection target', () => {
    const row = liveRow('hola');
    expect(matchesMessageRow(row)).toBe(true);
    expect(findAllRows(document.body)).toHaveLength(1);
    expect(pickInjectionTarget(row).className).toContain('w-full');
  });

  it('picks the first container selector that matches', () => {
    const host = document.createElement('div');
    host.innerHTML = `<div id="channel-chatroom"><div class="no-scrollbar"></div></div>`;
    document.body.appendChild(host);
    expect(pickFirst(document, SELECTORS.containers)?.className).toBe('no-scrollbar');
  });
});

describe('findChatContainer', () => {
  // Reproduces the live Kick structure: several elements match the container
  // selector and only one of them is the message list.
  function threeCandidates(): void {
    const host = document.createElement('div');
    host.innerHTML = `
      <div id="channel-chatroom">
        <div class="no-scrollbar" data-which="empty-top"></div>
        <div class="no-scrollbar" data-which="messages">
          <div data-index="0"><span class="font-normal">hola</span></div>
          <div data-index="1"><span class="font-normal">que tal</span></div>
        </div>
        <div class="no-scrollbar" data-which="empty-bottom"></div>
      </div>`;
    document.body.appendChild(host);
  }

  it('picks the candidate that actually holds message rows', () => {
    threeCandidates();
    const found = findChatContainer(document);
    expect(found?.getAttribute('data-which')).toBe('messages');
    expect(found?.querySelectorAll('div[data-index]')).toHaveLength(2);
  });

  it('does not settle for the first match when it holds no rows', () => {
    threeCandidates();
    // This is exactly what the old first-match behaviour returned.
    expect(document.querySelector('#channel-chatroom .no-scrollbar')?.getAttribute('data-which')).toBe('empty-top');
    expect(findChatContainer(document)?.getAttribute('data-which')).not.toBe('empty-top');
  });

  // Chat not rendered yet: returning null keeps the caller polling instead of
  // binding to an element that will never receive a message.
  it('returns null while no candidate holds a row', () => {
    const host = document.createElement('div');
    host.innerHTML = `<div id="channel-chatroom"><div class="no-scrollbar"></div></div>`;
    document.body.appendChild(host);
    expect(findChatContainer(document)).toBeNull();
  });
});

// Measured on kick.com/ryu7z: the page held two elements with id
// channel-chatroom. React streaming had left the server-rendered copy inside a
// suspense placeholder (div#S:0, display none) holding no messages, and it came
// first in document order, so querySelector picked the dead one. The floating bar
// was mounted in there, invisible, while the panel on screen had none.
describe('findChatPanel', () => {
  it('skips the hidden copy and takes the panel holding the messages', () => {
    document.body.innerHTML = `
      <div id="S:0" style="display:none">
        <div id="channel-chatroom" data-which="dead"></div>
      </div>
      <div id="channel-chatroom" data-which="live">
        <div data-index="0">hello</div>
      </div>`;
    expect(findChatPanel(document)?.getAttribute('data-which')).toBe('live');
  });

  it('still finds the only panel when the chat has no messages yet', () => {
    document.body.innerHTML = `<div id="channel-chatroom" data-which="only"></div>`;
    expect(findChatPanel(document)?.getAttribute('data-which')).toBe('only');
  });

  it('returns null when there is no chat panel at all', () => {
    document.body.innerHTML = '<div></div>';
    expect(findChatPanel(document)).toBeNull();
  });
});

// The two container watchers ask this twice a second while the chat runs.
// Asked through boxes, each question forced a layout of a page the chat keeps
// dirty; computed style answers it without one.
describe('findComposer', () => {
  // After a channel switch the previous chat stays in the page, hidden and first.
  const page = (first: string, second: string) => {
    document.body.innerHTML = `
      <div id="channel-chatroom" style="${first}"><div contenteditable="true" data-which="old"></div></div>
      <div id="channel-chatroom" style="${second}"><div contenteditable="true" data-which="new"></div></div>`;
    return findComposer()?.dataset.which;
  };

  it('takes the box on screen, not the one of the chat left behind', () => {
    expect(page('display:none', '')).toBe('new');
  });

  it('still answers while no box is on screen, and never with a field outside the chat', () => {
    expect(page('display:none', 'display:none')).toBe('old');
    document.body.insertAdjacentHTML('beforeend', '<div contenteditable="true" role="textbox" data-which="other"></div>');
    expect(findComposer()?.dataset.which).toBe('old');
  });
});

describe('isShown', () => {
  it('asks computed style, not geometry, where the browser can', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const check = vi.fn(() => false);
    const rects = vi.spyOn(el, 'getClientRects');
    Object.assign(el, { checkVisibility: check });
    expect(isShown(el)).toBe(false);
    expect(check).toHaveBeenCalledTimes(1);
    expect(rects).not.toHaveBeenCalled();
    el.remove();
  });

  it('falls back on the box count elsewhere', () => {
    const el = document.createElement('div');
    // The DOM this suite runs on has checkVisibility; Firefox before 106 does not.
    Object.assign(el, { checkVisibility: undefined });
    const rects = vi.spyOn(el, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    expect(isShown(el)).toBe(true);
    expect(rects).toHaveBeenCalledTimes(1);
  });
});

// Chat add-ons put a character nobody sees at the end of a message, so that the same words can be sent twice.
describe('characters nobody sees', () => {
  const read = (text: string): string => {
    const row = document.createElement('div');
    row.className = 'chat-line__message';
    row.setAttribute('data-index', '0');
    row.innerHTML = '<div><span class="font-normal" data-a-target="chat-message-text"></span></div>';
    row.querySelector('span')!.textContent = text;
    return extractMessageText(row);
  };

  it('are not part of the message', () => {
    for (const mark of ['\u{E0000}', '\u034F', '\u200B', '\u2060', '\u00AD']) {
      expect(read(`KEKW ${mark}`)).toBe('KEKW');
      expect(read(`ca${mark}sino`)).toBe('casino');
      expect(read(mark)).toBe('');
    }
  });

  it('stay where they make an emoji or a Persian word', () => {
    for (const text of ['🏳️‍🌈', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'می‌خوام']) expect(read(text)).toBe(text);
  });
});

describe('extractEmoteNames', () => {
  const emote = (name: string) => `<span class="relative" data-emote-name="${name}"><img alt="${name}" src="e.png"></span>`;

  it('names the emotes of the message, not the badge beside the author', () => {
    expect(extractEmoteNames(liveRow(`hola ${emote('KEKW')} amigo ${emote('catJAM')}`))).toEqual(['KEKW', 'catJAM']);
    expect(extractEmoteNames(liveRow('hola'))).toEqual([]);
  });

  it('names those 7TV draws, and those of a message sent with a gift, not the gift', () => {
    const row = liveRow('<span class="seventv-text-token">hola</span><div class="seventv-emote-box"><img class="seventv-chat-emote" alt="KEKW"></div>');
    expect(extractEmoteNames(row)).toEqual(['KEKW']);
    document.body.innerHTML = `<div data-index="7"><span class="whitespace-pre-line">hola ${emote('KEKW')}</span><img alt="sticker" src="gift.webp"></div>`;
    expect(extractEmoteNames(document.querySelector('div[data-index]')!)).toEqual(['KEKW']);
  });
});

describe('extractDisplayName', () => {
  it('reads the author with their capitals', () => {
    const row = document.createElement('div');
    row.innerHTML = '<button class="inline font-bold" style="color:red">BlueMoon</button><span class="font-normal">hola</span>';
    expect(extractDisplayName(row)).toBe('BlueMoon');
    expect(extractUsername(row)).toBe('bluemoon');
  });
});
