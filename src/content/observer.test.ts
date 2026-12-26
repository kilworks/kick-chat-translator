import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatObserver } from './observer';
import { KeptLines } from './kept';

interface Recorded {
  disconnected: boolean;
  target: unknown;
  cb?: MutationCallback;
}

const created: Recorded[] = [];

class RecordingObserver {
  private rec: Recorded = { disconnected: false, target: undefined };
  // The callback used to be dropped on the floor, which meant no test could
  // deliver a mutation and the whole mutation-handling branch was unreachable
  // from here. A recycled row bug lived in it.
  constructor(cb: MutationCallback) {
    this.rec.cb = cb;
    created.push(this.rec);
  }
  observe(target: unknown): void {
    this.rec.target = target;
  }
  disconnect(): void {
    this.rec.disconnected = true;
  }
  takeRecords(): unknown[] {
    return [];
  }
}

beforeEach(() => {
  created.length = 0;
  vi.stubGlobal('MutationObserver', RecordingObserver);
  // Mirrors live Kick: several elements match the container selector and only one
  // is the message list. The decoy comes first, as it does in the real page.
  document.body.innerHTML =
    '<div id="channel-chatroom">' +
    '<div class="no-scrollbar" data-which="decoy"></div>' +
    '<div class="no-scrollbar" data-which="messages">' +
    '<div data-index="0"><button class="font-bold" style="color: rgb(1,2,3)">bob</button>' +
    '<span class="font-normal">hola amigos</span></div>' +
    '</div></div>';
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('a full chat list', () => {
  const list = () => document.querySelector('[data-which="messages"]')!;
  const change = (target: Element, addedNodes: Node[]) =>
    created.find((r) => r.target === list())!.cb!([{ type: 'childList', target, addedNodes } as unknown as MutationRecord], {} as MutationObserver);

  // Kick renumbers every row at every message once its list is full, and our own translation is a
  // mutation in the row: each translated line came back as a new message. Live on 2026-12-03, 132
  // lines in 2.5 minutes were translated and also said "Not translated: the same user just sent this".
  it('delivers a line once, whatever number Kick gives it next', () => {
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    const row = list().querySelector('div[data-index]')!;
    row.setAttribute('data-index', '298');
    const translation = row.appendChild(document.createElement('div'));
    translation.className = 'kt-translation';
    change(row, [translation]);
    expect(seen).toEqual(['hola amigos']);
    obs.stop();
  });

  it('delivers a line drawn again in a new row, so it gets its translation back', () => {
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    const row = list().querySelector('div[data-index]')!;
    const again = row.cloneNode(true) as Element;
    again.removeAttribute('data-kt-id');
    row.replaceWith(again);
    change(list(), [again]);
    expect(seen).toEqual(['hola amigos', 'hola amigos']);
    obs.stop();
  });
});

describe('a recycled row', () => {
  // Kick reuses chat rows: the virtual scroller replaces a row's CONTENTS and
  // leaves the row element in place. The row is then the mutation TARGET and
  // never an added node, so collecting candidates from added nodes and their
  // descendants walks straight past it.
  //
  // Measured with the extension loaded before this was written: eight recycled
  // rows kept no translation, carried no reason, and produced no provider call.
  it('is delivered when its contents are replaced', () => {
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    seen.length = 0;

    const liste = document.querySelector('[data-which="messages"]')!;
    const row = liste.querySelector('div[data-index="0"]')!;
    row.innerHTML =
      '<button class="font-bold" style="color: rgb(1,2,3)">ana</button>' +
      '<span class="font-normal">otro mensaje distinto</span>';

    const rec = created.find((r) => r.target === liste);
    expect(rec?.cb).toBeTypeOf('function');
    rec!.cb!(
      [{ type: 'childList', target: row, addedNodes: [...row.childNodes] } as unknown as MutationRecord],
      {} as MutationObserver,
    );

    expect(seen).toContain('otro mensaje distinto');
    obs.stop();
  });
});

describe('a deleted message', () => {
  // The markup Kick's chat code draws in place of the text (read 2026-12-24): the span loses
  // `font-normal`, a viewer sees only the notice, a moderator the words struck through.
  const NOTICES = {
    viewer: '<span class="font-semibold">Deleted by a moderator</span>',
    moderator: '<span class="line-through">hola amigos</span><span class="font-semibold"> (Deleted)</span>',
    banned: '<span class="line-through">hola amigos</span><span class="font-semibold"> (Banned)</span>',
  };
  const list = () => document.querySelector('[data-which="messages"]')!;
  const change = (target: Element) =>
    created.find((r) => r.target === list())!.cb!(
      [{ type: 'childList', target, addedNodes: [...target.childNodes] } as unknown as MutationRecord],
      {} as MutationObserver,
    );

  for (const [who, notice] of Object.entries(NOTICES)) {
    it(`takes its translation with it (${who})`, () => {
      const seen: string[] = [];
      const obs = new ChatObserver((m) => {
        seen.push(m.text);
        const tr = document.createElement('div');
        tr.className = 'kt-translation';
        tr.textContent = 'hello friends';
        m.injectionTarget.appendChild(tr);
        m.injectionTarget.setAttribute('data-kt-tr', 'block');
      });
      const row = list().querySelector('div[data-index]')!;
      row.innerHTML = `<div class="w-full min-w-0 shrink-0">${row.innerHTML}</div>`;
      obs.start();
      expect(row.querySelector('.kt-translation')).not.toBeNull();

      const text = row.querySelector('span.font-normal')!;
      text.className = 'text-neutral leading-[1.55]';
      text.innerHTML = notice;
      change(text);

      expect(row.querySelector('.kt-translation')).toBeNull();
      expect(row.querySelector('[data-kt-tr]')).toBeNull();
      expect(seen).toEqual(['hola amigos']);

      // The same words drawn again are translated again.
      text.className = 'leading-[1.55] font-normal';
      text.textContent = 'hola amigos';
      change(text);
      expect(seen).toEqual(['hola amigos', 'hola amigos']);
      obs.stop();
    });
  }
});

describe('keeping a deleted message', () => {
  // Off by default. On, a line Kick redraws in place keeps its words and translation in the line, and a
  // line taken off from between two others (a ban) is kept with its author under the line before it.
  const list = () => document.querySelector('[data-which="messages"]')!;
  const send = (rec: Partial<MutationRecord>) =>
    created.find((r) => r.target === list())!.cb!(
      [{ type: 'childList', addedNodes: [], removedNodes: [], ...rec } as unknown as MutationRecord],
      {} as MutationObserver,
    );
  const row = (user: string, text: string) =>
    `<div data-index="0"><div class="w-full min-w-0 shrink-0"><button class="font-bold" style="color: rgb(1,2,3)">${user}</button>` +
    `<span class="font-normal">${text}</span></div></div>`;
  const translate = (m: { injectionTarget: Element; text: string }) => {
    const tr = document.createElement('div');
    tr.className = 'kt-translation';
    const words = tr.appendChild(document.createElement('span'));
    words.dir = 'auto';
    words.textContent = `EN ${m.text}`;
    m.injectionTarget.appendChild(tr);
  };
  const start = (on: boolean, more = '') => {
    list().innerHTML = row('ana', 'uno') + row('bob', 'hola amigos') + more + row('eve', 'tres');
    const kept = new KeptLines();
    kept.setEnabled(on);
    const obs = new ChatObserver(translate, () => false, kept);
    obs.start();
    return { obs, kept, rows: [...list().querySelectorAll('div[data-index]')] };
  };
  const deleteInPlace = (r: Element) => {
    const text = r.querySelector('span.font-normal')!;
    text.className = 'text-neutral';
    text.innerHTML = '<span class="font-semibold">Deleted by a moderator</span>';
    send({ target: text, addedNodes: [...text.childNodes] as unknown as NodeList });
  };
  const blocks = () => [...list().querySelectorAll<HTMLElement>('.kt-kept')];

  it('keeps a line deleted in place, in the line, with its translation', () => {
    const { obs, rows } = start(true);
    deleteInPlace(rows[1]!);
    expect(rows[1]!.querySelector('.kt-translation')).toBeNull();
    const [block] = blocks();
    expect(block?.closest('div[data-index]')).toBe(rows[1]);
    expect(block?.querySelector('.kt-kept-mark')?.textContent).toBe('Deleted');
    expect(block?.querySelector('.kt-kept-text')?.textContent).toBe('hola amigos');
    expect(block?.querySelector('.kt-kept-tr')?.textContent).toBe('EN hola amigos');
    obs.stop();
  });

  it('keeps a line taken off from between two others under the one before, with its author', () => {
    const { obs, rows } = start(true);
    const [first, gone, last] = rows as [Element, Element, Element];
    gone.remove();
    send({ target: list(), removedNodes: [gone] as unknown as NodeList, previousSibling: first, nextSibling: last });
    const [block] = blocks();
    expect(block?.closest('div[data-index]')).toBe(first);
    expect(block?.querySelector('.kt-kept-user')?.textContent).toBe('bob');
    expect(block?.querySelector('.kt-kept-text')?.textContent).toBe('hola amigos');
    expect(block?.querySelector('.kt-kept-tr')?.textContent).toBe('EN hola amigos');
    obs.stop();
  });

  it('never calls deleted a line whose row now carries a message made of emotes only', () => {
    const { obs, rows } = start(true);
    const content = rows[1]!.firstElementChild!;
    content.innerHTML = '<button class="font-bold" style="color: rgb(1,2,3)">zoe</button><span class="font-normal"><img alt="KEKW"></span>';
    send({ target: content, addedNodes: [...content.childNodes] as unknown as NodeList });
    expect(blocks()).toHaveLength(0);
    // Nor when that emote is deleted in its turn: the words were not its author's.
    content.querySelector('span')!.outerHTML = '<span class="text-neutral"><span class="font-semibold">Deleted by a moderator</span></span>';
    send({ target: content, addedNodes: [...content.childNodes] as unknown as NodeList });
    expect(blocks()).toHaveLength(0);
    obs.stop();
  });

  it('keeps every line of a ban that takes two in a row', () => {
    const { obs, rows } = start(true, row('bob', 'otra'));
    const [first, , second, last] = rows as [Element, Element, Element, Element];
    const cb = created.find((r) => r.target === list())!.cb!;
    const recs = [rows[1]!, second].map((r) => {
      const rec = { type: 'childList', target: list(), addedNodes: [], removedNodes: [r], previousSibling: r.previousSibling, nextSibling: r.nextSibling };
      r.remove();
      return rec as unknown as MutationRecord;
    });
    cb(recs, {} as MutationObserver);
    expect(last.isConnected).toBe(true);
    expect([...first.querySelectorAll('.kt-kept-text')].map((e) => e.textContent)).toEqual(['hola amigos', 'otra']);
    obs.stop();
  });

  it('keeps nothing when the oldest line leaves the top, or the chat is cleared', () => {
    const { obs, rows } = start(true);
    const [first, second, last] = rows as [Element, Element, Element];
    first.remove();
    send({ target: list(), removedNodes: [first] as unknown as NodeList, previousSibling: null, nextSibling: second });
    expect(blocks()).toHaveLength(0);
    second.remove();
    last.remove();
    send({ target: list(), removedNodes: [second] as unknown as NodeList, previousSibling: null, nextSibling: last });
    send({ target: list(), removedNodes: [last] as unknown as NodeList, previousSibling: second, nextSibling: null });
    expect(blocks()).toHaveLength(0);
    obs.stop();
  });

  it('off, changes nothing: the deleted line loses its translation and nothing is kept', () => {
    const { obs, rows } = start(false);
    deleteInPlace(rows[1]!);
    const [first, , last] = rows as [Element, Element, Element];
    last.remove();
    send({ target: list(), removedNodes: [last] as unknown as NodeList, previousSibling: first, nextSibling: null });
    first.remove();
    expect(rows[1]!.querySelector('.kt-translation')).toBeNull();
    expect(blocks()).toHaveLength(0);
    obs.stop();
  });

  it('turned off, takes the kept lines away', () => {
    const { obs, kept, rows } = start(true);
    deleteInPlace(rows[1]!);
    expect(blocks()).toHaveLength(1);
    kept.setEnabled(false);
    expect(blocks()).toHaveLength(0);
    obs.stop();
  });
});

describe('ChatObserver lifecycle', () => {
  it('observes once attached', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    expect(created.length).toBeGreaterThan(0);
    obs.stop();
  });

  // The failure this guards against is silent and total: binding to a container
  // that matches the selector but holds no messages means nothing is ever
  // translated, with no error anywhere.
  it('delivers the messages already on screen when it attaches', () => {
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    obs.stop();
    expect(seen).toEqual(['hola amigos']);
  });

  // Anything left observing document.body with subtree:true keeps running for the
  // life of the page and fires on every mutation anywhere in it.
  it('disconnects everything it started when stopped', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    obs.stop();

    expect(created.length).toBeGreaterThan(0);
    expect(created.filter((o) => !o.disconnected)).toEqual([]);
  });

  // reset() + start() runs on every channel switch, so anything not cleaned up
  // here accumulates one more observer per navigation.
  it('does not accumulate observers across channel switches', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    for (let i = 0; i < 5; i++) {
      obs.reset();
      obs.start();
    }
    const live = created.filter((o) => !o.disconnected);
    obs.stop();

    // At most the two an attached observer legitimately holds.
    expect(live.length).toBeLessThanOrEqual(2);
  });
});

describe('waiting for the list', () => {
  const LISTE =
    '<div id="channel-chatroom"><div class="no-scrollbar" data-which="messages">' +
    '<div data-index="0"><button class="font-bold" style="color: rgb(1,2,3)">bob</button>' +
    '<span class="font-normal">hola amigos</span></div></div></div>';
  const vivants = () => created.filter((o) => o.target && !o.disconnected);

  beforeEach(() => {
    vi.useFakeTimers();
    // A channel switch: the panel is there, the list with its rows is not yet.
    document.body.innerHTML = '<div id="channel-chatroom"></div>';
  });
  afterEach(() => vi.useRealTimers());

  // The route poll and the container guard both call reset(). Each reset used
  // to start its own poll without stopping the pending one, and every chain
  // ended in attach(): the later attach overwrote the fields of the earlier one
  // and left its two observers connected for the life of the page.
  it('attaches once however many resets arrive meanwhile', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    obs.reset();
    obs.reset();
    document.body.innerHTML = LISTE;
    vi.advanceTimersByTime(2000);
    expect(vivants()).toHaveLength(2);
    obs.stop();
  });

  it('attaches nothing once stopped, even with an older poll pending', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    obs.reset();
    obs.stop();
    document.body.innerHTML = LISTE;
    vi.advanceTimersByTime(2000);
    expect(vivants()).toHaveLength(0);
  });
});

// With no chat on the page (offline channel, followers only) the poll rescanned the
// whole document twice a second for as long as the tab lived.
describe('waiting for a chat that is not there', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    document.body.innerHTML = '<div id="channel-chatroom"></div>';
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('backs off, and still attaches the moment a chat appears', async () => {
    const scans = vi.spyOn(document, 'querySelectorAll');
    const obs = new ChatObserver(() => undefined);
    obs.start();
    await vi.advanceTimersByTimeAsync(10_000);
    const firstTen = scans.mock.calls.length;
    scans.mockClear();
    await vi.advanceTimersByTimeAsync(10_000);
    // Same wall time, fewer scans: it is on the 1 s step by now.
    expect(scans.mock.calls.length).toBeLessThan(firstTen);
    await vi.advanceTimersByTimeAsync(120_000);
    scans.mockClear();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(scans.mock.calls.length).toBeLessThan(firstTen / 3);
    obs.stop();
  });

  it('does not scan the page while the tab is hidden', async () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const scans = vi.spyOn(document, 'querySelectorAll');
    const obs = new ChatObserver(() => undefined);
    obs.start();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(scans).not.toHaveBeenCalled();
    obs.stop();
  });
});

// A channel opened in a background tab by a reader who turned "pause when hidden"
// off must translate at once, not when the tab is shown.
describe('a hidden tab when pausing is off', () => {
  afterEach(() => vi.restoreAllMocks());
  it('attaches while hidden if told to, and not otherwise', () => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    const attachedIn = (allow: boolean): number => {
      created.length = 0;
      const obs = new ChatObserver(() => undefined, () => allow);
      obs.start();
      const n = created.length;
      obs.stop();
      return n;
    };
    expect(attachedIn(true)).toBeGreaterThan(0);
    expect(attachedIn(false)).toBe(0);
  });
});

// The hide rule keys off a stamp. If the site drops our translation node but keeps
// the host element, the stamp stayed and the original stayed at font-size 0.
describe('a translation removed by the site', () => {
  it('takes the stamp off the line, and leaves it while a translation is still there', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    const cb = created.find((c) => c.cb)?.cb;
    const host = document.querySelector('[data-index]')!;
    host.setAttribute('data-kt-tr', 'block');
    host.insertAdjacentHTML('beforeend', '<div class="kt-translation">x</div>');
    const gone = document.createElement('div');
    cb?.([{ target: host, removedNodes: [gone], addedNodes: [] } as unknown as MutationRecord], {} as MutationObserver);
    expect(host.getAttribute('data-kt-tr')).toBe('block');
    host.querySelector('.kt-translation')!.remove();
    cb?.([{ target: host, removedNodes: [gone], addedNodes: [] } as unknown as MutationRecord], {} as MutationObserver);
    expect(host.hasAttribute('data-kt-tr')).toBe(false);
    obs.stop();
  });
});

// Kick's 2026-12 list follows a new message, not a row that grows: a translation
// landing on the last lines pushed the newest one under the fold.
describe('a list at its bottom', () => {
  let resize: (height: number) => void = () => undefined;
  let live = 0;
  class FakeResize {
    constructor(cb: ResizeObserverCallback) {
      live++;
      resize = (height) => cb([{ contentRect: { height } } as ResizeObserverEntry], this as unknown as ResizeObserver);
    }
    observe(): void {}
    disconnect(): void {
      live--;
      resize = () => undefined;
    }
  }

  /** The list as Kick lays it out: a 600 px scroller around a sizer as tall as every row. */
  function attach(total: number, scrollTop: number): { list: HTMLElement; grow: (to: number) => void; observer: ChatObserver } {
    live = 0;
    vi.stubGlobal('ResizeObserver', FakeResize);
    document.body.innerHTML =
      '<div id="channel-chatroom"><div id="chatroom-messages"><div class="no-scrollbar"><div data-index="1"></div></div></div></div>';
    const list = document.getElementById('chatroom-messages')!;
    let height = total;
    Object.defineProperty(list, 'scrollHeight', { get: () => height });
    Object.defineProperty(list, 'clientHeight', { get: () => 600 });
    list.scrollTop = scrollTop;
    const observer = new ChatObserver(() => undefined);
    observer.start();
    resize(total);
    return { list, observer, grow: (to) => resize((height = to)) };
  }

  it('stays there when a translation makes a row taller', () => {
    const { list, grow } = attach(5000, 4400);
    grow(5023);
    expect(list.scrollTop).toBe(5023);
  });

  it('leaves a reader who went back up where they are', () => {
    const { list, grow } = attach(5000, 4300);
    grow(5023);
    grow(5123);
    expect(list.scrollTop).toBe(4300);
  });

  it('lets a wheel turned up leave the bottom, even when a row grows before the first pixel', () => {
    vi.useFakeTimers();
    const { list, grow } = attach(5000, 4400);
    list.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    grow(5023);
    expect(list.scrollTop).toBe(4400);
    vi.advanceTimersByTime(2000);
    list.scrollTop = 4423;
    grow(5046);
    expect(list.scrollTop).toBe(5046);
    vi.useRealTimers();
  });

  it('stays there when a translation lands while the tab is hidden', () => {
    const { list, grow, observer } = attach(5000, 4400);
    observer.pause();
    grow(5023);
    observer.start();
    resize(5023);
    expect(live).toBe(1);
    expect(list.scrollTop).toBe(5023);
  });

  it('leaves the scroll alone when the list shrinks, and lets go of it on stop', () => {
    const { list, grow, observer } = attach(5000, 4390);
    grow(4995);
    expect(list.scrollTop).toBe(4390);
    expect(live).toBe(1);
    observer.stop();
    expect(live).toBe(0);
  });
});

describe('a row with nothing to translate', () => {
  it('is told, with whether the line was deleted', () => {
    const list = document.querySelector('[data-which="messages"]')!;
    list.innerHTML =
      '<div data-index="0"><button class="font-bold">bob</button><img alt="wave"></div>' +
      '<div data-index="1"><button class="font-bold">bob</button><span class="font-normal">hola</span></div>';
    const told: [Element, boolean][] = [];
    const obs = new ChatObserver(() => {}, () => false, undefined, (row, deleted) => void told.push([row, deleted]));
    obs.start();
    expect(told).toEqual([[list.children[0], false]]);
    obs.stop();
  });

  it('is not told as a recycled row when the same message is read again', () => {
    document.querySelector('[data-which="messages"]')!.innerHTML =
      '<div data-index="1"><button class="font-bold">bob</button><span class="font-normal">hola</span></div>';
    const got: boolean[] = [];
    const obs = new ChatObserver((m) => void got.push(m.reused), () => false, undefined, () => true);
    obs.start();
    obs.reset();
    expect(got).toEqual([false, false]);
    obs.stop();
  });
});
