/**
 * The real built extension is removed: the browser opens the question, nothing about the extension
 * leaves before a click, a click sends one answer, the free text is optional, and the page holds in
 * every language on a narrow screen. The page is served from site/uninstall by a local server: the tab
 * the browser opens by itself escapes Playwright's routes, and its first request is the one that matters.
 * Needs `openssl` for that server's throwaway certificate.
 *
 *   node test/e2e/uninstall-page.mjs
 */
import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import https from 'node:https';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { chromium } from './playwright.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const EXT = process.env.KT_EXT ?? path.resolve(HERE, '../../dist');
if (!fs.existsSync(path.join(EXT, 'manifest.json'))) {
  console.error('dist/manifest.json missing. Run `npm run build` first.');
  process.exit(2);
}
const manifest = JSON.parse(fs.readFileSync(path.join(EXT, 'manifest.json'), 'utf8'));
const HTML = fs.readFileSync(path.resolve(HERE, '../../site/uninstall/index.html'), 'utf8');
const LANGS = Object.keys(JSON.parse(/id="texts">([\s\S]*?)<\/script>/.exec(HTML)[1]));
const GIF = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

const results = [];
const check = (name, ok, seen = '') => {
  results.push(ok);
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${ok ? '' : ` : ${seen}`}`);
};

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'kt-uninstall-'));
const PAGE = new URL(/const PAGE = '([^']+)'/.exec(fs.readFileSync(path.resolve(HERE, '../../src/background/uninstall.ts'), 'utf8'))[1]);
const ANSWERS = new URL(/const ANSWERS = '([^']+)'/.exec(HTML)[1]);
// What nginx sends with every answer, refused ones included: the page is on another site and must read the status.
const CORS = { 'access-control-allow-origin': PAGE.origin };
const asked = [];
let down = false;
const [key, cert] = ['key.pem', 'cert.pem'].map((f) => path.join(profile, f));
execFileSync('openssl', ['req', '-x509', '-newkey', 'rsa:2048', '-nodes', '-days', '1', '-subj', '/CN=localhost', '-keyout', key, '-out', cert], { stdio: 'ignore' });
const server = https.createServer({ key: fs.readFileSync(key), cert: fs.readFileSync(cert) }, (req, res) => {
  const url = new URL(req.url, `https://${req.headers.host}`);
  asked.push(url);
  if (url.href === PAGE.href) return res.writeHead(200, { 'content-type': 'text/html' }).end(HTML);
  if (url.origin + url.pathname !== ANSWERS.href) return res.writeHead(404).end();
  if (down === 'cut') return res.destroy();
  if (down) return res.writeHead(503, CORS).end();
  return res.writeHead(200, { 'content-type': 'image/gif', ...CORS }).end(GIF);
});
await new Promise((up) => server.listen(0, '127.0.0.1', up));

const ctx = await chromium.launchPersistentContext(profile, {
  headless: false,
  viewport: { width: 1000, height: 800 },
  args: [`--disable-extensions-except=${EXT}`, `--load-extension=${EXT}`, '--window-position=-2400,-2400', '--ignore-certificate-errors', `--host-resolver-rules=MAP ${PAGE.host} 127.0.0.1:${server.address().port}, MAP ${ANSWERS.host} 127.0.0.1:${server.address().port}, MAP * ~NOTFOUND`],
});
try {
  const answers = () => asked.filter((u) => u.pathname === '/answer').map((u) => Object.fromEntries(u.searchParams));

  const sw = ctx.serviceWorkers()[0] ?? (await ctx.waitForEvent('serviceworker', { timeout: 20000 }));
  // The worker sets the page once its settings are read.
  await sw.evaluate(() => new Promise((done) => setTimeout(done, 2000)));
  const opened = ctx.waitForEvent('page', { timeout: 20000, predicate: (p) => p.url().startsWith(PAGE.href) || p.url() === 'about:blank' });
  await sw.evaluate(() => void chrome.management.uninstallSelf()).catch(() => undefined);
  const page = await opened;
  await page.waitForURL((u) => u.href.startsWith(PAGE.href), { timeout: 20000 });
  await page.waitForSelector('button[data-reason]', { timeout: 20000 });

  const product = manifest.name.includes('Twitch') || JSON.stringify(manifest.host_permissions).includes('twitch') ? 'twitch' : 'kick';
  const hash = new URL(page.url()).hash;
  check('the removed extension opens its page', hash.includes(`e=${product}`) && hash.includes(`v=${manifest.version}`), page.url());
  check('opening it sends nothing about the extension', asked.length > 0 && asked.every((u) => u.href === PAGE.href), asked.join(' '));

  down = true;
  await page.click('[data-reason="slow"]');
  await page.waitForFunction(() => document.querySelector('#fail').textContent !== '');
  check('a refused answer gets no thank you and can be sent again', (await page.isVisible('#ask')) && !(await page.isVisible('#after')));
  down = 'cut';
  await page.click('[data-reason="slow"]');
  await page.waitForFunction(() => document.querySelector('#fail').textContent !== '');
  check('nor does one the server never got', (await page.isVisible('#ask')) && !(await page.isVisible('#after')));
  down = false;
  asked.length = 0;
  await page.click('[data-reason="slow"]');
  await page.waitForSelector('#after:not([hidden])');
  const [one] = answers();
  check('one click sends one answer', answers().length === 1 && one.e === product && one.v === manifest.version && one.w === 'slow' && one.t === '', JSON.stringify(answers()));
  check('and nothing more than what the page says', Object.keys(one).sort().join() === 'e,l,t,v,w', Object.keys(one).join());
  await page.click('#send');
  check('an empty text sends nothing', answers().length === 1, String(answers().length));
  await page.fill('#text', 'trop lent & "bizarre"');
  await page.click('#send');
  await page.waitForSelector('#form', { state: 'hidden' });
  check('the text goes with the same reason', answers()[1]?.t === 'trop lent & "bizarre"' && answers()[1]?.w === 'slow', JSON.stringify(answers()));

  await page.setViewportSize({ width: 320, height: 700 });
  const bad = [];
  for (const lang of LANGS) {
    await page.goto('about:blank');
    await page.goto(`${PAGE}#e=${product}&v=1.0.0&l=${lang}`);
    const seen = await page.evaluate(() => ({
      wide: document.documentElement.scrollWidth > innerWidth,
      empty: [...document.querySelectorAll('button[data-reason], #q, #lead, #note')].some((e) => !e.textContent.trim() || e.textContent.includes('{x}')),
      rtl: document.documentElement.dir === 'rtl',
    }));
    if (seen.wide || seen.empty || seen.rtl !== ['ar', 'he', 'fa'].includes(lang)) bad.push(`${lang} ${JSON.stringify(seen)}`);
  }
  check(`${LANGS.length} languages hold on a narrow screen`, bad.length === 0, bad.join(' '));
  await page.goto('about:blank');
  await page.goto(`${PAGE}#e=__proto__&v=%3Cb%3E&l=constructor`);
  const odd = await page.evaluate(() => document.querySelector('#q').textContent);
  check('a made up address falls back quietly', /Chat\sTranslator/.test(odd) && !/Kick|Twitch/.test(odd), odd);
} catch (e) {
  check(`no exception: ${String(e.stack ?? e).slice(0, 400)}`, false);
} finally {
  await ctx.close().catch(() => undefined);
  server.close();
  fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 500 });
}
console.log(`${results.filter(Boolean).length}/${results.length}`);
process.exit(results.every(Boolean) ? 0 : 1);
