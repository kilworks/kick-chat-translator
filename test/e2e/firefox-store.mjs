/**
 * The add-on AMO actually serves, installed in the real Firefox of this PC.
 *
 * Every other gate runs the repo's dist/ in Chromium, `mise-a-jour --firefox`
 * included (it replays Firefox's update behaviour in Chromium). Nothing tested
 * the signed XPI a Firefox user downloads. This does, end to end:
 *
 *   1. artefact : the current version from the AMO API, its sha256 checked
 *      against the API's, the signature present, and every file compared with
 *      the zip the release workflow uploaded (AMO may only add META-INF).
 *   2. install  : the XPI dropped into a throwaway profile's extensions/ dir, so
 *      Firefox installs it the way it installs any add-on, signature enforced
 *      (xpinstall.signatures.required stays at its release default).
 *   3. live     : popup and options pages render without script errors, the
 *      content script mounts on a live Kick channel, incoming chat gets
 *      translated, and the compose preview swaps on Tab. With --compte, the
 *      emote insert (the 3.3.0 markup bug) is played too.
 *
 * No Playwright: Playwright cannot load an extension into Firefox. Firefox is
 * driven over WebDriver BiDi with Node's own WebSocket. Sound is off by pref
 * (kilworks hears every live stream otherwise) and autoplay is blocked.
 *
 *   node test/e2e/firefox-store.mjs [--compte scratchpad/kick-cookies.json] [--xpi file.xpi] [--zip ...-firefox.zip]
 *
 * --zip defaults to the v<version> release asset (gh); --compte adds W2 (emote
 * insert), which needs Kick's emote panel and so an account.
 *
 * Exit 0 = all green, 1 = a check failed, 2 = environment (no Firefox, AMO
 * unreachable, no usable live channel).
 */
import { spawn, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const argv = process.argv.slice(2);
const opt = (k) => (argv.includes(k) ? argv[argv.indexOf(k) + 1] : null);
const FIREFOX = process.env.KT_FIREFOX ?? 'C:\\Program Files\\Mozilla Firefox\\firefox.exe';
const TAR = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe'); // bsdtar reads zip
const SLUG = 'kick-chat-translator';
const UUID = '0b1ce7a1-7e57-4c0d-9a11-f1ef0c5e5a7e'; // pinned so moz-extension:// URLs are known
const PORT = 9333 + Math.floor(Math.random() * 500);

const res = { ok: 0, ko: 0 };
const ligne = (ok, id, msg) => {
  ok ? res.ok++ : res.ko++;
  console.log(`${ok ? 'ok ' : 'KO '}  ${id.padEnd(4)} ${msg}`);
};
const env = (msg) => {
  console.error(`ENV: ${msg}`);
  process.exit(2);
};
const jetables = [];
const tmp = (p) => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), p));
  jetables.push(d);
  return d;
};
process.on('exit', () => {
  for (const d of jetables) fs.rmSync(d, { recursive: true, force: true, maxRetries: 3 });
});
const sha = (f) => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function extraire(zip) {
  const d = tmp('kt-ff-x-');
  const r = spawnSync(TAR, ['-xf', zip, '-C', d]);
  if (r.status !== 0) throw new Error(`tar ${zip}: ${r.stderr}`);
  return d;
}
function fichiers(d, base = d, out = new Map()) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) fichiers(p, base, out);
    else out.set(path.relative(base, p).replaceAll('\\', '/'), sha(p));
  }
  return out;
}

// ---- 1. artefact --------------------------------------------------------------

let xpi = opt('--xpi');
let version;
if (!xpi) {
  const api = await fetch(`https://addons.mozilla.org/api/v5/addons/addon/${SLUG}/`).then((r) => (r.ok ? r.json() : null), () => null);
  if (!api) env('API AMO injoignable');
  const f = api.current_version.file;
  version = api.current_version.version;
  // A fresh empty dir per download: it is data from the network, nothing runs from it.
  xpi = path.join(tmp('kt-ff-dl-'), `${SLUG}-${version}.xpi`);
  const r = await fetch(f.url);
  if (!r.ok) env(`telechargement ${f.url} : ${r.status}`);
  fs.writeFileSync(xpi, Buffer.from(await r.arrayBuffer()));
  const attendu = String(f.hash).replace(/^sha256:/, '');
  ligne(sha(xpi) === attendu, 'A1', `XPI ${version} telecharge (${(fs.statSync(xpi).size / 1024).toFixed(0)} Ko), sha256 ${sha(xpi) === attendu ? '= API' : `${sha(xpi).slice(0, 12)} != API ${attendu.slice(0, 12)}`}, statut ${f.status}`);
}
const dx = extraire(xpi);
const manifest = JSON.parse(fs.readFileSync(path.join(dx, 'manifest.json'), 'utf8'));
version ??= manifest.version;
const GECKO = manifest.browser_specific_settings?.gecko?.id;
const signe = fs.existsSync(path.join(dx, 'META-INF')) && fs.readdirSync(path.join(dx, 'META-INF')).some((f) => /\.(rsa|sig)$/.test(f));
ligne(signe, 'A2', `signature AMO ${signe ? 'presente' : 'ABSENTE'} (META-INF), manifest ${manifest.version}, id ${GECKO}`);

// The reference is what the release workflow uploaded (GitHub release asset),
// never release/ on this disk: that one is whatever was last built locally
// (measured: a pre-fix 3.3.0 build, 5 files off).
let zip = opt('--zip');
if (!zip) {
  const d = tmp('kt-ff-gh-');
  const r = spawnSync('gh', ['release', 'download', `v${version}`, '-p', '*-firefox.zip', '-D', d], { cwd: ROOT, encoding: 'utf8' });
  zip = r.status === 0 ? path.join(d, fs.readdirSync(d)[0]) : null;
  if (!zip) console.log(`--   A3   asset firefox de la release v${version} introuvable (gh : ${(r.stderr || r.error?.message || '').trim().slice(0, 80)}) : comparaison sautee`);
}
if (zip && fs.existsSync(zip)) {
  const dz = extraire(zip);
  const a = fichiers(dx), b = fichiers(dz);
  const ajoutes = [...a.keys()].filter((k) => !b.has(k));
  // AMO re-serialises manifest.json when it signs (measured on 3.3.0: same JSON,
  // other bytes), so that one file is compared parsed.
  const memeJson = (k) => {
    const lire = (d) => JSON.stringify(JSON.parse(fs.readFileSync(path.join(d, k), 'utf8')));
    return lire(dx) === lire(dz);
  };
  const diff = [...b.keys()].filter((k) => a.get(k) !== b.get(k) && !(k === 'manifest.json' && memeJson(k)));
  const ok = diff.length === 0 && ajoutes.every((k) => k.startsWith('META-INF/'));
  ligne(ok, 'A3', `contenu = zip de la release (${b.size} fichiers${diff.length ? `, differents : ${diff.slice(0, 5).join(', ')}` : ''}${ajoutes.length ? `, ajoutes par AMO : ${ajoutes.join(', ')}` : ''})`);
} else if (zip) {
  console.log(`--   A3   ${zip} introuvable : comparaison sautee`);
}

// ---- 2. install ---------------------------------------------------------------

if (!fs.existsSync(FIREFOX)) env(`Firefox introuvable : ${FIREFOX}`);
const PROFIL = tmp('kt-ff-profil-');
fs.mkdirSync(path.join(PROFIL, 'extensions'));
fs.copyFileSync(xpi, path.join(PROFIL, 'extensions', `${GECKO}.xpi`));
const prefs = {
  'extensions.autoDisableScopes': 0, // profile-dir add-ons enabled without a prompt; signing still enforced
  'extensions.webextensions.uuids': JSON.stringify({ [GECKO]: UUID }),
  'media.volume_scale': '0.0',
  'media.autoplay.default': 5,
  'media.autoplay.blocking_policy': 2,
  'browser.shell.checkDefaultBrowser': false,
  'browser.aboutwelcome.enabled': false,
  'datareporting.policy.dataSubmissionPolicyBypassNotification': true,
  'toolkit.telemetry.reportingpolicy.firstRun': false,
  'browser.startup.homepage_override.mstone': 'ignore',
  'app.update.disabledForTesting': true,
};
fs.writeFileSync(path.join(PROFIL, 'user.js'), Object.entries(prefs).map(([k, v]) => `user_pref(${JSON.stringify(k)}, ${JSON.stringify(v)});`).join('\n'));

// -remote-allow-system-access: BiDi may reach the browser's own window, needed
// for the two things a user does by hand: accept the install prompt (host
// access to kick.com) and open the popup (Firefox refuses moz-extension:// to a
// remote-driven navigation, measured: blank page, no error).
const ff = spawn(FIREFOX, ['-no-remote', '-new-instance', '-profile', PROFIL, '--remote-debugging-port', String(PORT), '-remote-allow-system-access', 'about:blank'], { stdio: 'ignore' });
// A Firefox that dies, or a BiDi socket that drops, leaves a request pending
// forever: Node then runs out of work and exits 0 with no verdict (seen once,
// output stopped after O1). Either way is an environment stop, said out loud.
let fini = false;
process.on('beforeExit', () => {
  if (fini) return;
  console.error('ENV: arret inattendu, Firefox ou la connexion BiDi a coupe sans verdict');
  process.exit(2);
});
async function fin(code) {
  fini = true;
  try { await bidi('session.end', {}); } catch {}
  ff.kill();
  await sleep(1500);
  fs.rmSync(PROFIL, { recursive: true, force: true });
  console.log(`\n${res.ok}/${res.ok + res.ko} verifications vertes | ${res.ko} KO | Firefox ${spawnSync(FIREFOX, ['--version']).stdout?.toString().trim() ?? '?'} | ${SLUG} ${version}`);
  process.exit(code ?? (res.ko ? 1 : 0));
}

// ---- BiDi ----------------------------------------------------------------------

let ws;
for (let i = 0; i < 40 && !ws; i++) {
  await sleep(500);
  ws = await new Promise((ok) => {
    const s = new WebSocket(`ws://127.0.0.1:${PORT}/session`);
    s.onopen = () => ok(s);
    s.onerror = () => ok(null);
  });
}
if (!ws) env('BiDi ne repond pas');
let seq = 0;
const attente = new Map();
const erreursJs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && attente.has(m.id)) {
    const { ok, ko } = attente.get(m.id);
    attente.delete(m.id);
    m.type === 'error' ? ko(new Error(`${m.error}: ${m.message}`)) : ok(m.result);
  } else if (m.method === 'log.entryAdded' && m.params.level === 'error') {
    erreursJs.push({ url: m.params.source?.context ?? '', text: String(m.params.text).slice(0, 160) });
  }
};
ws.onclose = () => {
  for (const { ko } of attente.values()) ko(new Error('connexion BiDi fermee'));
  attente.clear();
};
const bidi = (method, params) =>
  new Promise((ok, ko) => {
    const id = ++seq;
    attente.set(id, { ok, ko });
    ws.send(JSON.stringify({ id, method, params }));
  });

await bidi('session.new', { capabilities: {} });
await bidi('session.subscribe', { events: ['log.entryAdded'] });
const ctx = (await bidi('browsingContext.getTree', {})).contexts[0].context;
const chromeCtx = (await bidi('browsingContext.getTree', { 'moz:scope': 'chrome' }).catch(() => ({ contexts: [] }))).contexts[0]?.context;
/** Privileged JS in the browser window (not a page). */
const navigateur = async (body) => {
  if (!chromeCtx) throw new Error('contexte chrome indisponible (-remote-allow-system-access ignore ?)');
  const r = await bidi('script.evaluate', {
    expression: `(async () => JSON.stringify(await (async () => { ${body} })()))()`,
    target: { context: chromeCtx }, awaitPromise: true, resultOwnership: 'none',
  });
  if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
  return JSON.parse(r.result.value ?? 'null');
};
const aller = async (url) => {
  if (url.startsWith('moz-extension:')) {
    // Loaded as the browser would from its toolbar button, system principal.
    await navigateur(`gBrowser.selectedBrowser.loadURI(Services.io.newURI(${JSON.stringify(url)}), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() }); return true;`);
    await sleep(2500);
    return;
  }
  await bidi('browsingContext.navigate', { context: ctx, url, wait: 'complete' }).catch(() => {});
};
const js = async (fn, ...args) => {
  const r = await bidi('script.callFunction', {
    functionDeclaration: fn.toString(),
    arguments: args.map((a) => ({ type: 'string', value: JSON.stringify(a) })),
    target: { context: ctx },
    awaitPromise: true,
    resultOwnership: 'none',
  });
  if (r.type === 'exception') throw new Error(r.exceptionDetails.text);
  const v = r.result;
  return v.type === 'string' ? JSON.parse(v.value) : v.value;
};
// Values cross as JSON strings both ways: BiDi's remote values are verbose.
const evalJ = (body, arg) => js(new Function('a', `return (async (a) => JSON.stringify(await (async () => { ${body} })()))(JSON.parse(a))`), arg ?? null);
const attendre = async (body, ms = 20000) => {
  const t = Date.now();
  while (Date.now() - t < ms) {
    if (await evalJ(body).catch(() => false)) return true;
    await sleep(400);
  }
  return false;
};

// Keyboard. Enter (\uE006 / \uE007) is not in this table and cannot be sent.
const TOUCHE = { Tab: '\uE004', Backspace: '\uE003', Escape: '\uE00C', Control: '\uE009', Shift: '\uE008' };
async function touches(seqs) {
  const actions = [];
  for (const k of seqs) {
    const v = TOUCHE[k] ?? k;
    if (/[\r\n\uE006\uE007]/.test(v)) throw new Error('Entree refusee');
    actions.push({ type: 'keyDown', value: v }, { type: 'keyUp', value: v });
  }
  await bidi('input.performActions', { context: ctx, actions: [{ type: 'key', id: 'kb', actions }] });
}
const taper = (t) => touches([...t]);
async function ctrl(k) {
  await bidi('input.performActions', { context: ctx, actions: [{ type: 'key', id: 'kb', actions: [
    { type: 'keyDown', value: TOUCHE.Control }, { type: 'keyDown', value: k }, { type: 'keyUp', value: k }, { type: 'keyUp', value: TOUCHE.Control }] }] });
}
async function cliquer(sel) {
  const r = await evalJ(`const e = document.querySelector(a); if (!e) return null; e.scrollIntoView({block:'center'}); const b = e.getBoundingClientRect(); return { x: Math.round(b.x + b.width / 2), y: Math.round(b.y + b.height / 2) };`, sel);
  if (!r) return false;
  await bidi('input.performActions', { context: ctx, actions: [{ type: 'pointer', id: 'm', actions: [
    { type: 'pointerMove', x: r.x, y: r.y }, { type: 'pointerDown', button: 0 }, { type: 'pointerUp', button: 0 }] }] });
  return true;
}

// ---- 3. live --------------------------------------------------------------------

try {
  // The add-on must be installed and enabled before anything else means a thing.
  // Measured like measure-popup.mjs: body.scrollHeight at 360px wide. In a full
  // tab the html box is the window (843px measured), not the popup's content.
  await bidi('browsingContext.setViewport', { context: ctx, viewport: { width: 360, height: 1200 } }).catch(() => {});
  await aller(`moz-extension://${UUID}/${manifest.action.default_popup}`);
  await sleep(2500);
  const popup = await evalJ(`return { h: document.body.scrollHeight, txt: (document.body.innerText || '').trim().length, title: document.title };`).catch((e) => ({ err: e.message }));
  await bidi('browsingContext.setViewport', { context: ctx, viewport: null }).catch(() => {});
  const installe = popup && !popup.err && popup.txt > 0;
  // What Firefox itself recorded about the add-on: installed, signed, enabled.
  const etat = (() => {
    try {
      const a = JSON.parse(fs.readFileSync(path.join(PROFIL, 'extensions.json'), 'utf8')).addons.find((x) => x.id === GECKO);
      return a ? { active: a.active, signedState: a.signedState, userDisabled: a.userDisabled, appDisabled: a.appDisabled, location: a.location, version: a.version, perms: a.userPermissions?.origins } : 'absent de extensions.json';
    } catch (e) {
      return `extensions.json illisible (${e.code ?? e.message})`;
    }
  })();
  const uuidReel = (() => {
    try {
      const m = fs.readFileSync(path.join(PROFIL, 'prefs.js'), 'utf8').match(/"extensions\.webextensions\.uuids",\s*"(.*)"\);/);
      return m ? JSON.parse(m[1].replace(/\\"/g, '"'))[GECKO] : 'pref absente de prefs.js';
    } catch (e) {
      return `prefs.js illisible (${e.code})`;
    }
  })();
  ligne(installe, 'I1', installe ? `extension installee depuis extensions/ (signature acceptee par Firefox), popup ${popup.h}px` : `popup inaccessible : ${JSON.stringify(popup)} | Firefox : ${JSON.stringify(etat)} | uuid ${uuidReel} | js ${JSON.stringify(erreursJs.slice(0, 3))}`);
  if (!installe) await fin(1);

  // AMO's install prompt grants the host permissions it lists; a profile-dir
  // install skips the prompt and grants none (measured: userPermissions []).
  const hotes = [...new Set([...(manifest.host_permissions ?? []), ...(manifest.content_scripts ?? []).flatMap((c) => c.matches)])];
  const acces = await navigateur(`
    const { ExtensionPermissions } = ChromeUtils.importESModule('resource://gre/modules/ExtensionPermissions.sys.mjs');
    const pol = WebExtensionPolicy.getByID(${JSON.stringify(GECKO)});
    await ExtensionPermissions.add(${JSON.stringify(GECKO)}, { permissions: [], origins: ${JSON.stringify(hotes)} }, pol?.extension);
    return { kick: WebExtensionPolicy.getByID(${JSON.stringify(GECKO)}).canAccessURI(Services.io.newURI('https://kick.com/x')) };`).catch((e) => ({ err: e.message }));
  ligne(acces?.kick === true, 'I2', `acces kick.com accorde comme a l installation AMO (${hotes.length} motifs) : ${JSON.stringify(acces)}`);
  ligne(popup.h <= 600, 'P1', `popup ${popup.h}px pour un plafond de 600`);
  const errPopup = erreursJs.splice(0).length;
  ligne(errPopup === 0, 'P2', `${errPopup} erreur(s) JS dans le popup`);

  if (manifest.options_ui?.page) {
    await aller(`moz-extension://${UUID}/${manifest.options_ui.page}`);
    await sleep(2500);
    const o = await evalJ(`return { txt: (document.body.innerText || '').trim().length, ctl: document.querySelectorAll('input,select,button').length };`).catch((e) => ({ err: e.message }));
    const errOpt = erreursJs.splice(0);
    ligne(o && o.txt > 0 && o.ctl > 0 && errOpt.length === 0, 'O1', `options : ${o?.ctl ?? 0} controles, ${errOpt.length} erreur(s) JS${errOpt.length ? ` (${errOpt[0].text})` : ''}`);
  }

  if (opt('--compte')) {
    const SAME = { no_restriction: 'none', lax: 'lax', strict: 'strict' };
    for (const c of JSON.parse(fs.readFileSync(opt('--compte'), 'utf8'))) {
      await bidi('storage.setCookie', { cookie: {
        name: c.name, value: { type: 'string', value: c.value }, domain: c.domain.replace(/^\./, ''), path: c.path ?? '/',
        httpOnly: !!c.httpOnly, secure: !!c.secure, sameSite: SAME[c.sameSite] ?? 'lax',
        ...(c.expirationDate ? { expiry: Math.floor(c.expirationDate) } : {}) } });
    }
  }

  await aller('https://kick.com/browse');
  await sleep(8000);
  const candidats = await evalJ(`
    const skip = new Set(['browse','following','categories','category','search','login','signup','about','help','privacy','terms','dashboard','clips','subscriptions','events']);
    const v = new Set();
    for (const x of document.querySelectorAll('a[href]')) { const m = x.getAttribute('href')?.match(/^\\/([A-Za-z0-9_-]{3,25})$/); if (m && !skip.has(m[1].toLowerCase())) v.add(m[1]); }
    return [...v].slice(0, 5);`);
  const LIRE = `
    const el = document.querySelector('[data-lexical-editor="true"]'); const ed = el && (el.wrappedJSObject || el).__lexicalEditor;
    if (!ed) return el ? el.innerText : null;
    const out = []; const walk = (n) => {
      if (n.type === 'text' || n.type === 'zeroWidth') out.push(n.text || ''); else if (n.type === 'linebreak') out.push('\\n');
      else if (n.type === 'custom-emote') out.push('[e:]'); else if (n.type === 'custom-mention') out.push('[m:]');
      if (n.children) { n.children.forEach(walk); if (n.type === 'paragraph') out.push('\\n'); } };
    walk(ed.getEditorState().toJSON().root); return out.join('').replace(/\\u200b/g, '').replace(/\\n+$/, '');`;
  const PRET = `return document.getElementById('kt-compose-bar')?.dataset.state === 'ready'`;
  const FERME = `return (document.getElementById('kt-compose-bar')?.dataset.state ?? 'hidden') === 'hidden'`;
  async function vider() {
    await cliquer('[data-testid="chat-input"], .editor-input[role="textbox"]');
    await ctrl('a');
    await touches(['Backspace']);
    await sleep(500);
  }

  // A channel counts once the script is mounted AND French typed there gets a
  // preview. A French-speaking chat skips both directions as same-language and
  // reads as a broken pipeline (measured: 0 translations, preview hidden).
  let chaine = null, monte = 0;
  const rejets = [];
  for (const c of candidats) {
    await aller(`https://kick.com/${c}`);
    if (!(await attendre(`return !!document.getElementById('kt-compose-bar') && !!document.querySelector('[data-testid="chat-input"], .editor-input[role="textbox"]')`, 25000))) {
      rejets.push(`${c}: pas monte`);
      continue;
    }
    monte++;
    await sleep(3000);
    await vider();
    await taper('ma soeur parait tres calme maintenant');
    const ok = await attendre(PRET, 15000);
    await vider();
    if (ok) {
      chaine = c;
      break;
    }
    rejets.push(`${c}: pas d apercu pour du francais`);
  }
  ligne(monte > 0, 'K1', monte ? `script de contenu monte sur ${monte} chaine(s) live${rejets.length ? ` (ecartees : ${rejets.join(' ; ')})` : ''}` : `script de contenu jamais monte (${rejets.join(' ; ') || 'aucune chaine sur /browse'})`);
  if (!chaine) {
    console.error(`ENV: aucune chaine ou le francais donne un apercu parmi ${candidats.join(', ')}`);
    await fin(res.ko ? 1 : 2);
  }
  await sleep(2000);

  // Incoming chat: force a target the chat is not written in (as live-kick does).
  const pose = await evalJ(`
    const w = (ms) => new Promise((r) => setTimeout(r, ms));
    const b = document.querySelector('#kt-floating-bar .kt-float-lang'); if (!b) return { ok: false, r: 'pas de bouton de langue' };
    b.click(); await w(600);
    const p = [...document.querySelectorAll('.kt-lang-panel')].find((x) => !x.hidden); if (!p) return { ok: false, r: 'panneau ferme' };
    const row = p.querySelector('.kt-lang-row[data-code="fr"]'); if (!row) return { ok: false, r: 'pas de rangee fr' };
    row.click(); await w(600);
    return { ok: (b.textContent || '').toUpperCase().includes('FR'), r: (b.textContent || '').trim() };`);
  if (pose.ok) {
    await sleep(20000);
    const tr = await evalJ(`return { n: document.querySelectorAll('.kt-translation, .kt-translation-inline, .kt-translation-replace').length, err: document.querySelectorAll('.kt-error').length, lignes: document.querySelectorAll('#channel-chatroom [data-index]').length };`);
    ligne(tr.n > 0 && tr.err === 0, 'C1', `chat entrant vers FR : ${tr.n} traduction(s), ${tr.err} erreur(s), ${tr.lignes} lignes`);
  } else {
    ligne(false, 'C1', `cible non posee : ${pose.r}`);
  }

  // Compose: French into an English chat, the preview, Tab swaps it.
  const PHRASE = `mon chat est vraiment ${['incroyable', 'bizarre', 'genial', 'calme'][Date.now() % 4]} ce soir`;
  await vider();
  await taper(PHRASE);
  const pret = await attendre(PRET, 20000);
  if (pret) {
    await touches(['Tab']);
    const ferme = await attendre(FERME, 4000);
    const t = await evalJ(LIRE);
    ligne(ferme && t && t !== PHRASE && !/\[emote:/.test(t), 'W1', `apercu pret, Tab -> ${JSON.stringify(t)}`);
  } else {
    ligne(false, 'W1', `apercu jamais pret (etat ${await evalJ(`return document.getElementById('kt-compose-bar')?.dataset.state`)})`);
  }
  await touches(['Escape']);
  await vider();

  if (opt('--compte')) {
    // The 3.3.0 bug: an emote in the message, Tab, and the markup typed out as words.
    await taper('salut :pe');
    const panneau = await attendre(`return (document.getElementById('chat-emote-suggestion-panel')?.getBoundingClientRect().height ?? 0) > 0`, 5000);
    if (!panneau) {
      console.log('ENV  W2   le panneau d emotes de Kick ne s ouvre pas sur :pe');
    } else {
      await touches(['Tab']);
      await sleep(300);
      await taper(' mon frere devient trop drole aujourd hui');
      const ok = await attendre(PRET, 20000);
      if (ok) {
        await touches(['Tab']);
        await attendre(FERME, 4000);
        const t = await evalJ(LIRE);
        ligne(/\[e:\]/.test(t) && !/\[emote:/.test(t) && !t.includes('mon frere'), 'W2', `emote + phrase + Tab -> ${JSON.stringify(t)}`);
      } else {
        ligne(false, 'W2', 'apercu jamais pret apres l emote');
      }
    }
    await vider();
  }

  const errKick = erreursJs.filter((e) => /moz-extension|kick-chat|kt[-_]/i.test(e.text + e.url));
  ligne(errKick.length === 0, 'E1', `${errKick.length} erreur(s) JS de l extension sur Kick${errKick.length ? ` : ${errKick[0].text}` : ''}`);
} catch (e) {
  ligne(false, 'XX', `arret : ${e.message}`);
}
await fin();
