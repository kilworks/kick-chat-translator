/**
 * The reader takes Kick away from the extension, on the real built extension and its real popup:
 * the popup says so, asks the browser inside a real click, and once the access is back the chats
 * already open are translated without a reload. Everything is served locally.
 *
 * The browser's own question is a native window no headless run can press: the "yes" is given
 * where chrome://extensions gives it. The question itself is seen left pending.
 *
 *   node test/e2e/site-access.mjs [--shots <dir>]
 */
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

import { chromium } from './playwright.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXT = process.env.KT_EXT ?? path.resolve(HERE, '../../dist');
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : undefined;
if (!fs.existsSync(path.join(EXT, 'manifest.json'))) {
  console.error('dist/manifest.json missing. Run `npm run build` first.');
  process.exit(2);
}

const SITE = 'https://kick.com/*';
const PAGE_URL = 'https://kick.com/kt-un';
const ROW = '#channel-chatroom div[data-index]';
const TR = '.kt-translation, .kt-translation-inline, .kt-translation-replace';
const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"></head><body><div id="channel-chatroom"><div class="no-scrollbar" data-which="decoy"></div><div class="no-scrollbar" data-which="messages" style="height:600px;overflow:auto"><div data-index="0"><div class="w-full min-w-0 shrink-0"><button class="font-bold" style="color: rgb(1,2,3)">pseudo0</button><span class="font-normal">hola amigos como estan todos hoy</span></div></div></div><div contenteditable="true" role="textbox" data-testid="chat-input" class="editor-input" style="min-height:38px"></div></div></body></html>`;
const OFF = 'Access to Kick is turned off.';
const TAB = 'Access to Kick is temporary in this tab.';
const BACK = 'Access to Kick is back on.';

const results = [];
const check = (name, ok) => {
  results.push(!!ok);
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// A browser call that never answers fails by its name, instead of holding the whole run.
const within = (promise, what, ms = 20000) => Promise.race([promise, sleep(ms).then(() => { throw new Error(`no answer: ${what}`); })]);
async function until(fn, ms = 15000) {
  for (const end = Date.now() + ms; Date.now() < end; await sleep(200)) if (await fn()) return true;
  return false;
}

/** The action's popup is not a Playwright page: driven over the DevTools socket. */
async function attach(port, url) {
  let target;
  await until(async () => (target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.url === url)), 8000);
  if (!target) throw new Error('the popup did not open');
  return connect(target.webSocketDebuggerUrl);
}

async function connect(socket) {
  const ws = new WebSocket(socket);
  await within(new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; }), 'popup socket');
  const waiting = new Map();
  let n = 0;
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    const answer = waiting.get(m.id);
    waiting.delete(m.id);
    if (m.error) console.log('     refused:', m.error.message);
    if (typeof answer === 'function') answer(m.result);
  };
  const call = (method, params = {}) => within(new Promise((ok) => { waiting.set(++n, ok); ws.send(JSON.stringify({ id: n, method, params })); }), `${method} ${params.expression ?? ''}`.slice(0, 80));
  const read = async (expression) => (await call('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }))?.result?.value;
  return {
    call,
    read,
    text: () => read('document.body.innerText'),
    async key(key, code, text) {
      await call('Input.dispatchKeyEvent', { type: 'keyDown', key, code: key, windowsVirtualKeyCode: code, text });
      await call('Input.dispatchKeyEvent', { type: 'keyUp', key, code: key, windowsVirtualKeyCode: code });
    },
    async shot(name) {
      if (!SHOTS) return;
      fs.mkdirSync(SHOTS, { recursive: true });
      const { data } = await call('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(SHOTS, `${name}.png`), Buffer.from(data, 'base64'));
    },
  };
}

// Last resort, whatever is stuck: the output above says after which step.
setTimeout(() => { console.error('FAIL stuck for 3 minutes'); process.exit(1); }, 180_000).unref();

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-access-'));
const ctx = await chromium.launchPersistentContext(profile, {
  headless: false,
  viewport: { width: 1200, height: 800 },
  args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, '--window-position=-2400,-2400', '--remote-debugging-port=0', '--enable-unsafe-extension-debugging', '--no-first-run', '--no-default-browser-check'],
});
try {
  await ctx.route(/^https?:/, (r) => r.abort());
  await ctx.route(/^https?:\/\/(www\.)?kick\.com\//, (r) => {
    const q = r.request();
    if (q.resourceType() === 'document') return r.fulfill({ status: 200, contentType: 'text/html', body: PAGE });
    if (q.url().includes('/api/')) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ chatroom: { id: 1 }, livestream: { lang_iso: 'es' } }) });
    return r.fulfill({ status: 204, body: '' });
  });
  await ctx.route('**://translate.googleapis.com/**', (r) => {
    const q = r.request();
    const post = q.method() === 'POST';
    const lines = post ? new URLSearchParams(q.postData() ?? '').getAll('q') : [new URL(q.url()).searchParams.get('q') ?? ''];
    const body = post ? lines.map((l) => ['ZZTRADUIT:' + l, 'es']) : [lines.map((l) => ['ZZTRADUIT:' + l, l, null, null, 10]), null, 'es'];
    return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker', { timeout: 20000 }));
  const id = new URL(sw.url()).host;
  const port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
  const admin = await ctx.newPage();
  await admin.goto('chrome://extensions');
  const set = await ctx.newPage();
  await set.goto(`chrome-extension://${id}/src/options/index.html`);
  await within(set.evaluate((m) => chrome.runtime.sendMessage(m), { type: 'settings.set', payload: { targetLang: 'en', uiLang: 'en', usageStatsAsked: true } }), 'settings');
  await set.close();

  // What the browser's own pages do: "on click", then one site allowed.
  const onClick = () => within(admin.evaluate((id) => new Promise((ok) => chrome.developerPrivate.updateExtensionConfiguration({ extensionId: id, hostAccess: 'ON_CLICK' }, ok)), id), 'set on click');
  const allow = () => within(admin.evaluate(([id, host]) => new Promise((ok) => chrome.developerPrivate.addHostPermission(id, host, ok)), [id, SITE]), 'allow the site');
  const popup = async (front) => {
    await front.bringToFront();
    await within(sw.evaluate(() => chrome.action.openPopup().catch(() => undefined)), 'openPopup'); // refused when the press already opened it
    const p = await attach(port, `chrome-extension://${id}/src/popup/index.html`);
    await until(async () => (await p.text())?.includes('Options'), 5000);
    await sleep(500);
    return p;
  };
  // The reader's own press on the icon: unlike openPopup, it opens the tab to the extension.
  // Headless does not always show the popup for it: `popup` opens it when it is missing.
  const browser = await connect((await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()).webSocketDebuggerUrl);
  const press = async (page) => {
    await page.bringToFront();
    const { targetInfos } = await browser.call('Target.getTargets', { filter: [{ type: 'tab' }] });
    // Pressed on a tab opened an instant ago, Chromium 1260 shows the popup before it lends it the tab.
    await sleep(1500);
    await browser.call('Extensions.triggerAction', { id, targetId: targetInfos.find((x) => x.url === page.url()).targetId });
    return popup(page);
  };
  const away = async (html = '<p>another site</p>') => {
    const page = await ctx.newPage();
    await page.route('https://example.com/', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: html }));
    await page.goto('https://example.com/', { waitUntil: 'domcontentloaded' });
    return page;
  };
  const translated = (p) => within(p.evaluate(({ ROW, TR }) => [...document.querySelectorAll(ROW)].some((r) => r.querySelector(TR)?.textContent.includes('ZZTRADUIT')), { ROW, TR }), 'read the chat');

  const one = await ctx.newPage();
  await one.goto(PAGE_URL, { waitUntil: 'domcontentloaded' });
  check('control: with the access, the chat is translated', await until(() => translated(one)));
  let p = await popup(one);
  check('control: with the access, the popup says nothing of it', !(await p.text()).includes('Access to'));

  await onClick();
  check('taken away while the popup is open: it says so', await until(async () => (await p.text())?.includes(OFF), 5000));
  await p.shot('off-while-open');
  await allow();
  check('given back while it is open: the popup says it is back', await until(async () => (await p.text())?.includes(BACK), 8000));
  await sleep(4000);
  check('and does not ask for a reload the tab does not need', !(await p.text())?.includes('Reload this tab'));
  await p.shot('back');
  await onClick();
  // Not awaited: the page that would answer is the one going away.
  void p.read('window.close()').catch(() => undefined);

  const two = await ctx.newPage();
  await two.goto(PAGE_URL, { waitUntil: 'domcontentloaded' });
  await one.reload({ waitUntil: 'domcontentloaded' });
  await one.bringToFront();
  await sleep(4000);
  check('control: without the access, neither chat is translated', !(await translated(one)) && !(await translated(two)));

  const pressed = await ctx.newPage();
  await pressed.goto(`${PAGE_URL}?pressed`, { waitUntil: 'domcontentloaded' });
  p = await press(pressed);
  check('"on click", icon pressed: the popup says the access is temporary', await until(async () => (await p.text())?.includes(TAB), 5000));
  await p.shot('tab');
  check('control: its chat is translated', await until(() => translated(pressed)));
  check('and the popup does not call it untranslatable', !(await p.text()).includes(OFF));
  void p.read('window.close()').catch(() => undefined);
  await pressed.close();

  // Before the browser's question: once it is on screen, no other popup opens.
  await allow();
  const other = await away();
  p = await press(other);
  await sleep(1500);
  check('with the chat site open, the popup says nothing of it on another page', (await p.text()).includes('Options') && !(await p.text()).includes('Access to'));
  await p.shot('other-page');
  void p.read('window.close()').catch(() => undefined);
  await onClick();
  await two.reload({ waitUntil: 'domcontentloaded' });
  await one.reload({ waitUntil: 'domcontentloaded' });
  await one.bringToFront();
  await sleep(1000);

  p = await popup(one);
  await p.shot('off');
  check('the popup says the access is off', (await p.text()).includes(OFF));
  // Noted outside the popup: since Chromium 1260 the browser's question closes it.
  await p.read(`(() => { const real = chrome.permissions.request.bind(chrome.permissions);
    chrome.permissions.request = (o) => { const asked = { o, live: navigator.userActivation.isActive }; const note = (end) => chrome.storage.session.set({ ktAsked: { ...asked, end } }); note('pending'); const r = real(o); r.then(note, (e) => note(String(e))); return r; }; })()`);
  // By keyboard, from the top of the popup: the switch, then the button.
  let reached = '';
  for (let i = 0; i < 6 && reached !== 'Allow access'; i++) {
    await p.key('Tab', 9);
    reached = await p.read('document.activeElement.textContent');
  }
  check('the button is reached with Tab', reached === 'Allow access');
  await p.shot('off-focus');
  // Not awaited, for the same reason.
  if (reached === 'Allow access') void p.key('Enter', 13, '\r').catch(() => undefined);
  await sleep(1000);
  const asked = (await within(sw.evaluate(() => chrome.storage.session.get('ktAsked')), 'the request')).ktAsked;
  console.log('     request:', JSON.stringify(asked));
  check('pressing it asks the browser, inside the gesture, for hosts of the manifest only', asked?.live === true && asked.o.origins.includes(SITE));
  check('the browser took the question (no error, no answer yet)', asked?.end === 'pending');

  await allow();
  check('the open chat is translated again, not reloaded', await until(() => translated(one)));
  await two.bringToFront();
  check('so is the second open tab', await until(() => translated(two)));
} catch (e) {
  check(`no exception: ${String(e.stack ?? e).slice(0, 400)}`, false);
} finally {
  // A pending question can hold the browser's own closing.
  await Promise.race([ctx.close().catch(() => undefined), sleep(8000)]);
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
console.log(`${results.filter(Boolean).length}/${results.length}`);
process.exit(results.every(Boolean) ? 0 : 1);
