/**
 * Does the live Kick chat still answer to our selectors?
 *
 * Kick rebuilds its page without notice and the first to know used to be a
 * reader (2026-12-17). This opens a few busy live channels signed out, runs the
 * real `src/content/selectors.ts` in the page, and fails when none of them gives
 * readable messages (author and text on a fifth of the rows), a message box or its send button.
 *
 *   node test/e2e/kick-drift.mjs
 *
 * Exit 0 = read. Exit 1 = drift. Exit 2 = Kick served too little to tell
 * (challenge, 429, outage): nothing was measured, so nothing is claimed.
 * No channel name is printed: CI logs are public.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

import { chromium } from './playwright.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WANTED = 3;
const MIN_ROWS = 5;
// Share of the mounted rows with an author and a text. Event and emote rows have no
// text: 6 channels gave 7 to 83 % on 2026-12-24, so one low channel is normal and
// only all of them under 20 % is drift.
const MIN_SHARE = 0.2;

const { outputFiles } = await build({
  entryPoints: [path.resolve(HERE, '../../src/content/selectors.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'KT',
  write: false,
});
// Red witnesses: KT_WITNESS=rows breaks the row selector, KT_WITNESS=box the message
// box ones, KT_WITNESS=send the send button. The probe must exit 1 on each.
const BROKEN = {
  rows: (js) => js.replaceAll('data-index', 'data-gone'),
  box: (js) => js.replaceAll('contenteditable', 'data-gone').replaceAll('chat-input', 'gone'),
  send: (js) => js.replaceAll('send-message-button', 'gone'),
};
const code = (BROKEN[process.env.KT_WITNESS] ?? ((js) => js))(outputFiles[0].text);

const browser = await chromium.launch({ headless: true });
const stop = async (exit, line) => {
  console.log(line);
  await browser.close();
  process.exit(exit);
};

const page = await browser.newPage({ viewport: { width: 1500, height: 950 } });
const served = await page
  .goto('https://kick.com/browse', { waitUntil: 'domcontentloaded', timeout: 60000 })
  .catch(() => null);
if (!served?.ok()) await stop(2, `not measured: /browse answered ${served?.status() ?? 'nothing'}`);

const slugs = await page
  .evaluate(async (n) => {
    const r = await fetch('/stream/livestreams/en?page=1&limit=24&sort=desc');
    const { data = [] } = await r.json();
    return data.map((s) => s.channel?.slug).filter(Boolean).slice(0, n);
  }, WANTED)
  .catch(() => []);
if (!slugs.length) await stop(2, 'not measured: no live channel listed');

/** One channel: { rows, readable, composer }, or why it could not be measured. */
async function measure(slug) {
  const answer = await page.goto(`https://kick.com/${slug}`, {
    waitUntil: 'domcontentloaded',
    timeout: 60000,
  });
  // A refused page (429, challenge) says nothing about our selectors.
  if (!answer?.ok()) throw new Error(`answered ${answer?.status() ?? 'nothing'}`);
  let seen = { rows: 0, readable: 0, composer: false, send: false };
  for (let s = 0; s < 20; s++) {
    await page.waitForTimeout(1000);
    // Injected at each reading: a reload of the page would drop it.
    seen = await page.evaluate(`${code};(() => {
      const box = KT.findChatContainer();
      const rows = box ? KT.findAllRows(box) : [];
      return {
        rows: rows.length,
        readable: rows.filter((r) => KT.extractMessageText(r) && KT.extractUsername(r)).length,
        composer: !!KT.findComposer(),
        send: !!document.querySelector(KT.SEND_BUTTON),
      };
    })()`);
    if (seen.rows >= MIN_ROWS && seen.readable / seen.rows >= MIN_SHARE && seen.composer && seen.send) break;
  }
  return seen;
}

const measured = [];
for (const [i, slug] of slugs.entries()) {
  try {
    const m = await measure(slug);
    measured.push(m);
    console.log(`channel ${i + 1}: ${m.readable} of ${m.rows} rows readable, composer ${m.composer ? 'found' : 'absent'}, send button ${m.send ? 'found' : 'absent'}`);
  } catch (e) {
    // The error's first line can hold the address: only its type or status is printed.
    console.log(`channel ${i + 1}: not measured, ${/^answered/.test(e.message) ? e.message : e.name}`);
  }
}

// One quiet or closed chat is not a redesign: two channels must be measured, and
// a fault counts only when every one of them shows it.
if (measured.length < 2) await stop(2, `not measured: ${measured.length} channel(s) served`);
const chat = measured.some((m) => m.rows > 0 && m.readable / m.rows >= MIN_SHARE);
const composer = measured.some((m) => m.composer);
const send = measured.some((m) => m.send);
await stop(
  chat && composer && send ? 0 : 1,
  `${measured.length} measured: chat ${chat ? 'read' : 'UNREADABLE'}, message box ${composer ? 'found' : 'MISSING'}, send button ${send ? 'found' : 'MISSING'}`,
);
