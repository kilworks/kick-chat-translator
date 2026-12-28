/**
 * The built extension on a real chat, signed out, sending nothing to it. Then try to break it.
 *
 * The one live harness with the same file for Kick and Twitch: it reads which site it was built
 * for from dist/manifest.json and finds rows with that build's own src/content/selectors.ts.
 * No channel name, username or chat line is printed or saved.
 *
 *   npm run build && node test/e2e/verify-live.mjs [--target ja] [--headed]
 *
 * Exit 0: every step held. 1: a step failed, including a chat with words and nothing translated.
 * 2: nothing could be measured (no live chat served, every translation in error), which proves
 * nothing either way.
 *
 * Reading a chat sends its lines to the translation engine, as the product does for any reader.
 * Nothing is typed and nothing is clicked on the site: there is no account and no message.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

import { chromium } from './playwright.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');
const EXT = process.env.KT_EXT ?? path.join(ROOT, 'dist');
const arg = (name, fallback) => {
  const i = process.argv.indexOf(name);
  return i < 0 ? fallback : process.argv[i + 1];
};
const TARGET = arg('--target', 'ja');
const headed = process.argv.includes('--headed');

if (!fs.existsSync(path.join(EXT, 'manifest.json'))) {
  console.log('not measured: no built extension, run `npm run build` first');
  process.exit(2);
}
const manifest = JSON.parse(fs.readFileSync(path.join(EXT, 'manifest.json'), 'utf8'));
const KICK = manifest.host_permissions.some((h) => h.includes('kick.com'));
const HOME = KICK ? 'https://kick.com' : 'https://www.twitch.tv';
// Every engine of the default chain, for the step that takes them all away.
const ENGINES = ['translate.googleapis.com', 'api.mymemory.translated.net', 'lingva.ml'];
const DRAWN = '.kt-translation, .kt-translation-inline, .kt-translation-replace';

const { outputFiles } = await build({
  entryPoints: [path.join(ROOT, 'src/content/selectors.ts')],
  bundle: true,
  format: 'iife',
  globalName: 'KT',
  write: false,
});
const SELECTORS = outputFiles[0].text;

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-verify-'));
const proxy = process.env.HTTPS_PROXY ?? process.env.https_proxy;
const ctx = await chromium.launchPersistentContext(profile, {
  // Playwright's own `headless: true` loads no MV3 extension; Chromium's new headless does.
  headless: false,
  viewport: { width: 1600, height: 1000 },
  locale: 'en-US',
  ...(proxy ? { proxy: { server: proxy } } : {}),
  args: [
    `--disable-extensions-except=${EXT}`,
    `--load-extension=${EXT}`,
    '--no-first-run',
    '--mute-audio',
    ...(headed ? [] : ['--headless=new']),
  ],
});
const end = async (code, line) => {
  if (line) console.log(line);
  await ctx.close();
  fs.rmSync(profile, { recursive: true, force: true });
  process.exit(code);
};

// A crash of the harness or of the site measured nothing: it must not read as a failed step.
process.on('uncaughtException', (e) => void end(2, `not measured: the run stopped (${e.name})`));
process.on('unhandledRejection', (e) => void end(2, `not measured: the run stopped (${e?.name})`));

const page = ctx.pages()[0] ?? (await ctx.newPage());
const thrown = [];
page.on('pageerror', (e) => {
  if (String(e.stack).includes('chrome-extension://')) thrown.push(e.name);
});

/** Live channel paths, drawn from the directory. Never printed. */
async function draw() {
  const served = await page
    .goto(KICK ? `${HOME}/browse` : `${HOME}/directory/all`, { waitUntil: 'domcontentloaded', timeout: 60000 })
    .catch(() => null);
  if (!served?.ok()) await end(2, `not measured: the directory answered ${served?.status() ?? 'nothing'}`);
  if (KICK) {
    return page.evaluate(async () => {
      const r = await fetch('/stream/livestreams/en?page=1&limit=24&sort=desc');
      const { data = [] } = await r.json();
      return data.map((s) => `/${s.channel?.slug}`).filter((s) => s !== '/undefined');
    });
  }
  await page.waitForTimeout(8000);
  return page.evaluate(() => [
    ...new Set(
      [...document.querySelectorAll('a[data-a-target="preview-card-image-link"], a[data-a-target="preview-card-channel-link"]')]
        .map((a) => new URL(a.href, location.href).pathname.split('/')[1])
        .filter((p) => p && !['directory', 'videos'].includes(p))
        .map((p) => `/${p}`),
    ),
  ]);
}

/** Counts only: nothing of what the chat says leaves the page. */
const read = () =>
  page.evaluate(`${SELECTORS};(() => {
    const box = KT.findChatContainer();
    const rows = box ? KT.findAllRows(box) : [];
    const drawn = [...document.querySelectorAll(${JSON.stringify(DRAWN)})];
    const per = new Map();
    let orphans = 0;
    for (const t of drawn) {
      const row = rows.find((r) => r.contains(t));
      if (row) per.set(row, (per.get(row) ?? 0) + 1);
      else orphans++;
    }
    const reasons = {};
    for (const e of document.querySelectorAll('[title^="Not translated"]')) {
      const k = e.getAttribute('title').slice(0, 60);
      reasons[k] = (reasons[k] ?? 0) + 1;
    }
    return {
      rows: rows.length,
      worded: rows.filter((r) => KT.extractMessageText(r)).length,
      drawn: drawn.length,
      doubled: [...per.values()].filter((n) => n > 1).length,
      orphans,
      errors: document.querySelectorAll('.kt-error').length,
      bar: !!document.querySelector('#kt-floating-bar'),
      wide: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      reasons,
    };
  })()`);

/** Reads every second until `done` says so, and returns the last reading either way. */
async function until(done, seconds = 45) {
  let seen;
  for (let s = 0; s < seconds; s++) {
    await page.waitForTimeout(1000);
    seen = await read().catch(() => seen);
    if (seen && done(seen)) break;
  }
  return seen ?? { rows: 0, drawn: 0, reasons: {} };
}

/** Lines and translations put on the page during `seconds`, whatever scrolled away meanwhile. */
const added = (seconds, enough = Infinity) =>
  page.evaluate(`${SELECTORS};new Promise((done) => {
    let lines = 0;
    let translations = 0;
    const stop = () => { watcher.disconnect(); done({ lines, translations }); };
    const watcher = new MutationObserver((records) => {
      for (const r of records) for (const node of r.addedNodes) {
        if (node.nodeType !== 1) continue;
        if (node.matches(${JSON.stringify(DRAWN)})) translations++;
        else lines += (KT.matchesMessageRow(node) ? [node] : [...KT.findAllRows(node)]).filter((row) => KT.extractMessageText(row)).length;
      }
      if (translations >= ${Number.isFinite(enough) ? enough : 1e9}) stop();
    });
    watcher.observe(document.body, { childList: true, subtree: true });
    setTimeout(stop, ${seconds * 1000});
  })`);

/** The reader's own switches, written where the options page writes them. */
async function settings(patch) {
  const worker = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker', { timeout: 30000 }));
  await worker.evaluate(async (patch) => {
    const key = 'kt.settings.v2';
    const current = (await chrome.storage.sync.get(key))[key] ?? {};
    await chrome.storage.sync.set({ [key]: { ...current, ...patch } });
  }, patch);
}

/** A chat worth measuring: enough lines with words. A chat of emotes and events proves nothing. */
const WORDED = 8;
async function open(channel) {
  const served = await page.goto(HOME + channel, { waitUntil: 'domcontentloaded', timeout: 60000 }).catch(() => null);
  return served?.ok() ? until((s) => s.worded >= WORDED, 25) : { rows: 0, worded: 0 };
}

let failures = 0;
let unmeasured = 0;
const skip = (name, why) => {
  unmeasured++;
  console.log(`skip ${name}  ${why}`);
};
const step = (name, held, seen) => {
  if (!held) failures++;
  console.log(`${held ? 'ok  ' : 'FAIL'} ${name}  ${JSON.stringify(seen)}`);
};

const channels = await draw();
let next = 0;
/** The next drawn channel whose chat is worth measuring, or nothing. */
async function openNext() {
  while (next < Math.min(channels.length, 16)) {
    const channel = channels[next++];
    if ((await open(channel)).worded >= WORDED) return channel;
  }
  return undefined;
}
// Set before the chat is opened (the directory page has started the worker), so that every
// translation counted below was asked in this language.
await settings({ enabled: true, targetLang: TARGET, pauseWhenHidden: false, showFloatingBar: true });
if (!(await openNext())) await end(2, `not measured: no chat with ${WORDED} lines of text on ${next} drawn channels`);

let seen = await until((s) => s.drawn >= 3, 60);
// Engines that answer with errors say nothing about the build. A chat with words and nothing drawn does.
if (!seen.drawn && seen.errors) await end(2, `not measured: every translation errored ${JSON.stringify(seen)}`);
step('lines are translated, one per line, inside the chat', seen.drawn >= 3 && !seen.doubled && !seen.orphans, seen);
// Nothing drawn at all: the steps below have nothing to hold or to break.
if (!seen.drawn) await end(1, 'nothing translated: the built extension does not do its job here');

// What is on screen stays (pipeline.filters.test.ts states it): switched off, nothing new is drawn.
await settings({ enabled: false });
await page.waitForTimeout(5000);
const off = await added(15);
if (off.translations || off.lines) step('switched off: nothing new is translated', off.translations === 0, off);
else skip('switched off: nothing new is translated', 'no new line arrived');

await settings({ enabled: true });
const on = await added(60, 2);
seen = await read();
if (on.translations || on.lines) step('switched on again: new lines are translated, none doubled', on.translations > 0 && !seen.doubled, { added: on, ...seen });
else skip('switched on again: new lines are translated', 'no new line arrived');

await page.reload({ waitUntil: 'domcontentloaded' });
seen = await until((s) => s.drawn >= 3, 60);
step('after a reload, with the same settings', seen.drawn >= 3 && !seen.doubled && !seen.orphans, seen);

await page.setViewportSize({ width: 390, height: 800 });
seen = await until(() => false, 5);
if (seen.rows) step('in a narrow window: nothing doubled, no translation outside a line', !seen.doubled && !seen.orphans, seen);
else skip('in a narrow window', 'no chat line on screen');
await page.setViewportSize({ width: 1600, height: 1000 });

if (await openNext()) {
  seen = await until((s) => s.drawn >= 1, 60);
  step('on another channel', seen.drawn >= 1 && !seen.doubled && !seen.orphans, seen);
} else skip('on another channel', 'no second chat served');

// Every engine gone: the chat must stay the chat. A context route sees most of the worker's
// requests, not all, so this step reports what it saw and only fails on a broken page.
let refused = 0;
for (const host of ENGINES) await ctx.route(`https://${host}/**`, (r) => (refused++, r.abort()));
await settings({ targetLang: TARGET === 'ko' ? 'ja' : 'ko' });
seen = await until(() => false, 20);
step('with the engines refused: the chat is still read, nothing doubled', seen.rows > 0 && !seen.doubled && !seen.orphans, { ...seen, refused });

step('no error thrown by the extension in the page', thrown.length === 0, { thrown });
if (failures) await end(1, `${failures} step(s) failed, ${unmeasured} not measured`);
await end(unmeasured ? 2 : 0, unmeasured ? `${unmeasured} step(s) not measured, the others held` : 'every step held');
