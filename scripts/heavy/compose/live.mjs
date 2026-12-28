/**
 * The writing side on real live channels, signed out. Nothing can be sent: no plain Enter is ever
 * pressed, any Enter that gets past the extension is stopped before the site sees it, and the send
 * requests of both sites are blocked. Channel names go to the log in OUT only, never to the tree.
 *
 *   node scripts/heavy/compose/live.mjs <kick|twitch> <chrome|firefox>
 *
 * EXT (built extension), OUT (folder for logs), TOOLS (node_modules holding playwright or
 * puppeteer-core), FIREFOX (path of a Firefox binary), CHANNELS (5), MINUTES (10), PAGES (3).
 */
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const [site, engine] = process.argv.slice(2);
const EXT = process.env.EXT;
const OUT = process.env.OUT;
const CHANNELS = Number(process.env.CHANNELS ?? 5);
const MINUTES = Number(process.env.MINUTES ?? 10);
const PAGES = Number(process.env.PAGES ?? 3);
mkdirSync(OUT, { recursive: true });
const require = createRequire(join(process.env.TOOLS ?? process.cwd(), 'x.js'));
const LOG = join(OUT, `${site}-${engine}.jsonl`);
writeFileSync(LOG, '');
const log = (o) => appendFileSync(LOG, `${JSON.stringify({ t: new Date().toISOString().slice(11, 19), ...o })}\n`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const BOX = site === 'kick' ? '[data-testid="chat-input"]' : '[data-a-target="chat-input"][contenteditable="true"]';
const HOME = site === 'kick' ? 'https://kick.com/browse' : 'https://www.twitch.tv/directory/all';
const SEND_URL = /\/api\/v\d\/messages\/send|sendChatMessage/i;

/** Runs in the page before anything else: no Enter gets past here, and nothing goes out as a message. */
function guard() {
  window.__ktLeaked = [];
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Enter') return;
      const box = document.querySelector('[data-testid="chat-input"], [data-a-target="chat-input"][contenteditable="true"]');
      window.__ktLeaked.push({ ctrl: e.ctrlKey, meta: e.metaKey, code: e.keyCode, box: box?.textContent ?? '' });
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
  document.addEventListener('submit', (e) => (e.preventDefault(), e.stopImmediatePropagation()), true);
  // The extension's own notices, "every service is unavailable" among them, with their time.
  window.__ktToasts = [];
  addEventListener('DOMContentLoaded', () =>
    new MutationObserver((list) => {
      for (const m of list) for (const n of m.addedNodes) if (n.classList?.contains('kt-toast')) window.__ktToasts.push({ at: Date.now(), text: n.textContent });
    }).observe(document.body, { childList: true }),
  );
  const ws = WebSocket.prototype.send;
  WebSocket.prototype.send = function (data) {
    if (typeof data === 'string' && /^(@\S+ )?PRIVMSG/m.test(data)) return;
    return ws.call(this, data);
  };
}

async function launch() {
  if (engine === 'chrome') {
    const { chromium } = require('playwright');
    const ctx = await chromium.launchPersistentContext(join(OUT, `profile-${site}-chrome-${Date.now()}`), {
      headless: false,
      viewport: { width: 1400, height: 900 },
      locale: 'fr-FR',
      proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
      env: { ...process.env, LANGUAGE: 'fr_FR', LANG: 'fr_FR.UTF-8' },
      args: ['--headless=new', '--lang=fr', '--mute-audio', `--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`],
    });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await ctx.route(SEND_URL, (r) => r.abort());
    await ctx.addInitScript(guard);
    const worker = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker', { timeout: 30_000 }));
    // Every call the extension makes to a translator, by host and status.
    const watch = () =>
      worker
        .evaluate(() => {
          if (self.__ktNet) return self.__ktNet.splice(0);
          const net = (self.__ktNet = []);
          const real = self.fetch.bind(self);
          self.fetch = async (input, init) => {
            const url = new URL(typeof input === 'string' ? input : (input.url ?? String(input)));
            const q = url.searchParams.getAll('q').length + (typeof init?.body === 'string' ? new URLSearchParams(init.body).getAll('q').length : 0);
            try {
              const res = await real(input, init);
              net.push({ at: Date.now(), host: url.host, status: res.status, q });
              return res;
            } catch (e) {
              net.push({ at: Date.now(), host: url.host, status: 0, q });
              throw e;
            }
          };
          return [];
        })
        .catch(() => []);
    await watch();
    return {
      version: ctx.browser()?.version() ?? 'chromium',
      page: async () => ctx.newPage(),
      watch,
      close: () => ctx.close(),
    };
  }
  const puppeteer = require('puppeteer-core');
  const browser = await puppeteer.launch({
    browser: 'firefox',
    executablePath: process.env.FIREFOX,
    headless: true,
    defaultViewport: { width: 1400, height: 900 },
    env: { ...process.env, LANGUAGE: 'fr_FR', LANG: 'fr_FR.UTF-8' },
    extraPrefsFirefox: { 'intl.accept_languages': 'fr-FR,fr', 'intl.locale.requested': 'fr', 'media.volume_scale': '0.0' },
    protocolTimeout: 120_000,
  });
  await browser.installExtension(EXT);
  await sleep(3_000);
  return {
    version: await browser.version(),
    page: async () => {
      // A window each: Firefox slows a tab in the background to a crawl.
      const page = await browser.newPage({ type: 'window' });
      await page.evaluateOnNewDocument(guard);
      await page.setRequestInterception(true);
      page.on('request', (r) => void (SEND_URL.test(r.url()) ? r.abort() : r.continue()).catch(() => {}));
      return page;
    },
    watch: async () => [],
    close: () => browser.close(),
  };
}

async function chord(page, mods, key) {
  for (const m of mods) await page.keyboard.down(m);
  await page.keyboard.press(key);
  for (const m of [...mods].reverse()) await page.keyboard.up(m);
}

const state = (page) =>
  page.evaluate((sel) => {
    const panel = document.getElementById('kt-compose-bar');
    const boxes = [...document.querySelectorAll(sel)];
    const box = boxes.find((b) => b.getBoundingClientRect().height > 0) ?? boxes[0];
    let text = '';
    const emotes = [];
    if (box) {
      const c = box.cloneNode(true);
      for (const img of c.querySelectorAll('img[data-emote-id], img[alt]')) {
        emotes.push(img.dataset.emoteName || img.alt);
        img.replaceWith(img.dataset.emoteName || img.alt);
      }
      c.querySelectorAll('[data-slate-placeholder]').forEach((n) => n.remove());
      const lines = c.querySelectorAll('p, [data-slate-node="element"]');
      text = (lines.length ? [...lines].map((l) => l.textContent).join('\n') : c.textContent).replace(/[\u200b\ufeff]/g, '').trim();
    }
    const visible = panel && panel.dataset.state !== 'hidden' && panel.getBoundingClientRect().height > 0;
    return {
      panel: panel?.dataset.state ?? 'absent',
      visible,
      preview: panel?.querySelector('.kt-compose-text')?.textContent ?? '',
      text,
      emotes,
      focused: !!box && box.contains(document.activeElement),
      toast: document.querySelector('.kt-toast')?.textContent ?? '',
      leaked: window.__ktLeaked?.splice(0) ?? [],
    };
  }, BOX);

async function waitFor(page, pred, ms = 12_000) {
  const end = Date.now() + ms;
  let s = await state(page);
  while (!pred(s) && Date.now() < end) {
    await sleep(100);
    s = await state(page);
  }
  return s;
}

async function focusBox(page) {
  // Signed out, Twitch opens its chat rules over the box on the first click.
  for (let i = 0; i < 3; i++) {
    const box = await page.$(BOX);
    if (!box) return false;
    await box.click().catch(() => {});
    await sleep(500);
    const rules = await page.$('[data-test-selector="chat-rules-ok-button"]');
    if (rules) {
      await rules.click().catch(() => {});
      await sleep(800);
      continue;
    }
    const dialog = await page.$('[role="dialog"] button[aria-label="Close"], [data-a-target="modal-close-button"]');
    if (dialog && !(await state(page)).focused) await dialog.click().catch(() => {});
    if ((await state(page)).focused) return true;
  }
  return false;
}

async function clear(page) {
  await focusBox(page);
  await chord(page, ['Control'], 'a');
  await page.keyboard.press('Backspace');
  await waitFor(page, (s) => !s.text && !s.visible, 3_000);
  // Past the preview's pause, so the emptied box is seen as such before anything is typed again.
  await sleep(450);
}

const DRAFTS = {
  fr: [
    'bonjour tout le monde, comment allez vous ce soir',
    'je viens de découvrir la chaîne et je trouve ça vraiment sympa',
    'quelle belle partie, bravo à toute l’équipe',
    'est ce que quelqu’un sait à quelle heure commence le prochain match',
    'merci beaucoup pour le direct, bonne soirée',
    'salut les amis, vous jouez à quoi après',
  ],
  en: [
    'hello everyone, how is your evening going so far',
    'i just found this channel and i really like it',
    'what a great game, well played by the whole team',
    'does anyone know when the next match starts',
  ],
};

/** One pass of everything on a page; each check writes what it saw. */
async function pass(page, ch, round, lang, lock) {
  const draft = DRAFTS[lang][round % DRAFTS[lang].length];
  const note = (check, ok, more = {}) => log({ ch, check, ok, ...(ok ? {} : more) });
  const ready = (s) => s.panel === 'ready' && s.visible;
  const typeDraft = async (text = draft) => {
    await clear(page);
    await page.keyboard.type(text, { delay: 15 });
    const at = Date.now();
    const s = await waitFor(page, ready);
    log({ ch, check: 'preview', ok: ready(s), ms: Date.now() - at, ...(ready(s) ? {} : { s }) });
    return s;
  };

  // 1. type, Tab, undo
  let s = await typeDraft();
  if (!ready(s)) return false;
  const preview = s.preview;
  log({ ch, check: 'translation', ok: true, from: draft, to: preview });
  let at = Date.now();
  await page.keyboard.press('Tab');
  s = await waitFor(page, (x) => x.text !== draft, 5_000);
  log({ ch, check: 'tab-inserts', ok: s.text === preview.trim(), ms: Date.now() - at, ...(s.text === preview.trim() ? {} : { s, preview }) });
  await sleep(2_500);
  s = await state(page);
  note('no-preview-after-insert', !s.visible, { s });
  note('no-copied-toast', !s.toast, { toast: s.toast });
  note('focus-kept', s.focused, { s });
  for (let i = 0; i < 3 && s.text !== draft; i++) {
    await chord(page, ['Control'], 'z');
    await sleep(500);
    s = await state(page);
  }
  note('undo-brings-draft-back', s.text === draft, { got: s.text, draft, inserted: preview });

  // 2. Escape keeps the draft and the caret
  s = await typeDraft();
  if (ready(s)) {
    await page.keyboard.press('Escape');
    await sleep(1_200);
    s = await state(page);
    note('escape', !s.visible && s.text === draft && s.focused, { s });
  }

  // 3. emptied: no preview left
  s = await typeDraft();
  await chord(page, ['Control'], 'a');
  await page.keyboard.press('Backspace');
  await sleep(1_500);
  s = await state(page);
  note('cleared', !s.visible && !s.text, { s });

  // 4. Ctrl+Enter, pressed twice as fast as a person does
  s = await typeDraft();
  if (ready(s)) {
    const before = s.preview.trim();
    await chord(page, ['Control'], 'Enter');
    await sleep(80);
    await chord(page, ['Control'], 'Enter');
    await sleep(1_500);
    s = await state(page);
    note('ctrl-enter-inserts', s.text === before, { s, before });
    // The second press reaching the site would send: on the translation by then, or on what was typed.
    const typed = s.leaked.filter((l) => l.box.includes(draft)).length;
    log({ ch, check: 'second-ctrl-enter', ok: !typed, reachedSite: s.leaked.length, leaked: s.leaked });
  }

  // 5. Tab, Tab
  s = await typeDraft();
  if (ready(s)) {
    const before = s.preview.trim();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await sleep(1_500);
    s = await state(page);
    note('double-tab', s.text === before, { s, before });
  }

  // 6. more typed right before Tab: never the translation of the older words
  s = await typeDraft();
  if (ready(s)) {
    const old = s.preview.trim();
    await page.keyboard.type(' et aussi à demain', { delay: 5 });
    await page.keyboard.press('Tab');
    await sleep(600);
    s = await state(page);
    note('stale-tab', s.text !== old, { s, old });
  }

  // 7. pasted
  await lock(async () => {
    await clear(page);
    // Copied with real keys: a script may not write the clipboard in Firefox.
    await page.evaluate((text) => {
      const a = document.createElement('textarea');
      a.id = 'kt-copy';
      a.value = text;
      document.body.append(a);
      a.focus();
      a.select();
    }, `${draft} https://example.com/a?b=c @some_user `);
    await chord(page, ['Control'], 'c');
    await page.evaluate(() => document.getElementById('kt-copy').remove());
    await focusBox(page);
    await chord(page, ['Control'], 'v');
  });
  s = await waitFor(page, ready);
  note('paste-preview', ready(s), { s });
  if (ready(s)) note('paste-link-and-name-kept', s.preview.includes('https://example.com/a?b=c') && s.preview.includes('@some_user'), { preview: s.preview });

  // 8. commands
  for (const command of ['/ban some_user', '!points']) {
    await clear(page);
    await page.keyboard.type(command, { delay: 15 });
    await sleep(1_500);
    s = await state(page);
    note('command-left-alone', !s.visible, { command, s });
  }

  // 9. a command that carries a sentence
  s = await typeDraft(`/me ${draft}`);
  if (ready(s)) note('me-kept', s.preview.startsWith('/me '), { preview: s.preview });

  // 10. an emote from the site's picker
  s = await typeDraft();
  if (ready(s)) {
    const opener = await page.$(site === 'kick' ? '#channel-chatroom button[aria-label*="mote" i], [data-testid="emote-picker-button"]' : '[data-a-target="emote-picker-button"]');
    if (!opener) log({ ch, check: 'picker', ok: true, skipped: 'no picker button signed out' });
    else {
      await opener.click().catch(() => {});
      await sleep(2_500);
      const emote = await page.$(site === 'kick' ? '#chat-emotes-picker-panel img[alt]' : '[data-test-selector="emote-button-clickable"], .emote-picker button[data-test-selector="emote-button-clickable"]');
      if (!emote) log({ ch, check: 'picker', ok: true, skipped: 'picker opened with no emote signed out' });
      else {
        await emote.click().catch(() => {});
        await sleep(600);
        await focusBox(page);
        await page.keyboard.press('End');
        await sleep(1_500);
        s = await state(page);
        log({ ch, check: 'picker-emote', ok: true, box: s.text, visible: s.visible, preview: s.preview });
        if (s.text !== draft && s.visible) {
          const name = s.text.replace(draft, '').trim();
          await page.keyboard.press('Tab');
          await sleep(1_200);
          const after = await state(page);
          note('emote-survives-tab', !name || after.text.includes(name), { name, after, before: s });
        }
      }
      await page.keyboard.press('Escape');
    }
  }
  // 11. a Korean word still open when Cmd+Enter is pressed (Chrome only: the input method is faked there)
  if (engine === 'chrome') {
    await clear(page);
    const cdp = await page.context().newCDPSession(page);
    await page.keyboard.type('안녕하세요 여러', { delay: 20 });
    await cdp.send('Input.imeSetComposition', { text: '분', selectionStart: 1, selectionEnd: 1 });
    s = await waitFor(page, ready);
    if (!ready(s)) log({ ch, check: 'ime-preview', ok: true, skipped: 'no preview for Korean here', s });
    else {
      await cdp.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', windowsVirtualKeyCode: 229, key: 'Enter', code: 'Enter', modifiers: 4 });
      await sleep(150);
      await cdp.send('Input.insertText', { text: '분' });
      const before = s.preview.trim();
      await sleep(1_500);
      s = await state(page);
      note('ime-cmd-enter-inserts', s.text === before, { s, before });
    }
    await cdp.detach();
  }
  await clear(page);
  return true;
}

/** Live channels of the listing, in random order. */
async function channels(page) {
  await page.goto(HOME, { waitUntil: 'domcontentloaded', timeout: 90_000 });
  await sleep(10_000);
  const links = await page.evaluate((kick) => {
    const all = [...document.querySelectorAll(kick ? 'a[href]' : 'a[data-a-target="preview-card-image-link"]')].map((a) => a.getAttribute('href'));
    const skip = /^\/(browse|categories|category|following|directory|downloads|turbo|subscriptions|settings|search|jobs|store|about|help|login|signup|privacy|terms|dashboard|clips|creator-program|community-guidelines|dmca-policy)$/i;
    return [...new Set(all.filter((h) => /^\/[A-Za-z0-9_-]{3,25}$/.test(h) && !skip.test(h)))];
  }, site === 'kick');
  return links.sort(() => Math.random() - 0.5);
}

const rows = (page) =>
  page.evaluate(() => ({
    all: document.querySelectorAll('#chatroom-messages div[data-index], .chat-line__message').length,
    last: [...document.querySelectorAll('#chatroom-messages div[data-index], .chat-line__message')].slice(-8).map((r) => r.textContent).join('|'),
    translated: [...document.querySelectorAll('.kt-translation, .kt-translation-inline')].filter((e) => !e.querySelector('.kt-loading, .kt-error')).map((e) => e.textContent).filter((t) => t && t !== '...'),
  }));

let queue = Promise.resolve();
const lock = (fn) => (queue = queue.then(fn, fn));

const browser = await launch();
log({ check: 'browser', version: browser.version });
const scout = await browser.page();
const candidates = await channels(scout);
log({ check: 'candidates', n: candidates.length });
await scout.close();

let done = 0;
let started = 0;
const seenLines = new Set();
async function runPage() {
  while (started < CHANNELS && candidates.length) {
    const slug = candidates.shift();
    const page = await browser.page();
    try {
      await page.goto(new URL(slug, HOME).href, { waitUntil: 'domcontentloaded', timeout: 90_000 });
      await sleep(15_000);
      // An active chat: new lines within half a minute.
      const first = await rows(page);
      await sleep(20_000);
      const second = await rows(page);
      if (!(await page.$(BOX)) || first.last === second.last || second.all < 5 || started >= CHANNELS) continue;
      const ch = ++started;
      log({ ch, check: 'channel', slug });
      let lang = 'fr';
      let round = 0;
      const end = Date.now() + MINUTES * 60_000;
      while (Date.now() < end) {
        const t0 = Date.now();
        let went = false;
        try {
          went = await pass(page, ch, round, lang, lock);
        } catch (e) {
          log({ ch, check: 'harness-error', ok: false, error: String(e).slice(0, 300) });
          await sleep(5_000);
        }
        // A French channel leaves French alone: write English there.
        if (!went && lang === 'fr' && round === 0) lang = 'en';
        round++;
        for (const t of (await rows(page)).translated) seenLines.add(`${ch}|${t}`);
        for (const n of await browser.watch()) log({ check: 'net', ...n });
        for (const n of await page.evaluate(() => window.__ktToasts?.splice(0) ?? [])) log({ ch, check: 'toast', ...n });
        await sleep(Math.max(3_000, 45_000 - (Date.now() - t0)));
      }
      log({ ch, check: 'done', rounds: round });
      done++;
    } catch (e) {
      log({ check: 'channel-failed', error: String(e).slice(0, 300) });
    } finally {
      await page.close().catch(() => {});
    }
  }
}
await Promise.all(Array.from({ length: PAGES }, runPage));
for (const n of await browser.watch()) log({ check: 'net', ...n });
log({ check: 'end', channels: done, chatTranslationsSeen: seenLines.size });
await browser.close();

const lines = readFileSync(LOG, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const tally = {};
for (const l of lines) {
  if (l.ok === undefined) continue;
  tally[l.check] ??= [0, 0];
  tally[l.check][l.ok ? 0 : 1]++;
}
console.log(JSON.stringify({ site, engine, version: browser.version, channels: done, chatTranslationsSeen: seenLines.size, tally }, null, 1));
