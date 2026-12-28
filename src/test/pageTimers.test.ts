import { expect, it } from 'vitest';
import { trackTimers } from './pageTimers';

const wait = (ms: number): Promise<void> => new Promise((done) => setTimeout(done, ms));

it('stops the timers still running when the page closes', async () => {
  const own = { setTimeout: globalThis.setTimeout, setInterval: globalThis.setInterval };
  const page = { ...own };
  const close = trackTimers(page);
  const ran: string[] = [];
  page.setTimeout((word: string) => ran.push(word), 1, 'before');
  await wait(20);
  expect(ran, 'an open page keeps its timers and their arguments').toEqual(['before']);

  page.setTimeout(() => ran.push('timeout'), 10);
  page.setInterval(() => ran.push('interval'), 10);
  close();
  await wait(40);
  expect(ran).toEqual(['before']);
  expect(page, 'what runs after the page has the real timers').toEqual(own);
});
