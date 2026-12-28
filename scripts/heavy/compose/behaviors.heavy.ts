/**
 * What the person writing in a chat is owed, one test per line of the list. Written from the code
 * and the README, not from the existing tests, and the same file on Kick and Twitch.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { emote, endRig, net, rig, seen, setBox, setMixed, TWITCH, usage, type Rig } from './rig';

const FR = 'bonjour tout le monde, comment allez vous';
const FR2 = 'je suis vraiment content de vous voir ce soir';
const ES = (s: string): string => `ES ${s}`;

afterEach(() => endRig());

const sent = (): string[] => net.asked.map((p) => p.text);
async function ready(r: Rig, text = FR): Promise<void> {
  await r.type(text);
  expect(r.state()).toBe('ready');
}
/** A first word in the box, held by an input method. */
function compose(r: Rig, data: string, end = false): void {
  const e = new CompositionEvent(end ? 'compositionend' : 'compositionupdate', { bubbles: true });
  Object.defineProperty(e, 'data', { value: data });
  r.box().dispatchEvent(e);
}
function suggestions(open: boolean): void {
  let el = document.querySelector<HTMLElement>('[data-k="sugg"]');
  if (!el) {
    el = document.createElement('div');
    if (TWITCH) el.className = 'autocomplete-match-list';
    else el.id = 'chat-mention-panel';
    el.dataset.k = 'sugg';
    document.body.append(el);
  }
  el.dataset.h = open ? '200' : '0';
}

describe('the preview', () => {
  it('01 a sentence typed shows its translation in the channel language, after a pause', async () => {
    const r = await rig();
    await ready(r);
    expect(r.shown()).toBe(ES(FR));
  });
  it('02 nothing is asked while the person is still typing', async () => {
    const r = await rig();
    for (let i = 4; i <= FR.length; i++) {
      setBox(r.box(), FR.slice(0, i));
      r.box().dispatchEvent(new Event('input'));
      await r.settle(100);
    }
    await r.settle();
    expect(sent()).toEqual([FR]);
  });
  it('03 an empty box, or one of spaces, shows and asks nothing', async () => {
    const r = await rig();
    await r.type('   ');
    await r.type('');
    expect([r.state(), sent()]).toEqual(['hidden', []]);
  });
  it('04 one Latin letter asks nothing', async () => {
    const r = await rig();
    await r.type('a');
    expect(sent()).toEqual([]);
  });
  it('05 a whole word of one Chinese or Korean character is translated', async () => {
    const r = await rig();
    await r.type('好');
    await r.type('네');
    expect(sent()).toEqual(['好', '네']);
  });
  it('06 what is already in the channel language is left alone', async () => {
    const r = await rig({}, 'fr');
    await r.type(FR);
    expect([r.state(), sent()]).toEqual(['hidden', []]);
  });
  it('07 a message of links only asks nothing', async () => {
    const r = await rig();
    await r.type('https://example.com/a?token=abc www.example.org');
    expect(sent()).toEqual([]);
  });
  it('08 a message of names only asks nothing', async () => {
    const r = await rig();
    await r.type('@some_user @Other123');
    expect(sent()).toEqual([]);
  });
  it('09 a message of emotes only asks nothing', async () => {
    const r = await rig();
    await r.type('KEKW PepeHands');
    setMixed(r.box(), emote('KEKW'), ' ', emote('Sadge', '1'));
    r.box().dispatchEvent(new Event('input'));
    await r.settle();
    expect(sent()).toEqual([]);
  });
  it('10 chat slang alone asks nothing', async () => {
    const r = await rig();
    await r.type('gg ez poggers');
    expect(sent()).toEqual([]);
  });
  it('11 laughter alone asks nothing', async () => {
    const r = await rig();
    for (const t of ['jajajaja', 'ㅋㅋㅋㅋ', 'hahaha', '哈哈哈']) await r.type(t);
    expect(sent()).toEqual([]);
  });
  it('12 more than 500 characters asks nothing and takes the old preview away', async () => {
    const r = await rig();
    await ready(r);
    await r.type('bonjour mes amis '.repeat(40));
    expect([r.state(), sent().length]).toEqual(['hidden', 1]);
  });
  it('13 a translation that changes nothing shows no preview', async () => {
    const r = await rig();
    net.answer = (p) => p.text.toUpperCase();
    await r.type(FR);
    expect(r.state()).toBe('hidden');
  });
  it('14 the panel names the language written in, and follows the channel', async () => {
    const r = await rig();
    const title = (): string => r.panel()!.querySelector<HTMLElement>('.kt-compose-target')!.title;
    expect(title()).toContain('Español');
    r.controller.setChannelLang('de');
    expect(title()).toContain('Deutsch');
  });
  it('15 a channel that names no language gets English', async () => {
    const r = await rig({}, null);
    await ready(r);
    expect(net.asked[0]!.targetLang).toBe('en');
  });
  it('16 a language picked by the person wins over the channel', async () => {
    const r = await rig({ composeTargetLang: 'it' });
    r.controller.setChannelLang('de');
    await ready(r);
    expect(net.asked.at(-1)!.targetLang).toBe('it');
  });
  it('17 picking another language retranslates the draft and drops the answer on its way', async () => {
    const r = await rig();
    net.delay = (p) => (p.targetLang === 'es' ? 5_000 : 0);
    await r.type(FR);
    r.set({ composeTargetLang: 'de' });
    await r.settle(10_000);
    expect(r.shown()).toBe(`DE ${FR}`);
  });
  it('18 a channel language that arrives late retranslates the draft', async () => {
    const r = await rig({}, null);
    await ready(r);
    r.controller.setChannelLang('pl');
    await r.settle();
    expect(r.shown()).toBe(`PL ${FR}`);
  });
  it('19 the answer for an older draft never covers the newer one', async () => {
    const r = await rig();
    net.delay = (_p, n) => (n === 1 ? 5_000 : 0);
    await r.type(FR);
    await r.type(FR2);
    await r.settle(10_000);
    expect(r.shown()).toBe(ES(FR2));
  });
  it('20 the previous preview stays up while the next one is asked', async () => {
    const r = await rig();
    await ready(r);
    net.delay = 5_000;
    await r.type(FR2);
    expect([r.state(), r.shown()]).toEqual(['loading', ES(FR)]);
  });
  it('21 clearing the box takes the preview away, even with no input event', async () => {
    const r = await rig();
    await ready(r);
    setBox(r.box(), '');
    r.box().dispatchEvent(new KeyboardEvent('keyup', { key: 'Backspace' }));
    await r.settle();
    expect(r.state()).toBe('hidden');
  });
  it('22 a translator that fails hides the preview, and the next key asks again', async () => {
    const r = await rig();
    await ready(r);
    net.mode = 'fail';
    await r.type(FR2);
    expect(r.state()).toBe('hidden');
    net.mode = 'ok';
    await r.type(FR2);
    expect(r.shown()).toBe(ES(FR2));
  });
  it('23 a background that throws hides the preview without breaking the next one', async () => {
    const r = await rig();
    net.mode = 'throw';
    await r.type(FR);
    expect(r.state()).toBe('hidden');
    net.mode = 'ok';
    await r.type(FR);
    expect(r.shown()).toBe(ES(FR));
  });
  it('24 a translator that never answers does not hold back the next draft', async () => {
    const r = await rig();
    net.mode = 'never';
    await r.type(FR);
    net.mode = 'ok';
    await r.type(FR2);
    expect(r.shown()).toBe(ES(FR2));
  });
  it('25 over thirty drafts a minute the panel says it waits, then translates the last one', async () => {
    const r = await rig();
    for (let i = 0; i < 32; i++) await r.type(`${FR} numero ${i}`);
    expect([net.asked.length, r.panel()!.dataset.throttled]).toEqual([30, 'true']);
    await r.settle(61_000);
    expect([r.shown(), r.panel()!.dataset.throttled]).toEqual([ES(`${FR} numero 31`), 'false']);
  });
  it('26 a draft already translated is shown again without asking', async () => {
    const r = await rig();
    await ready(r);
    await ready(r, FR2);
    await ready(r);
    expect([sent().length, r.shown()]).toEqual([2, ES(FR)]);
  });
  it('27 drafts that differ by capitals or an emoji each get their own translation', async () => {
    const r = await rig();
    await ready(r);
    await ready(r, `${FR} 😂`);
    expect(r.shown()).toBe(ES(`${FR} 😂`));
  });
});

describe('commands', () => {
  it('28 a command for the site or a bot is left whole: no preview', async () => {
    const r = await rig();
    for (const t of ['/ban someone parce que spam', '/w ami salut comment ça va', '!points', '!gamble all', '!sr une chanson très connue de moi']) await r.type(t);
    expect([sent(), r.state()]).toEqual([[], 'hidden']);
  });
  it('29 /me keeps the command and translates the sentence behind it', async () => {
    const r = await rig();
    await ready(r, `/me ${FR}`);
    expect([sent()[0], r.shown()]).toEqual([FR, `/me ${ES(FR)}`]);
  });
  it('30 a bot command that carries a sentence keeps the command and translates the sentence', async () => {
    const r = await rig();
    await ready(r, `!tts ${FR}`);
    expect([sent()[0], r.shown()]).toEqual([FR, `!tts ${ES(FR)}`]);
  });
  it('31 typing a command after a draft takes the preview away, and Tab is the site’s again', async () => {
    const r = await rig();
    await ready(r);
    await r.type('/ban someone');
    expect(r.state()).toBe('hidden');
    expect(r.key('Tab').defaultPrevented).toBe(false);
  });
});

describe('what stays as typed', () => {
  it('32 a link is in the translation exactly as typed, and never reaches the engine', async () => {
    const r = await rig();
    const link = 'https://example.com/Path?q=Été&x=1';
    await ready(r, `regardez cette vidéo ${link} elle est géniale`);
    expect(r.shown()).toContain(link);
    expect(sent()[0]).not.toContain('example.com');
  });
  it('33 a name is in the translation exactly as typed, and never reaches the engine', async () => {
    const r = await rig();
    await ready(r, 'merci beaucoup @Some_User123 pour le cadeau');
    expect(r.shown()).toContain('@Some_User123');
    expect(sent()[0]).not.toContain('Some_User');
  });
  it('34 an emote typed by name stays, and does not reach the engine', async () => {
    const r = await rig();
    await ready(r, `${FR} PepeHands`);
    expect([r.shown(), sent()[0]]).toEqual([`${ES(FR)} PepeHands`, FR]);
  });
  it('35 an emote typed before the words stays before them', async () => {
    const r = await rig();
    await ready(r, `PepeHands ${FR}`);
    expect(r.shown()).toBe(`PepeHands ${ES(FR)}`);
  });
  it('36 two emotes stay two words', async () => {
    const r = await rig();
    await ready(r, `${FR} PepeHands monkaS`);
    expect(r.shown()).toBe(`${ES(FR)} PepeHands monkaS`);
  });
  it('37 the two lines of a message stay two lines', async () => {
    const r = await rig();
    await ready(r, `${FR}\n${FR2}`);
    expect(sent()[0]).toBe(`${FR}\n${FR2}`);
  });
  it('38 a word shouted at its end is asked in small letters, not taken for an emote', async () => {
    const r = await rig();
    await ready(r, `${FR} noOOOOO`);
    expect(sent()[0]).toBe(`${FR} noooooo`);
  });
  it('39 the message is asked politely and never answered from, or kept in, the chat’s cache', async () => {
    const r = await rig();
    await ready(r);
    expect(net.asked[0]).toMatchObject({ formal: true, noCache: true, skipCacheWrite: true });
  });
  it('40 no source language is named unless it is sure', async () => {
    const r = await rig();
    await r.type('da ma no');
    expect(net.asked[0]!.sourceLangHint).toBeUndefined();
  });
  it('41 a short line the engine took for nothing is asked again in the reader’s own language', async () => {
    const r = await rig({ targetLang: 'fr' }, 'ru');
    net.detected = 'auto';
    net.answer = (p) => (p.sourceLangHint === 'fr' ? 'Привет ребята' : 'Сава ле копен');
    await r.type('sava druzhok');
    expect([net.asked.length, net.asked[1]?.sourceLangHint, r.shown()]).toEqual([2, 'fr', 'Привет ребята']);
  });
});

describe('putting the translation in the box', () => {
  const inBox = (r: Rig): string => seen(r.box());
  it('42 Tab replaces the draft with the translation', async () => {
    const r = await rig();
    await ready(r);
    const e = r.key('Tab');
    await r.settle(500);
    expect([e.defaultPrevented, inBox(r)]).toEqual([true, ES(FR)]);
  });
  it('43 with no preview, Tab is left alone', async () => {
    const r = await rig();
    await r.type('lol');
    expect(r.key('Tab').defaultPrevented).toBe(false);
    expect(r.reached).toContain('Tab');
  });
  it('44 Shift+Tab always passes', async () => {
    const r = await rig();
    await ready(r);
    expect(r.key('Tab', { shiftKey: true }).defaultPrevented).toBe(false);
    await r.settle(500);
    expect(inBox(r)).toBe(FR);
  });
  it('45 Ctrl+Enter inserts, and the site never sees it', async () => {
    const r = await rig();
    await ready(r);
    r.key('Enter', { ctrlKey: true });
    await r.settle(500);
    expect([inBox(r), r.reached]).toEqual([ES(FR), []]);
  });
  it('46 Cmd+Enter inserts, and the site never sees it', async () => {
    const r = await rig();
    await ready(r);
    r.key('Enter', { metaKey: true });
    await r.settle(500);
    expect([inBox(r), r.reached]).toEqual([ES(FR), []]);
  });
  it('47 a plain Enter is the site’s: the person sends what they typed', async () => {
    const r = await rig();
    await ready(r);
    const e = r.key('Enter');
    await r.settle(500);
    expect([e.defaultPrevented, r.reached, inBox(r)]).toEqual([false, ['Enter'], FR]);
  });
  it('48 in Ctrl+Enter mode, Tab is never taken', async () => {
    const r = await rig({ composeInsertKey: 'ctrl-enter' });
    await ready(r);
    expect(r.key('Tab').defaultPrevented).toBe(false);
    await r.settle(500);
    expect(inBox(r)).toBe(FR);
  });
  it('49 a click on the preview inserts, a right click does not', async () => {
    const r = await rig();
    await ready(r);
    r.click(2);
    await r.settle(500);
    expect(inBox(r)).toBe(FR);
    r.click(0);
    await r.settle(500);
    expect(inBox(r)).toBe(ES(FR));
  });
  it('50 once inserted, the preview goes and does not come back for the inserted text', async () => {
    const r = await rig();
    net.answer = () => 'hola a todos, muchas gracias por estar aquí esta noche';
    await ready(r);
    r.key('Tab');
    r.box().dispatchEvent(new KeyboardEvent('keyup', { key: 'Tab' }));
    await r.settle(3_000);
    expect([r.state(), sent().length]).toEqual(['hidden', 1]);
  });
  it('51 a second Tab right after the first does not insert twice or ask anything', async () => {
    const r = await rig();
    net.answer = () => 'hola a todos, muchas gracias por estar aquí esta noche';
    await ready(r);
    r.key('Tab');
    r.key('Tab');
    await r.settle(3_000);
    expect([inBox(r), sent().length]).toEqual(['hola a todos, muchas gracias por estar aquí esta noche', 1]);
  });
  it('52 Tab before the preview caught up does not put back the translation of older words', async () => {
    const r = await rig();
    await ready(r);
    setBox(r.box(), FR2);
    r.box().dispatchEvent(new Event('input'));
    const e = r.key('Tab');
    await r.settle(1_000);
    expect([e.defaultPrevented, inBox(r), r.shown()]).toEqual([true, FR2, ES(FR2)]);
  });
  it('53 Tab pressed twice while the newer words are being translated asks once', async () => {
    const r = await rig();
    await ready(r);
    net.delay = 2_000;
    setBox(r.box(), FR2);
    r.box().dispatchEvent(new Event('input'));
    r.key('Tab');
    await r.settle(500);
    r.key('Tab');
    await r.settle(5_000);
    expect([sent().length, inBox(r), r.shown()]).toEqual([2, FR2, ES(FR2)]);
  });
  it('54 /me stays in front once inserted', async () => {
    const r = await rig();
    await ready(r, `/me ${FR}`);
    r.key('Tab');
    await r.settle(500);
    expect(inBox(r)).toBe(`/me ${ES(FR)}`);
  });
  it('55 drawn emotes are still drawn after inserting', async () => {
    const r = await rig();
    setMixed(r.box(), `${FR} `, emote('KEKW'));
    r.box().dispatchEvent(new Event('input'));
    await r.settle();
    r.key('Tab');
    await r.settle(500);
    if (TWITCH) expect(seen(r.box())).toBe(`${ES(FR)} KEKW`); // Twitch sends an emote as its name.
    else expect([seen(r.box()), r.box().querySelectorAll('img').length]).toEqual([`${ES(FR)} {KEKW}`, 1]);
  });
  it('56 two lines are inserted as two lines', async () => {
    const r = await rig();
    await ready(r, `${FR}\n${FR2}`);
    r.key('Tab');
    await r.settle(500);
    expect(inBox(r).split('\n').length).toBe(2);
  });
  it('57 in copy mode the box is left as typed and the translation is on the clipboard', async () => {
    const write = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: write } });
    const r = await rig({ composeInsertMode: 'copy' });
    await ready(r);
    r.key('Tab');
    await r.settle(500);
    expect([inBox(r), write.mock.calls]).toEqual([FR, [[ES(FR)]]]);
  });
  it('58 an editor that refuses the write leaves the translation on the clipboard', async () => {
    const write = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: write } });
    const r = await rig();
    await ready(r);
    net.writeOk = false;
    r.box().addEventListener('beforeinput', (e) => e.stopImmediatePropagation(), true);
    // The fake editor listens on the box itself: replace the box by one that ignores writes.
    const deaf = r.box().cloneNode(true) as HTMLElement;
    r.box().replaceWith(deaf);
    await r.settle(1_000);
    r.key('Tab');
    await r.settle(1_000);
    expect(write.mock.calls).toEqual([[ES(FR)]]);
  });
  it('59 a page world that is slow to write does not overwrite the clipboard', async () => {
    const write = vi.fn(async () => {});
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: write } });
    const r = await rig();
    await ready(r);
    net.writeDelay = 600;
    r.key('Tab');
    await r.settle(2_000);
    expect([inBox(r), write.mock.calls]).toEqual([ES(FR), []]);
  });
  it('60 a textarea is written through, and says so to the site', async () => {
    const r = await rig();
    const area = document.createElement('textarea');
    area.dataset.h = '40';
    area.dataset.aTarget = 'chat-input';
    area.dataset.testid = 'chat-input';
    area.setAttribute('role', 'textbox');
    r.box().replaceWith(area);
    await r.settle(1_000);
    let inputs = 0;
    area.addEventListener('input', () => inputs++);
    area.value = FR;
    area.dispatchEvent(new Event('input'));
    await r.settle();
    r.key('Tab', {}, area);
    expect([area.value, inputs]).toEqual([ES(FR), 2]);
  });
});

describe('Escape', () => {
  it('61 Escape drops the preview, keeps the draft, and the site does not see it', async () => {
    const r = await rig();
    await ready(r);
    const e = r.key('Escape');
    expect([e.defaultPrevented, r.state(), seen(r.box()), r.reached]).toEqual([true, 'hidden', FR, []]);
  });
  it('62 it stays away for the same words, and comes back when they change', async () => {
    const r = await rig();
    await ready(r);
    r.key('Escape');
    r.box().dispatchEvent(new KeyboardEvent('keyup', { key: 'Escape' }));
    await r.settle();
    expect(r.state()).toBe('hidden');
    await r.type(`${FR} !`);
    expect(r.state()).toBe('ready');
  });
  it('63 an answer on its way does not bring back a preview dropped with Escape', async () => {
    const r = await rig();
    await ready(r);
    net.delay = 2_000;
    await r.type(FR2);
    r.key('Escape');
    await r.settle(5_000);
    expect(r.state()).toBe('hidden');
  });
  it('64 with no preview, Escape is the site’s', async () => {
    const r = await rig();
    expect(r.key('Escape').defaultPrevented).toBe(false);
    expect(r.reached).toEqual(['Escape']);
  });
  it('65 keys pressed outside the message box are not taken', async () => {
    const r = await rig();
    await ready(r);
    const other = document.body.appendChild(document.createElement('input'));
    expect([r.key('Tab', {}, other).defaultPrevented, r.key('Escape', {}, other).defaultPrevented]).toEqual([false, false]);
  });
});

describe('completion lists', () => {
  it('66 while a completion list is open there is no preview and Tab is the list’s', async () => {
    const r = await rig();
    await ready(r);
    suggestions(true);
    expect(r.key('Tab').defaultPrevented).toBe(false);
    await r.type(`${FR} :ke`);
    expect(r.state()).toBe('hidden');
  });
  it('67 the preview comes back when the list closes, with no key', async () => {
    const r = await rig();
    suggestions(true);
    await r.type(FR);
    suggestions(false);
    await r.settle();
    expect(r.shown()).toBe(ES(FR));
  });
  it('68 with 7TV, a Tab that completes an emote does not also insert the translation', async () => {
    const r = await rig();
    document.body.appendChild(document.createElement('seventv-container'));
    await ready(r);
    const complete = (): void => setBox(r.box(), `${FR} PepePls`);
    r.box().addEventListener('keydown', complete);
    r.key('Tab');
    await r.settle(500);
    expect(seen(r.box())).toBe(`${FR} PepePls`);
  });
  it('69 with 7TV, a Tab that completes nothing inserts the translation', async () => {
    const r = await rig();
    document.body.appendChild(document.createElement('seventv-container'));
    await ready(r);
    r.key('Tab');
    await r.settle(500);
    expect(seen(r.box())).toBe(ES(FR));
  });
});

describe('input methods (Korean, Japanese, Chinese)', () => {
  it('70 keys the input method holds are its own: Tab and plain Enter pass', async () => {
    const r = await rig();
    await ready(r);
    const tab = r.key('Tab', { keyCode: 229 });
    const enter = r.key('Enter', { keyCode: 229 });
    await r.settle(500);
    expect([tab.defaultPrevented, enter.defaultPrevented, seen(r.box())]).toEqual([false, false, FR]);
  });
  it('71 Escape while a word is open drops nothing and does not cost the caret', async () => {
    const r = await rig();
    await ready(r);
    r.key('Escape', { keyCode: 229 });
    expect([r.state(), r.reached]).toEqual(['ready', []]);
  });
  it('72 Ctrl+Enter while a word is open never reaches the site, which would send the line untranslated', async () => {
    const r = await rig();
    await ready(r);
    r.key('Enter', { keyCode: 229, ctrlKey: true });
    expect(r.reached).toEqual([]);
  });
  it('73 Cmd+Enter over an open Korean word inserts once it closes', async () => {
    const r = await rig();
    await ready(r, '안녕하세요 여러분');
    compose(r, '분');
    r.key('Enter', { keyCode: 229, metaKey: true });
    await r.settle(200);
    compose(r, '분', true);
    await r.settle(500);
    expect(seen(r.box())).toBe(ES('안녕하세요 여러분'));
  });
  it('74 Cmd+Enter just before the word closes into other letters inserts the translation of those', async () => {
    const r = await rig();
    await ready(r, '大家好 ni hao');
    compose(r, 'ni hao');
    r.key('Enter', { keyCode: 229, metaKey: true });
    setBox(r.box(), '大家好你好');
    r.box().dispatchEvent(new Event('input'));
    compose(r, '你好', true);
    await r.settle(2_000);
    expect(seen(r.box())).toBe(ES('大家好你好'));
  });
  it('75 a Cmd+Enter long forgotten inserts nothing', async () => {
    const r = await rig();
    await ready(r, '안녕하세요 여러분');
    compose(r, '분');
    r.key('Enter', { keyCode: 229, metaKey: true });
    await r.settle(5_000);
    compose(r, '분', true);
    await r.settle(500);
    expect(seen(r.box())).toBe('안녕하세요 여러분');
  });
  it('76 typing on after the press calls it off', async () => {
    const r = await rig();
    await ready(r, '안녕하세요 여러분');
    compose(r, '분');
    r.key('Enter', { keyCode: 229, metaKey: true });
    await r.settle(200);
    r.key('a', { keyCode: 229 });
    compose(r, '분', true);
    await r.settle(500);
    expect(seen(r.box())).toBe('안녕하세요 여러분');
  });
  it('77 leaving the box calls it off', async () => {
    const r = await rig();
    await ready(r, '안녕하세요 여러분');
    compose(r, '분');
    r.key('Enter', { keyCode: 229, metaKey: true });
    await r.settle(200);
    const other = document.body.appendChild(document.createElement('input'));
    r.box().dispatchEvent(new FocusEvent('focusout', { relatedTarget: other, bubbles: true }));
    compose(r, '분', true);
    await r.settle(500);
    expect(seen(r.box())).toBe('안녕하세요 여러분');
  });
  it('78 the same press twice does not call itself off', async () => {
    const r = await rig();
    await ready(r, '안녕하세요 여러분');
    compose(r, '분');
    r.key('Enter', { keyCode: 229, metaKey: true });
    await r.settle(200);
    r.key('Enter', { keyCode: 229, metaKey: true });
    compose(r, '분', true);
    await r.settle(500);
    expect(seen(r.box())).toBe(ES('안녕하세요 여러분'));
  });
  it('79 while a Japanese word stays open, its suggestions are not mixed with an insert', async () => {
    const r = await rig();
    await ready(r, 'こんにちは、みなさん');
    compose(r, 'みなさん');
    r.key('Enter', { keyCode: 229, metaKey: true });
    await r.settle(2_000);
    expect(seen(r.box())).toBe('こんにちは、みなさん');
  });
});

describe('paste, cut, dictation', () => {
  it.each(['paste', 'cut', 'beforeinput'])('80 text arriving by %s alone shows its preview', async (type) => {
    const r = await rig();
    r.box().dispatchEvent(new Event(type, { bubbles: true, cancelable: true }));
    setBox(r.box(), FR);
    await r.settle();
    expect(r.shown()).toBe(ES(FR));
  });
  it('81 a paste over a draft being translated shows only the pasted text’s translation', async () => {
    const r = await rig();
    net.delay = (_p, n) => (n === 1 ? 3_000 : 0);
    await r.type(FR);
    setBox(r.box(), FR2);
    r.box().dispatchEvent(new Event('paste'));
    await r.settle(5_000);
    expect(r.shown()).toBe(ES(FR2));
  });
});

describe('the draft is not lost', () => {
  it('82 a site that wipes the panel gets it back, and the draft is untouched', async () => {
    const r = await rig();
    await ready(r);
    r.panel()!.remove();
    document.body.appendChild(document.createElement('div'));
    await r.settle(1_500);
    expect([seen(r.box()), r.shown()]).toEqual([FR, ES(FR)]);
  });
  it('83 a message box swapped by the site is bound again', async () => {
    const r = await rig();
    const fresh = r.box().cloneNode(false) as HTMLElement;
    r.box().replaceWith(fresh);
    await r.settle(1_000);
    await ready(r);
    expect(r.shown()).toBe(ES(FR));
  });
  it('84 the extension never empties or changes the box by itself', async () => {
    const r = await rig();
    await ready(r);
    r.controller.setChannelLang('de');
    r.set({ composeTargetLang: 'it' });
    r.set({ composeEnabled: false });
    r.set({ composeEnabled: true });
    await r.settle(70_000);
    expect(seen(r.box())).toBe(FR);
  });
  it('85 turned off, the preview goes and no key is taken', async () => {
    const r = await rig();
    await ready(r);
    r.set({ composeEnabled: false });
    expect([r.state(), r.key('Tab').defaultPrevented, r.key('Escape').defaultPrevented]).toEqual(['absent', false, false]);
    await r.type(FR2);
    expect(sent().length).toBe(1);
  });
  it('86 turned on again, the draft already in the box gets its preview', async () => {
    const r = await rig();
    await ready(r);
    r.set({ composeEnabled: false });
    r.set({ composeEnabled: true });
    await r.settle(1_000);
    expect(r.shown()).toBe(ES(FR));
  });
  it('87 changing channel while a translation is on its way never shows the old language', async () => {
    const r = await rig();
    net.delay = (p) => (p.targetLang === 'es' ? 3_000 : 0);
    await r.type(FR);
    r.controller.setChannelLang('de');
    await r.settle(5_000);
    expect(r.shown()).toBe(`DE ${FR}`);
  });
  it('88 leaving the channel and coming back binds the box once: one request, one insert', async () => {
    const r = await rig();
    net.answer = () => 'hola a todos, muchas gracias por estar aquí esta noche';
    r.controller.stop();
    r.controller.start();
    r.controller.stop();
    r.controller.setChannelLang('es');
    r.controller.start();
    await ready(r);
    r.key('Tab');
    await r.settle(500);
    expect([sent().length, seen(r.box())]).toEqual([1, 'hola a todos, muchas gracias por estar aquí esta noche']);
  });
  it('89 a click on the page is followed by a look at the box, where an emote may have landed', async () => {
    const r = await rig();
    await ready(r);
    setBox(r.box(), FR2);
    document.body.click();
    await r.settle(1_000);
    expect(r.shown()).toBe(ES(FR2));
  });
  it('90 the key named beside the preview is the key that inserts', async () => {
    const r = await rig({ composeInsertKey: 'ctrl-enter' });
    await ready(r);
    const glyph = (): string => r.panel()!.querySelector<HTMLElement>('.kt-compose-insert')!.title;
    expect(glyph()).toContain('Enter');
    r.set({ composeInsertKey: 'tab-and-enter' });
    expect(glyph()).toContain('Tab');
  });
  it('91 a box that appears after the page loaded is found', async () => {
    const r = await rig();
    r.controller.stop();
    const box = r.box();
    const parent = box.parentElement!;
    box.remove();
    r.controller.start();
    await r.settle(3_000);
    parent.append(box);
    await r.settle(2_000);
    await ready(r);
  });
});

describe('what the page does by itself', () => {
  /** A button of the site: its own handler runs after ours, which listens first. */
  const siteButton = (does: () => void): HTMLButtonElement => {
    const b = document.body.appendChild(document.createElement('button'));
    b.addEventListener('click', does);
    return b;
  };
  it('92 a click that empties the box, as the send button does, takes the preview away', async () => {
    const r = await rig();
    await ready(r);
    siteButton(() => setBox(r.box(), '')).click();
    await r.settle(1_000);
    expect(r.state()).toBe('hidden');
  });
  it('93 a click that puts words in the box, as an emote picker does, updates the preview', async () => {
    const r = await rig();
    await ready(r);
    siteButton(() => setBox(r.box(), FR2)).click();
    await r.settle(1_000);
    expect(r.shown()).toBe(ES(FR2));
  });
  it('94 Ctrl+Enter pressed again before the translation landed never reaches the site', async () => {
    const r = await rig();
    await ready(r);
    net.writeDelay = 300;
    setMixed(r.box(), `${FR} `, emote('KEKW'));
    r.box().dispatchEvent(new Event('input'));
    await r.settle();
    r.key('Enter', { ctrlKey: true });
    await r.settle(100);
    r.key('Enter', { ctrlKey: true });
    await r.settle(1_000);
    expect(r.reached).toEqual([]);
  });
});

// Written against the survivors of the mutation pass: each was a change to the code no test noticed.
describe('what the mutation pass found untested', () => {
  it('95 the preview is gone the moment the translation is inserted', async () => {
    const r = await rig();
    await ready(r);
    r.key('Tab');
    expect(r.state()).toBe('hidden');
  });
  it('96 a language left behind never comes back when the new channel needs no translation', async () => {
    const r = await rig();
    net.delay = 3_000;
    await r.type(FR);
    r.controller.setChannelLang('fr');
    await r.settle(5_000);
    expect(r.state()).toBe('hidden');
  });
  it('97 the chip in the message box shows the language written in, and picking one is saved', async () => {
    const r = await rig({ showComposerChip: true });
    const chip = (): HTMLElement => document.querySelector<HTMLElement>('.kt-chip')!;
    expect(chip().textContent).toContain('ES');
    r.controller.setChannelLang('de');
    expect(chip().textContent).toContain('DE');
    chip().click();
    await r.settle(100);
    const italian = document.querySelector<HTMLElement>('[data-code="it"], [data-lang="it"]');
    italian!.click();
    await r.settle(100);
    expect([r.settings.composeTargetLang, r.settings.favoriteLangs[0]]).toEqual(['it', 'it']);
    r.set({ showComposerChip: false });
    expect(document.querySelector('.kt-chip')).toBeNull();
  });
  it('98 a Cmd+Enter over a word closing into a draft already translated inserts it', async () => {
    const r = await rig();
    await ready(r, '大家好你好');
    await ready(r, '大家好 ni hao');
    compose(r, 'ni hao');
    r.key('Enter', { keyCode: 229, metaKey: true });
    setBox(r.box(), '大家好你好');
    compose(r, '你好', true);
    await r.settle(2_000);
    expect(seen(r.box())).toBe(ES('大家好你好'));
  });
  it('99 uses are counted: one per preview shown, one session per message, one per insert', async () => {
    const r = await rig();
    const n = (k: string): number => usage.filter((u) => u === k).length;
    net.answer = () => 'hola a todos, muchas gracias por estar aquí esta noche';
    await ready(r);
    r.key('Tab');
    await r.type('');
    // The second message starts from a draft already translated, then changes.
    await ready(r);
    await ready(r, FR2);
    r.key('Tab');
    expect([n('compose_preview'), n('compose_session'), n('compose_insert')]).toEqual([3, 2, 2]);
  });
});
