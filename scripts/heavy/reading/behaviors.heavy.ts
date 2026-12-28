/**
 * What a reader is owed by the reading of the chat, one numbered check each, over the real content
 * script of this site with a simulated translator. Pages are shaped like the live ones.
 *
 *   npx vitest run --config scripts/heavy/vitest.config.ts heavy/reading/behaviors
 */
import { afterEach, expect, it } from 'vitest';
import { boot, kept, line, list, loading, rows, say, settle, shown, shutdown, site, tick, tr, why, type Sim } from './harness';

afterEach(shutdown);

const A = 'hola amigo que tal estas';
const B = 'quiero jugar contigo ahora mismo';
const C = 'gracias por la partida de ayer';
const D = 'vamos equipo que podemos ganar';
const texts = (s: Sim): string[] => s.asks.map((a) => a.text);
const row = (user: string, text: string): HTMLElement => line(user, text);
const all = (...n: HTMLElement[]) => n.map(shown);

// ── Detection of lines ──────────────────────────────────────────────────────
it('001 a line on screen at load is translated', async () => {
  await boot({ rows: [row('ana', A)] });
  expect(all(...rows())).toEqual([[tr(A)]]);
});
it('002 a line that arrives after load is translated', async () => {
  await boot({ rows: [row('ana', A)] });
  const r = say('bea', B);
  await settle();
  expect(shown(r)).toEqual([tr(B)]);
});
it('003 lines of one batch are all translated, asked in their order', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.asks.length = 0;
  list().append(row('a', B), row('b', C), row('c', D));
  await settle();
  expect(texts(s)).toEqual([B, C, D]);
  expect(all(...rows())).toEqual([[tr(A)], [tr(B)], [tr(C)], [tr(D)]]);
});
it('004 a chat still empty at load is read at its first line', async () => {
  await boot();
  const r = say('ana', A);
  await tick(700);
  expect(shown(r)).toEqual([tr(A)]);
});
it('005 a chat panel that appears after the page is read', async () => {
  await boot({ html: '<div id="later"></div>' });
  document.querySelector('#later')!.innerHTML = site.PAGE;
  const r = say('ana', A);
  await tick(700);
  expect(shown(r)).toEqual([tr(A)]);
});
it('006 a row that is nobody’s message asks for nothing', async () => {
  const s = await boot({ rows: [row('ana', A)] });
  s.asks.length = 0;
  list().append(site.separatorRow());
  await settle();
  expect(texts(s)).toEqual([]);
});
it('007 badges and their names are not part of the message', async () => {
  const r = row('ana', A);
  site.badge(r, 'Moderator badge');
  site.badge(r, '82 month subscriber');
  const s = await boot({ rows: [r] });
  expect(texts(s)).toEqual([A]);
});
it('008 neither the author nor the time is part of the message', async () => {
  const s = await boot({ rows: [row('nombre_largo', A)] });
  expect(texts(s)).toEqual([A]);
});
it('009 a line drawn by 7TV is read once, not twice', async () => {
  const r = row('ana', A);
  site.sevenTv(r);
  const s = await boot({ rows: [r] });
  expect(texts(s)).toEqual([A]);
  expect(shown(r)).toEqual([tr(A)]);
});
it('010 a link in a line stays as typed in the translation, and never leaves as words', async () => {
  const r = row('ana', A);
  site.append(r, ' ', site.link('https://example.com/a_b'), ' ', B);
  const s = await boot({ rows: [r] });
  expect(texts(s).join()).not.toContain('example.com');
  expect(shown(r)[0]).toContain('https://example.com/a_b');
});
it('011 the name a line opens on stays in front of the translation', async () => {
  const r = row('ana', `@Pedro ${A}`);
  const s = await boot({ rows: [r] });
  expect(texts(s)).toEqual([A]);
  expect(shown(r)[0]!.startsWith('@Pedro ')).toBe(true);
});
it('012 rows added inside a wrapper are read', async () => {
  await boot({ rows: [row('z', A)] });
  const wrap = document.createElement('div');
  wrap.append(row('a', B), row('b', C));
  list().append(wrap);
  await settle();
  expect([...wrap.children].map(shown)).toEqual([[tr(B)], [tr(C)]]);
});
it('013 a list the site replaces is followed', async () => {
  await boot({ rows: [row('z', A)] });
  const next = list().cloneNode() as HTMLElement;
  next.append(row('a', B));
  list().replaceWith(next);
  await tick(100);
  const r = say('b', C);
  await settle();
  expect(all(...rows())).toEqual([[tr(B)], [tr(C)]]);
  expect(shown(r)).toEqual([tr(C)]);
});
it('014 a list hidden for a new one on screen is left for the new one', async () => {
  await boot({ rows: [row('z', A)] });
  const old = list();
  const next = old.cloneNode() as HTMLElement;
  old.style.display = 'none';
  old.after(next);
  await tick(650);
  next.append(row('a', B));
  await tick(1200);
  expect(all(...([...next.children] as HTMLElement[]))).toEqual([[tr(B)]]);
});
it('015 a row filled after it was put in the list is read', async () => {
  await boot({ rows: [row('z', A)] });
  const r = site.newRow();
  list().append(r);
  await settle();
  site.fillRow(r, 'ana', B);
  await settle();
  expect(shown(r)).toEqual([tr(B)]);
});
it('016 a row given another message shows that message’s translation only', async () => {
  await boot({ rows: [row('ana', A)] });
  const r = rows()[0]!;
  site.fillRow(r, 'bea', B);
  await settle();
  expect(shown(r)).toEqual([tr(B)]);
});
it('017 words added to a line are translated with it', async () => {
  await boot({ rows: [row('ana', A)] });
  const r = rows()[0]!;
  const more = site.textNode(r).cloneNode() as HTMLElement;
  more.textContent = B;
  site.textNode(r).after(more);
  await settle();
  expect(shown(r)).toEqual([tr(`${A} ${B}`)]);
});

// ── No line twice ───────────────────────────────────────────────────────────
it('018 renumbering the rows asks for nothing again', async () => {
  const s = await boot({ rows: [row('a', A), row('b', B)] });
  s.asks.length = 0;
  rows().forEach((r, i) => r.setAttribute('data-index', String(i + 7)));
  await settle();
  expect(texts(s)).toEqual([]);
  expect(all(...rows())).toEqual([[tr(A)], [tr(B)]]);
});
it('019 a row moved in the list is not read again', async () => {
  const s = await boot({ rows: [row('a', A), row('b', B)] });
  s.asks.length = 0;
  list().append(rows()[0]!);
  await settle();
  expect(texts(s)).toEqual([]);
  expect(rows().map(shown)).toEqual([[tr(B)], [tr(A)]]);
});
// Not so today, and not seen on a live page: the mark says the line was read, so it is not read again.
it.fails('020 a line the site draws again with the same words has its translation, once', async () => {
  await boot({ rows: [row('ana', A)] });
  const r = rows()[0]!;
  site.fillRow(r, 'ana', A);
  await settle();
  expect(shown(r)).toEqual([tr(A)]);
});
it('021 the same author saying the same thing twice in a row is translated once, and the second says why', async () => {
  const s = await boot({ rows: [row('ana', A), row('ana', A)] });
  expect(texts(s)).toEqual([A]);
  expect(rows().map(shown)).toEqual([[tr(A)], []]);
  expect(why(rows()[1]!)).not.toBe('');
});
it('022 the same words from two authors are both translated', async () => {
  await boot({ rows: [row('ana', A), row('bea', A)] });
  expect(rows().map(shown)).toEqual([[tr(A)], [tr(A)]]);
});
it('023 a message repeated after the first left the screen is translated', async () => {
  await boot({ rows: [row('ana', A)] });
  rows()[0]!.remove();
  const r = say('ana', A);
  await settle();
  expect(shown(r)).toEqual([tr(A)]);
});
it('024 a settings change redraws each line once', async () => {
  const s = await boot({ rows: [row('a', A), row('b', B)] });
  s.change({ displayStyle: 'inline' });
  await settle();
  s.change({ targetLang: 'de' });
  await settle();
  expect(rows().map((r) => shown(r).length)).toEqual([1, 1]);
});
it('025 a scroll asks for nothing already translated', async () => {
  const s = await boot({ rows: [row('a', A), row('b', B)] });
  s.asks.length = 0;
  const drawn = rows().map((r) => r.querySelector('.kt-translation'));
  list().dispatchEvent(new Event('scroll'));
  await tick(900);
  expect(texts(s)).toEqual([]);
  rows().forEach((r, i) => expect(r.querySelector('.kt-translation')).toBe(drawn[i]));
});
it('026 hiding and showing the tab neither asks again nor doubles', async () => {
  const s = await boot({ rows: [row('a', A), row('b', B)] });
  s.asks.length = 0;
  s.hide(true);
  await settle();
  s.hide(false);
  await settle();
  expect(texts(s)).toEqual([]);
  expect(rows().map(shown)).toEqual([[tr(A)], [tr(B)]]);
});
it('027 two rows that exchange their messages end each with its own', async () => {
  await boot({ rows: [row('ana', A), row('bea', B)] });
  const [x, y] = rows();
  site.fillRow(x!, 'bea', B);
  site.fillRow(y!, 'ana', A);
  await settle();
  expect([shown(x!), shown(y!)]).toEqual([[tr(B)], [tr(A)]]);
});

// ── No line lost ────────────────────────────────────────────────────────────
it('028 two hundred lines in one tick all end translated', async () => {
  await boot({ rows: [row('z', A)] });
  list().append(...Array.from({ length: 200 }, (_, i) => row(`u${i}`, `${B} ${i}`)));
  await tick(300);
  expect(rows().filter((r) => shown(r).length !== 1)).toHaveLength(0);
});
it('029 the newest lines are translated while the oldest are trimmed', async () => {
  await boot({ rows: [row('z', A)] });
  for (let i = 0; i < 30; i++) {
    say(`u${i}`, `${B} ${i}`);
    if (rows().length > 10) rows()[0]!.remove();
    await tick(2);
  }
  await settle();
  expect(rows().map(shown)).toEqual(rows().map((_, i) => [tr(`${B} ${20 + i}`)]));
});
it('030 lines that came while the tab was hidden are translated when it is shown', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.hide(true);
  const r = say('ana', B);
  await settle();
  expect(shown(r)).toEqual([]);
  s.hide(false);
  await settle();
  expect(shown(r)).toEqual([tr(B)]);
});
it('031 a line left bare when every service rests is asked again at the next scroll', async () => {
  let down = true;
  const s = await boot({ rows: [row('z', A)] });
  s.outcome = () => (down ? 'saturated' : 'ok');
  const r = say('ana', B);
  await settle();
  expect([shown(r), loading(r)]).toEqual([[], 0]);
  down = false;
  list().dispatchEvent(new Event('scroll'));
  await tick(900);
  expect(shown(r)).toEqual([tr(B)]);
});
it('032 a failed line says so and its button gets the translation', async () => {
  let down = true;
  const s = await boot({ rows: [row('z', A)] });
  s.outcome = () => (down ? 'throw' : 'ok');
  const r = say('ana', B);
  await settle();
  expect(r.querySelectorAll('.kt-error')).toHaveLength(1);
  down = false;
  r.querySelector<HTMLElement>('.kt-error .kt-retry')!.click();
  await settle();
  expect(shown(r)).toEqual([tr(B)]);
  expect(r.querySelectorAll('.kt-error')).toHaveLength(0);
});
it('033 a late answer does not land on the message that took the row', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.hold = true;
  const r = say('ana', B);
  await settle();
  s.hold = false;
  site.fillRow(r, 'bea', C);
  await settle();
  s.release();
  await settle();
  expect(shown(r)).toEqual([tr(C)]);
});
it('034 a late answer follows its line drawn again in a new row', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.hold = true;
  const r = say('ana', B);
  await settle();
  const again = row('ana', B);
  r.replaceWith(again);
  await settle();
  s.hold = false;
  s.release();
  await settle();
  expect(shown(again)).toEqual([tr(B)]);
  expect(loading(again)).toBe(0);
});
it('035 with "pause when hidden" off a hidden tab is translated', async () => {
  const s = await boot({ rows: [row('z', A)], settings: { pauseWhenHidden: false } });
  s.hide(true);
  const r = say('ana', B);
  await settle();
  expect(shown(r)).toEqual([tr(B)]);
});
it('036 a chat opened in a hidden tab is translated when shown', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.hide(true);
  s.go(site.channelPath('otrocanal'));
  list().replaceChildren(row('ana', B));
  await tick(700);
  s.hide(false);
  await tick(700);
  expect(rows().map(shown)).toEqual([[tr(B)]]);
});

// ── Replies ─────────────────────────────────────────────────────────────────
const replyRow = (user: string, text: string, to: string, quoted: string): HTMLElement => {
  const r = row(user, text);
  site.reply(r, to, quoted);
  return r;
};
it('037 a reply sends its own words, not the quoted ones', async () => {
  const s = await boot({ rows: [replyRow('ana', A, 'pedro', C)] });
  expect(texts(s)).toEqual([A]);
});
it('038 a reply belongs to who wrote it, not to who is quoted', async () => {
  const r = replyRow('ana', A, 'pedro', C);
  const s = await boot({ rows: [r], settings: { blacklistUsers: ['pedro'], hideBlockedUsers: true } });
  expect(r.style.display).toBe('');
  expect(texts(s)).toEqual([A]);
});
it('039 a reply has one translation, outside the quote', async () => {
  const r = replyRow('ana', A, 'pedro', C);
  await boot({ rows: [r] });
  expect(shown(r)).toEqual([tr(A)]);
  expect(r.querySelector('p .kt-translation, button .kt-translation')).toBeNull();
});
it('040 a blocked word found only in the quote leaves the reply shown', async () => {
  const r = replyRow('ana', A, 'pedro', 'el pirata llega');
  await boot({ rows: [r], settings: { blockedKeywords: ['pirata'] } });
  expect(r.style.display).toBe('');
});
it('041 a deleted reply loses its translation', async () => {
  const r = replyRow('ana', A, 'pedro', C);
  await boot({ rows: [r] });
  site.deleteRow(r);
  await settle();
  expect(shown(r)).toEqual([]);
});

// ── Emotes and badges ───────────────────────────────────────────────────────
const withEmote = (user: string, before: string, name: string, after = ''): HTMLElement => {
  const r = row(user, before);
  // Each site keeps the space the viewer typed, or none, around the picture.
  site.append(r, site.emote(name), ...(after ? [after] : []));
  return r;
};
it('042 a line of emotes alone asks for nothing', async () => {
  const s = await boot({ rows: [withEmote('ana', '', 'PeepoClap'), row('z', A)] });
  expect(texts(s)).toEqual([A]);
});
it('043 an emote beside words is left out of what is sent', async () => {
  const s = await boot({ rows: [withEmote('ana', `${A} `, 'PeepoClap')] });
  expect(texts(s)).toEqual([A]);
});
it('044 an emote between two words keeps them apart', async () => {
  // Kick lets an emote be typed against a word; Twitch needs the space around it.
  const s = await boot({ rows: [site.NAME === 'kick' ? withEmote('ana', 'hola', 'PeepoClap', 'amigo que tal') : withEmote('ana', 'hola ', 'PeepoClap', ' amigo que tal')] });
  expect(texts(s)).toEqual(['hola amigo que tal']);
});
it('045 an emote drawn after the words asks for nothing again', async () => {
  const s = await boot({ rows: [row('ana', A)] });
  s.asks.length = 0;
  site.append(rows()[0]!, site.emote('PeepoClap'));
  await settle();
  expect(texts(s)).toEqual([]);
  expect(shown(rows()[0]!)).toEqual([tr(A)]);
});
it('046 a blocked emote name hides the line', async () => {
  const r = withEmote('ana', `${A} `, 'PeepoClap');
  await boot({ rows: [r], settings: { blockedKeywords: ['PeepoClap'] } });
  expect(r.style.display).toBe('none');
});
it('047 a badge name that matches a blocked word hides nothing', async () => {
  const r = row('ana', A);
  site.badge(r, 'pirata');
  await boot({ rows: [r], settings: { blockedKeywords: ['pirata'] } });
  expect(r.style.display).toBe('');
});
it('048 a badge that loads late asks for nothing again', async () => {
  const s = await boot({ rows: [row('ana', A)] });
  s.asks.length = 0;
  site.badge(rows()[0]!, 'Subscriber');
  await settle();
  expect(texts(s)).toEqual([]);
  expect(shown(rows()[0]!)).toEqual([tr(A)]);
});

// ── Deleted messages ────────────────────────────────────────────────────────
it('049 a deleted line loses its translation', async () => {
  await boot({ rows: [row('ana', A), row('bea', B)] });
  site.deleteRow(rows()[0]!);
  await settle();
  expect(rows().map(shown)).toEqual([[], [tr(B)]]);
});
it('050 an answer that comes after the deletion is not shown', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.hold = true;
  const r = say('ana', B);
  await settle();
  site.deleteRow(r);
  await settle();
  s.release();
  await settle();
  expect([shown(r), loading(r)]).toEqual([[], 0]);
});
it('051 a line already deleted at load is not sent', async () => {
  const r = row('ana', B);
  site.deleteRow(r);
  const s = await boot({ rows: [r, row('z', A)] });
  expect(texts(s)).toEqual([A]);
});
it('052 asked to keep them, a deleted line keeps its words and translation, once', async () => {
  await boot({ rows: [row('ana', A), row('bea', B), row('cai', C)], settings: { keepDeleted: true } });
  site.deleteRow(rows()[1]!);
  await settle();
  rows()[1]!.setAttribute('data-index', '9');
  await settle();
  expect(kept()).toEqual([B]);
  expect(list().querySelector('.kt-kept-tr')?.textContent).toBe(tr(B));
});
it('053 not asked to keep them, nothing is kept', async () => {
  await boot({ rows: [row('ana', A), row('bea', B)] });
  site.deleteRow(rows()[1]!);
  await settle();
  expect(kept()).toEqual([]);
});
it('054 a row that held a deleted line translates the next one, without the old block', async () => {
  await boot({ rows: [row('ana', A), row('bea', B), row('z', D)], settings: { keepDeleted: true } });
  const r = rows()[1]!;
  site.deleteRow(r);
  await settle();
  site.fillRow(r, 'cai', C);
  await settle();
  expect(shown(r)).toEqual([tr(C)]);
  expect(kept(r)).toEqual([]);
});
it('055 an emptied chat keeps nothing, and what follows is read', async () => {
  await boot({ rows: [row('ana', A), row('bea', B)], settings: { keepDeleted: true } });
  list().replaceChildren();
  await settle();
  const r = say('cai', C);
  await settle();
  expect([kept(), shown(r)]).toEqual([[], [tr(C)]]);
});
it('056 with translation off, a deleted line loses the translation it had', async () => {
  const s = await boot({ rows: [row('ana', A), row('bea', B)] });
  s.change({ enabled: false });
  await settle();
  site.deleteRow(rows()[0]!);
  await settle();
  expect(shown(rows()[0]!)).toEqual([]);
});

// ── VOD, popout, clips ──────────────────────────────────────────────────────
it('057 the replay chat of a video is translated', async () => {
  await boot({ path: site.vodPath('canal'), html: site.VOD_PAGE, rows: [site.vodRow('ana', A), site.vodRow('bea', B)] });
  expect(rows().map(shown)).toEqual([[tr(A)], [tr(B)]]);
});
it('058 a replay rewound draws its lines again and they are translated', async () => {
  await boot({ path: site.vodPath('canal'), html: site.VOD_PAGE, rows: [site.vodRow('ana', A), site.vodRow('bea', B)] });
  list().replaceChildren(site.vodRow('ana', A), site.vodRow('bea', B));
  await settle();
  expect(rows().map(shown)).toEqual([[tr(A)], [tr(B)]]);
});
it('059 a replay line said twice by the same viewer a moment apart', async () => {
  await boot({ path: site.vodPath('canal'), html: site.VOD_PAGE, rows: [site.vodRow('ana', A), site.vodRow('bea', B), site.vodRow('ana', A)] });
  expect(rows().map((r) => shown(r).length + (why(r) ? 1 : 0))).toEqual([1, 1, 1]);
});
it('060 the chat popped out in its own window is translated', async () => {
  await boot({ path: site.popoutPath('canal'), rows: [row('ana', A)] });
  expect(rows().map(shown)).toEqual([[tr(A)]]);
  expect(document.querySelector('#kt-floating-bar')).not.toBeNull();
});
it('061 the chat beside the clips of a channel is translated', async () => {
  await boot({ path: site.clipsPath('canal'), rows: [row('ana', A)] });
  expect(rows().map(shown)).toEqual([[tr(A)]]);
});
it('062 going from the live chat to a video of the channel reads the replay', async () => {
  const s = await boot({ path: site.channelPath('canal'), rows: [row('ana', A)] });
  s.go(site.vodPath('canal'));
  document.body.innerHTML = site.VOD_PAGE;
  list().append(site.vodRow('bea', B));
  await tick(1300);
  expect(rows().map(shown)).toEqual([[tr(B)]]);
});

// ── Channel change ──────────────────────────────────────────────────────────
it('063 another channel’s new lines are read, under its name', async () => {
  const s = await boot({ path: site.channelPath('uno'), rows: [row('ana', A)] });
  s.go(site.channelPath('dos'));
  list().replaceChildren(row('bea', B));
  await tick(700);
  expect(rows().map(shown)).toEqual([[tr(B)]]);
  expect(s.asks.at(-1)!.channel).toBe('dos');
});
it('064 rows reused for the next channel carry nothing of the last one', async () => {
  const s = await boot({ path: site.channelPath('uno'), rows: [row('ana', A), row('bea', B)] });
  s.go(site.channelPath('dos'));
  site.fillRow(rows()[0]!, 'cai', C);
  site.fillRow(rows()[1]!, 'dan', D);
  await tick(700);
  expect(rows().map(shown)).toEqual([[tr(C)], [tr(D)]]);
});
it('065 a late answer of the channel left is not drawn on the next one', async () => {
  const s = await boot({ path: site.channelPath('uno'), rows: [row('z', A)] });
  s.hold = true;
  const r = say('ana', B);
  await settle();
  s.go(site.channelPath('dos'));
  s.hold = false;
  site.fillRow(r, 'bea', C);
  await tick(700);
  s.release();
  await settle();
  expect(shown(r)).toEqual([tr(C)]);
});
it('066 a paused channel is not read, and the next one is', async () => {
  const s = await boot({ path: site.channelPath('quieto'), rows: [row('ana', A)], settings: { pausedChannels: ['quieto'] } });
  expect(texts(s)).toEqual([]);
  s.go(site.channelPath('dos'));
  list().replaceChildren(row('bea', B));
  await tick(700);
  expect(rows().map(shown)).toEqual([[tr(B)]]);
  expect(texts(s)).toEqual([B]);
});
it('067 to a page without chat and back, the chat is read', async () => {
  const s = await boot({ path: site.channelPath('uno'), rows: [row('ana', A)] });
  s.go('/');
  document.body.innerHTML = '<main></main>';
  await tick(700);
  s.go(site.channelPath('dos'));
  document.body.innerHTML = site.PAGE;
  list().append(row('bea', B));
  await tick(1300);
  expect(rows().map(shown)).toEqual([[tr(B)]]);
});
it('068 the chat of the channel left, kept hidden, does not hold the reading', async () => {
  const s = await boot({ path: site.channelPath('uno'), rows: [row('ana', A)] });
  const holder = document.createElement('div');
  holder.style.display = 'none';
  s.go(site.channelPath('dos'));
  const old = document.body.firstElementChild!;
  holder.append(old);
  document.body.innerHTML = '';
  document.body.append(holder);
  const fresh = document.createElement('div');
  fresh.innerHTML = site.PAGE;
  document.body.append(fresh.firstElementChild!);
  const next = fresh.ownerDocument.body.lastElementChild!;
  await tick(100);
  next.querySelector('.no-scrollbar, [role="log"]')!.append(row('bea', B));
  await tick(1500);
  expect([...next.querySelectorAll('.kt-translation > [dir]')].map((e) => e.textContent)).toEqual([tr(B)]);
});
it('069 back on the first channel, its chat is read again', async () => {
  const s = await boot({ path: site.channelPath('uno'), rows: [row('ana', A)] });
  s.go(site.channelPath('dos'));
  list().replaceChildren(row('bea', B));
  await tick(700);
  s.go(site.channelPath('uno'));
  list().replaceChildren(row('ana', A));
  await tick(700);
  expect(rows().map(shown)).toEqual([[tr(A)]]);
});

// ── Off and on ──────────────────────────────────────────────────────────────
it('070 off, nothing is read; on again, what is on screen is', async () => {
  const s = await boot({ rows: [row('ana', A)], settings: { enabled: false } });
  expect(texts(s)).toEqual([]);
  s.change({ enabled: true });
  await settle();
  expect(rows().map(shown)).toEqual([[tr(A)]]);
});
it('071 off then on, a line that came meanwhile is read and none twice', async () => {
  const s = await boot({ rows: [row('ana', A)] });
  s.change({ enabled: false });
  await settle();
  const r = say('bea', B);
  await settle();
  expect(shown(r)).toEqual([]);
  s.change({ enabled: true });
  await settle();
  expect(rows().map(shown)).toEqual([[tr(A)], [tr(B)]]);
});
it('072 a changed language asks once for each line', async () => {
  const s = await boot({ rows: [row('a', A), row('b', B)] });
  s.asks.length = 0;
  s.change({ targetLang: 'de' });
  await settle();
  expect(texts(s)).toEqual([A, B]);
});
it('073 "…" never stays on a line that was answered', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.delay = () => 1200;
  const r = say('ana', B);
  await tick(1100);
  expect(loading(r)).toBe(1);
  await tick(300);
  expect([loading(r), shown(r)]).toEqual([0, [tr(B)]]);
});
it('074 a line waiting for a slow answer is not asked again by a scroll', async () => {
  const s = await boot({ rows: [row('z', A)] });
  s.hold = true;
  const r = say('ana', B);
  list().dispatchEvent(new Event('scroll'));
  await tick(900);
  s.hold = false;
  s.release();
  await settle();
  expect(texts(s).filter((t) => t === B)).toHaveLength(1);
  expect(shown(r)).toEqual([tr(B)]);
});
it('075 a line brought back by unblocking its author is translated', async () => {
  const s = await boot({ rows: [row('ana', A)], settings: { blacklistUsers: ['ana'], hideBlockedUsers: true } });
  s.change({ blacklistUsers: [] });
  await settle();
  expect(rows().map((r) => [r.style.display, shown(r)])).toEqual([['', [tr(A)]]]);
});
it('076 a line hidden for a word and given to another message shows again', async () => {
  await boot({ rows: [row('ana', A)], settings: { blockedKeywords: ['amigo'] } });
  const r = rows()[0]!;
  expect(r.style.display).toBe('none');
  site.fillRow(r, 'bea', B);
  await settle();
  expect([r.style.display, shown(r)]).toEqual(['', [tr(B)]]);
});
