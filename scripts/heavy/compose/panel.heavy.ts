/**
 * Where the preview stands and how it behaves as a thing on the page, written against the
 * survivors of the mutation pass on the panel.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { endRig, net, rig, setBox, TWITCH, type Rig } from './rig';

const FR = 'bonjour tout le monde, comment allez vous';
afterEach(() => endRig());

async function ready(r: Rig, text = FR): Promise<void> {
  await r.type(text);
  expect(r.state()).toBe('ready');
}
/** An element of the site, standing from `top` for `height` over the message box. */
function standing(attrs: Record<string, string>, top: number, height: number): HTMLElement {
  const el = document.body.appendChild(document.createElement('div'));
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.dataset.top = String(top);
  el.dataset.h = String(height);
  return el;
}
const bottom = (r: Rig): number => parseFloat(r.panel()!.style.bottom);
/** The box stands at 600 in the rig; the preview's foot is 6px above it. */
const RESTING = (): number => window.innerHeight - 600 + 6;

describe('the panel', () => {
  it('p1 stands just above the box, over its width', async () => {
    const r = await rig();
    await ready(r);
    expect([bottom(r), r.panel()!.style.left, r.panel()!.style.width]).toEqual([RESTING(), '10px', '300px']);
  });
  it('p2 rises above a popup of the site that opens over the box, and only then', async () => {
    const r = await rig();
    await ready(r);
    const picker = standing({ role: 'dialog' }, 300, 300);
    window.dispatchEvent(new Event('resize'));
    expect(bottom(r)).toBe(window.innerHeight - 300 + 6);
    picker.dataset.h = '30';
    window.dispatchEvent(new Event('resize'));
    expect(bottom(r)).toBe(RESTING());
  });
  it('p3 rises above our own language chip', async () => {
    const r = await rig();
    await ready(r);
    standing({ class: 'kt-chip' }, 576, 24);
    window.dispatchEvent(new Event('scroll'));
    expect(bottom(r)).toBe(window.innerHeight - 576 + 6);
  });
  it('p4 hides the key name on a narrow column', async () => {
    const r = await rig();
    await ready(r);
    expect(r.panel()!.dataset.narrow).toBe('false');
    r.box().getBoundingClientRect = () => ({ left: 10, top: 600, width: 220, height: 40 }) as DOMRect;
    window.dispatchEvent(new Event('resize'));
    expect(r.panel()!.dataset.narrow).toBe('true');
  });
  it('p5 is read out, in the translation’s own direction, and its key is named for a screen reader', async () => {
    const r = await rig();
    await ready(r);
    const text = r.panel()!.querySelector<HTMLElement>('.kt-compose-text')!;
    const key = r.panel()!.querySelector<HTMLElement>('.kt-compose-insert')!;
    // role=status is read out politely by itself; Kick also says aria-live, Twitch does not.
    expect([text.dir, text.getAttribute('role'), key.getAttribute('role'), key.getAttribute('aria-label')]).toEqual(['auto', 'status', 'img', key.title]);
  });
  it('p6 a click on it goes no further than the panel', async () => {
    const r = await rig();
    await ready(r);
    const page = vi.fn();
    document.body.addEventListener('mousedown', page);
    const e = new MouseEvent('mousedown', { button: 0, bubbles: true, cancelable: true });
    r.panel()!.dispatchEvent(e);
    document.body.removeEventListener('mousedown', page);
    expect([e.defaultPrevented, page.mock.calls.length]).toEqual([true, 0]);
  });
  it('p7 the badge changes with the language written in', async () => {
    const r = await rig();
    await ready(r);
    const badge = (): string => r.panel()!.querySelector('.kt-compose-target')!.innerHTML;
    const spanish = badge();
    r.controller.setChannelLang('de');
    expect(badge()).not.toBe(spanish);
    expect(badge().length).toBeGreaterThan(0);
  });
  it('p8 the whole draft is selected before the editor is asked to write', async () => {
    const r = await rig();
    await ready(r);
    let selected = '';
    // The page world finds no editor: the words go in through the box itself, over a selection.
    net.writeOk = false;
    r.box().addEventListener('beforeinput', () => (selected = window.getSelection()!.toString().replace(/\n/g, '')), true);
    r.key('Tab');
    await r.settle(500);
    expect(selected).toBe(FR);
  });
  it('p9 once hidden or turned off, it stops following the page', async () => {
    const r = await rig();
    await ready(r);
    const panel = r.panel()!;
    const read = vi.spyOn(r.box(), 'getBoundingClientRect');
    r.key('Escape');
    window.dispatchEvent(new Event('resize'));
    expect(read).not.toHaveBeenCalled();
    r.set({ composeEnabled: false });
    panel.dataset.state = 'ready';
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('scroll'));
    expect(read).not.toHaveBeenCalled();
  });
  it.skipIf(TWITCH)('p10 room is made under Kick’s chat for the newest lines, and given back', async () => {
    const r = await rig();
    const list = document.getElementById('chatroom-messages')!;
    // The list ends 34px above the box, as measured on kick.com.
    list.dataset.top = '166';
    list.dataset.h = '400';
    Object.defineProperty(r.panel()!, 'offsetHeight', { configurable: true, value: 38 });
    await ready(r);
    expect(list.style.paddingBottom).toBe('10px');
    r.key('Escape');
    expect(list.style.paddingBottom).toBe('');
  });
  it('p11 the box is read one line per paragraph', async () => {
    const r = await rig();
    setBox(r.box(), `${FR}\nà ce soir les amis`);
    r.box().dispatchEvent(new Event('input'));
    await r.settle();
    const { readComposerText } = await import('~/content/composeUi');
    expect(readComposerText(r.box())).toBe(`${FR}\nà ce soir les amis`);
  });
});
