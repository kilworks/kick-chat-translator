/**
 * Typing in the options page of the real built extension: what is typed just before the tab is
 * closed is kept (a list, the MyMemory email, the Lingva address, a number, only when valid), a list typed in
 * before the settings are read does not replace the saved one, and a DeepL key typed fast keeps
 * every character.
 *
 * Unit tests hold both with a fake worker. What only a browser can say: a message sent while the
 * page closes does reach the worker, and the real answers come back in the middle of the typing.
 *
 *   UX_KIT=C:/chemin/vers/ux-ui-agent-skills node test/e2e/options-typing.mjs
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from './playwright.mjs';

const EXT = process.env.KT_EXT ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist');
const KEY = '01234567-89ab-cdef-0123-456789abcdef:fx';
const ROUNDS = 5;

const results = [];
const check = (name, ok) => {
  results.push(ok);
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}`);
};

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-typing-'));
const ctx = await chromium.launchPersistentContext(profile, {
  headless: false,
  viewport: { width: 1200, height: 900 },
  args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, '--headless=new', '--host-resolver-rules=MAP * ~NOTFOUND', '--no-first-run', '--no-default-browser-check'],
});
try {
  await ctx.route(/^https?:/, (r) => r.abort());
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker', { timeout: 20000 }));
  const id = new URL(sw.url()).host;
  const open = async (hash) => {
    const page = await ctx.newPage();
    await page.goto(`chrome-extension://${id}/src/options/index.html${hash}`);
    return page;
  };
  const reader = await open('');
  const stored = () => reader.evaluate(async () => (await chrome.runtime.sendMessage({ type: 'settings.get' })).payload);

  let kept = 0;
  for (let i = 0; i < ROUNDS; i++) {
    const page = await open('#filters');
    const field = page.locator('#kt-blocked-keywords');
    await field.waitFor({ timeout: 20000 });
    const word = `word${i}`;
    await field.press('Control+End');
    await field.pressSequentially(`\n${word}`);
    const closed = page.waitForEvent('close');
    // As a reader closes a tab, with the page's own leaving events.
    await page.close({ runBeforeUnload: true });
    await closed;
    // Past the typing pause (600 ms), so a late save counts too.
    await reader.waitForTimeout(1500);
    const { blockedKeywords } = await stored();
    if (blockedKeywords.includes(word)) kept++;
    else console.log(`  round ${i}: ${JSON.stringify(blockedKeywords)}`);
  }
  check(`a word typed just before the tab closes is kept (${kept}/${ROUNDS})`, kept === ROUNDS);

  // The page asks for the settings once to pick its language, draws, and asks again for what it shows:
  // the second answer is slow here, so the page is on screen before it knows the saved list.
  const slow = await ctx.newPage();
  await slow.addInitScript(() => {
    const now = chrome.runtime.sendMessage.bind(chrome.runtime);
    let asked = 0;
    chrome.runtime.sendMessage = (m, cb) => (m.type === 'settings.get' && asked++ > 0 ? void setTimeout(() => now(m, cb), 2000) : now(m, cb));
  });
  const before = (await stored()).blockedKeywords;
  if (before.length === 0) {
    before.push('kept');
    await reader.evaluate((blockedKeywords) => chrome.runtime.sendMessage({ type: 'settings.set', payload: { blockedKeywords } }), before);
  }
  await slow.goto(`chrome-extension://${id}/src/options/index.html#filters`);
  const early = slow.locator('#kt-blocked-keywords');
  await slow.locator('[role="tab"]').first().waitFor({ timeout: 20000 });
  const tooEarly = await early.isVisible();
  if (tooEarly) await early.pressSequentially('early');
  console.log(`  the list could be typed in before it was read: ${tooEarly}`);
  await slow.waitForTimeout(3500);
  const after = (await stored()).blockedKeywords;
  check(`a list typed in too early does not replace the saved one (${JSON.stringify(before)} then ${JSON.stringify(after)})`, before.every((w) => after.includes(w)));
  const shown = await early.inputValue();
  check('the saved list shows once it is read', before.every((w) => shown.includes(w)));
  await slow.close();

  await reader.evaluate(() => chrome.runtime.sendMessage({ type: 'settings.set', payload: { providerOrder: ['google', 'deepl', 'mymemory', 'lingva'] } }));
  const leave = async (selector, text, setting, tab = '#providers') => {
    const page = await open(tab);
    const field = page.locator(selector).first();
    await field.waitFor({ timeout: 20000 });
    // The saved value is in: typing starts from it, not from an empty field about to change.
    await page.waitForTimeout(500);
    await field.press('Control+A');
    await field.pressSequentially(text);
    const closed = page.waitForEvent('close');
    await page.close({ runBeforeUnload: true });
    await closed;
    await reader.waitForTimeout(700);
    return (await stored())[setting];
  };
  for (const [name, selector, setting, good, bad] of [
    ['MyMemory email', 'input[type="email"]', 'myMemoryEmail', 'name@example.com', 'other@'],
    ['Lingva address', 'input[type="url"]', 'lingvaInstance', 'https://lingva.example.com', 'lingva.example'],
  ]) {
    const kept1 = await leave(selector, good, setting);
    check(`a ${name} typed just before the tab closes is kept (${JSON.stringify(kept1)})`, kept1 === good);
    const kept2 = await leave(selector, bad, setting);
    check(`an unfinished ${name} is not saved over the good one (${JSON.stringify(kept2)})`, kept2 === kept1);
  }

  const number = (typed, setting, tab) => leave('input[type="number"]', String(typed), setting, tab);
  const length = await number(7, 'minTextLength', '#filters');
  check(`a minimum message length typed just before the tab closes is kept (${length})`, length === 7);
  const size = await number(18000, 'cacheMaxEntries', '#advanced');
  check(`a cache size typed just before the tab closes is kept (${size})`, size === 18000);
  // The worker would take 30000: only the page knows its field stops at 20000.
  const tooBig = await number(30000, 'cacheMaxEntries', '#advanced');
  check(`a cache size out of range is not saved (${tooBig})`, tooBig === size);
  // 19000 half typed: saved, it would delete most of the cache.
  const half = await number(190, 'cacheMaxEntries', '#advanced');
  check(`a cache size half typed does not empty the cache (${half})`, half === size);

  let whole = 0;
  for (let i = 0; i < 2; i++) {
    const page = await open('#providers');
    const field = page.locator('input.font-mono').first();
    await field.waitFor({ timeout: 20000 });
    await field.fill('');
    await page.waitForTimeout(500);
    await field.pressSequentially(KEY, { delay: 5 });
    await page.waitForTimeout(1500);
    const shown = await field.inputValue();
    const { deeplApiKey } = await stored();
    if (shown === KEY && deeplApiKey === KEY) whole++;
    else console.log(`  round ${i}: ${KEY.length} typed, ${shown.length} shown, ${deeplApiKey.length} saved`);
    await page.close();
  }
  check(`a DeepL key typed fast keeps every character (${whole}/2)`, whole === 2);
} finally {
  await ctx.close();
  fs.rmSync(profile, { recursive: true, force: true });
}
process.exit(results.every(Boolean) ? 0 : 1);
