/**
 * Does the live Kick chat still answer to our selectors?
 *
 * Kick rebuilds its page without notice and the first to know used to be a
 * reader (2026-12-17). This opens a few busy live channels signed out, runs the
 * real `src/content/selectors.ts` in the page, and fails when a channel that
 * list gives no container, or no row with an author and a text.
 *
 *   node test/e2e/kick-drift.mjs
 *
 * Exit 0 = at least one channel read. Exit 1 = drift, none readable. Exit 2 = Kick served no channel
 * or no page (challenge, outage): nothing was measured, so nothing is claimed.
 * No channel name is printed: CI logs are public.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

import { chromium } from './playwright.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const WANTED = 3;

const { outputFiles } = await build({
  entryPoints: [path.resolve(HERE, '../../src/content/selectors.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'KT',
  write: false,
});
// The red witness: with KT_WITNESS=1 no row can match, so the probe must fail.
const code = process.env.KT_WITNESS
  ? outputFiles[0].text.replaceAll('data-index', 'data-gone')
  : outputFiles[0].text;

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

const slugs = await page.evaluate(async (n) => {
  const r = await fetch('/stream/livestreams/en?page=1&limit=24&sort=desc');
  if (!r.ok) return [];
  const { data = [] } = await r.json();
  return data.map((s) => s.channel?.slug).filter(Boolean).slice(0, n);
}, WANTED);
if (!slugs.length) await stop(2, 'not measured: no live channel listed');

let read = 0;
let drift = 0;
for (const [i, slug] of slugs.entries()) {
  const answer = await page
    .goto(`https://kick.com/${slug}`, { waitUntil: 'domcontentloaded', timeout: 60000 })
    .catch(() => null);
  // A refused page (429, challenge) says nothing about our selectors.
  if (!answer?.ok()) {
    console.log(`channel ${i + 1}: not served, ${answer?.status() ?? 'no answer'}`);
    continue;
  }
  await page.evaluate(code + ';globalThis.KT = KT;');
  const seen = await page
    .waitForFunction(
      () => {
        const box = KT.findChatContainer();
        const rows = box ? KT.findAllRows(box).filter((r) => KT.extractMessageText(r) && KT.extractUsername(r)) : [];
        return rows.length > 0 && { rows: rows.length, composer: !!KT.findComposer() };
      },
      null,
      { timeout: 30000 },
    )
    .then((h) => h.jsonValue())
    .catch(() => null);
  if (seen) read++;
  else drift++;
  console.log(`channel ${i + 1}: ${seen ? `${seen.rows} rows, composer ${seen.composer ? 'found' : 'absent'}` : 'NO READABLE ROW'}`);
}
// One quiet or closed chat is not a redesign: every channel must be unreadable.
await stop(read ? 0 : drift ? 1 : 2, `${read} read, ${drift} unreadable`);
