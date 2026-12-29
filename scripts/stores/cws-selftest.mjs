/**
 * cws.mjs against a fake Google: the token endpoint checks the JWT signature
 * with the public half of a throwaway key, the store endpoints check the
 * bearer token and the bytes of the zip. No network, no real credentials. Then the
 * Privacy tab's readers, and preflight.mjs in a throwaway repository.
 *
 *   node .claude/skills/publish-stores/cws-selftest.mjs
 */
import { execFileSync, spawn } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { justificationField, notKept, saveConfirmed } from './privacy-form.mjs';

const CWS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'cws.mjs');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cws-selftest-'));
const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const key = { type: 'service_account', client_email: 'ci@test.iam.gserviceaccount.com', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) };
fs.writeFileSync(path.join(dir, 'key.json'), JSON.stringify(key));
const other = crypto.generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' });
fs.writeFileSync(path.join(dir, 'wrong.json'), JSON.stringify({ ...key, private_key: other }));
const zip = crypto.randomBytes(4096);
fs.writeFileSync(path.join(dir, 'pkg.zip'), zip);

const seen = [];
const srv = http.createServer(async (req, res) => {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const body = Buffer.concat(chunks);
  const send = (code, obj) => (res.writeHead(code, { 'Content-Type': 'application/json' }), res.end(JSON.stringify(obj)));
  const base = `http://127.0.0.1:${srv.address().port}`;
  if (req.url === '/token') {
    const assertion = new URLSearchParams(body.toString()).get('assertion') ?? '';
    const [h, c, s] = assertion.split('.');
    const valid = crypto.createVerify('RSA-SHA256').update(`${h}.${c}`).verify(publicKey, Buffer.from(s ?? '', 'base64url'));
    const claims = JSON.parse(Buffer.from(c ?? '', 'base64url').toString() || '{}');
    const good = valid && claims.iss === key.client_email && claims.aud === `${base}/token`
      && claims.scope === 'https://www.googleapis.com/auth/chromewebstore' && claims.exp - claims.iat === 3600;
    seen.push(`token:${good}`);
    return good ? send(200, { access_token: 'tok-123', expires_in: 3600 }) : send(400, { error: 'invalid_grant', error_description: 'Invalid JWT Signature.' });
  }
  if (req.headers.authorization !== 'Bearer tok-123') return send(401, { error: 'unauthenticated' });
  const item = '/v2/publishers/pub-1/items/nkkjmbkmacbdkboijmnhjnblcaiclhni';
  if (req.method === 'POST' && req.url === `/upload${item}:upload`) {
    seen.push(`upload:${body.equals(zip)}`);
    return send(200, { itemId: 'nkkjmbkmacbdkboijmnhjnblcaiclhni', uploadState: 'IN_PROGRESS' });
  }
  if (req.method === 'GET' && req.url === `${item}:fetchStatus`) {
    seen.push('status');
    return send(200, { itemId: 'nkkjmbkmacbdkboijmnhjnblcaiclhni', lastAsyncUploadState: 'SUCCEEDED' });
  }
  if (req.method === 'POST' && req.url === `${item}:publish`) {
    seen.push('publish');
    return send(200, { itemId: 'nkkjmbkmacbdkboijmnhjnblcaiclhni', state: 'PENDING_REVIEW' });
  }
  send(404, { error: `unexpected ${req.method} ${req.url}` });
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`;

// Async on purpose: a synchronous child would block the loop the fake server answers on.
const run = (args, keyFile = 'key.json') =>
  new Promise((resolve) => {
    const p = spawn(process.execPath, [CWS, ...args], {
      env: { ...process.env, CWS_SA_KEY: path.join(dir, keyFile), CWS_PUBLISHER_ID: 'pub-1', CWS_TOKEN_URL: `${base}/token`, CWS_API: base },
    });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => resolve({ code, out }));
  });

const fails = [];
const expect = (cond, what) => (cond ? console.log('  ok  ' + what) : fails.push(what));

let r = await run(['status']);
expect(r.code === 0 && seen.includes('token:true') && seen.includes('status'), 'status : JWT signe accepte, fetchStatus appele');
seen.length = 0;
r = await run(['upload', path.join(dir, 'pkg.zip'), '--publish']);
expect(r.code === 0 && seen.join(',') === 'token:true,upload:true,status,publish', `upload --publish : zip octet pour octet, attente du traitement, publication (${seen.join(',')})`);
expect(!r.out.includes('tok-123') && !r.out.includes('PRIVATE KEY'), 'ni jeton ni cle dans la sortie');
seen.length = 0;
r = await run(['status'], 'wrong.json');
expect(r.code === 1 && /invalid_grant/.test(r.out) && !seen.includes('status'), 'mauvaise cle : refus au jeton, aucun appel au store');
r = await run(['upload', path.join(dir, 'absent.zip')]);
expect(r.code === 1 && /zip introuvable/.test(r.out), 'zip absent : arret avant tout appel');

// An override that points anywhere but this machine must stop the run before a credential is read.
{
  const out = await new Promise((resolve) => {
    const p = spawn(process.execPath, [CWS, 'status'], {
      env: { ...process.env, CWS_SA_KEY: path.join(dir, 'key.json'), CWS_PUBLISHER_ID: 'pub-1', CWS_TOKEN_URL: 'https://evil.example/token', CWS_API: base },
    });
    let o = '';
    p.stdout.on('data', (d) => (o += d));
    p.stderr.on('data', (d) => (o += d));
    p.on('close', (code) => resolve({ code, o }));
  });
  expect(out.code === 1 && /may only point at http:\/\/127\.0\.0\.1/.test(out.o) && !seen.includes('token:true'), 'CWS_TOKEN_URL hors boucle locale : refuse, aucun jeton envoye');
}

// The Privacy tab, with labels as the dashboard writes them: the field's own text runs on after the name.
{
  const names = ['storage', 'alarms', 'scripting', 'activeTab'];
  const label = (n, text = '') => `Justification de l'autorisation ${n}Justification de l'autorisation ${n}${text}`;
  const found = [
    label('scripting', "Used on the three Twitch hosts below only."),
    label('storage', 'Keeps the settings'),
    label('alarms', 'keepalive, storage.session'),
    label("Autorisation d'accès à l'hôte", 'The scripting text once landed here'),
    "Description de l'objectif unique",
    'Host permission justificationThe only site',
    'Permission justification scriptingUsed on the hosts below',
    label('activeTab'),
  ].map((l) => justificationField(l, names));
  expect(found.join() === 'scripting,storage,alarms,host,,host,scripting,activeTab', `chaque justification retrouve son champ (${found.join()})`);
  const saved = [
    [["Enregistrement de l'élément…"], false],
    [["Enregistrement de l'élément…"], true],
    [['Modifications non enregistrées'], false],
    [["Impossible d'enregistrer le brouillon"], false],
    [['Your changes could not be saved'], false],
    [['Brouillon enregistré'], false],
    [[], true],
    [[], false],
  ].map(([m, off]) => Boolean(saveConfirmed(m, off)));
  expect(saved.join() === 'false,false,false,false,false,true,true,false', `un enregistrement en cours n est pas un brouillon enregistre (${saved.join()})`);
}

// What a refused save leaves behind must be named, not counted.
{
  const want = { storage: 'kept', alarms: 'lost', url: 'https://x/PRIVACY.md', certified: true, remote: true };
  const lost = notKept(want, { storage: ' kept\n', alarms: '', certified: false, remote: true });
  expect(lost.join() === 'alarms,url,certified', `ce que la page rechargee n a pas garde est nomme (${lost.join()})`);
  expect(notKept(want, want).length === 0, 'tout garde : rien a dire');
}

// preflight.mjs in a throwaway repository: a justification rewritten since the last tag is a step by hand.
{
  const repo = path.join(dir, 'repo');
  const put = (f, text) => (fs.mkdirSync(path.dirname(path.join(repo, f)), { recursive: true }), fs.writeFileSync(path.join(repo, f), text));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', '-c', 'core.hooksPath=none', ...a], { cwd: repo, stdio: 'pipe' });
  const commit = (m) => (git('add', '.'), git('commit', '-q', '-m', m));
  const preflight = (...a) => execFileSync(process.execPath, ['scripts/stores/preflight.mjs', 'v1.0.0', ...a], { cwd: repo, encoding: 'utf8' });
  const JUSTIFS = 'store/chrome/dashboard/permission-justifications.txt';
  const texts = (storage, hosts, more = '') => `Paste each one.\n\nstorage\n${storage}\n\nalarms\nOne alarm.\n\nHost permission: https://a.example/*\n${hosts}\n${more}`;
  const manifest = (more = '') => `export default { permissions: ['storage', 'alarms'${more}], host_permissions: ['https://a.example/*'] };\n`;
  for (const f of ['preflight.mjs', 'privacy-form.mjs']) put(`scripts/stores/${f}`, fs.readFileSync(path.join(path.dirname(CWS), f)));
  put('package.json', '{"version":"1.1.0"}');
  put('PRIVACY.md', '`storage` `alarms` `scripting` `activeTab`\n');
  put('store/chrome/description/en.txt', 'text\n');
  put('manifest.config.ts', manifest());
  // A data: address answers without a network, like the real page or like somebody else's.
  put('site/uninstall/index.html', "const ANSWERS = 'data:,';\n");
  const uninstallPage = (body) => put('src/background/uninstall.ts', `const PAGE = 'data:text/html,${body}';\n`);
  uninstallPage('<p id="choices">');
  put(JUSTIFS, texts('Keeps the settings.', 'Reads the chat.'));
  git('init', '-q');
  commit('one');
  git('tag', 'v1.0.0');
  put(JUSTIFS, texts('Keeps the\nsettings.', 'Reads the chat.'));
  commit('rewrapped');
  const same = preflight();
  expect(/the tag can go/.test(same), 'preflight : un simple retour a la ligne ne demande rien');
  uninstallPage('parked');
  let refused = '';
  try { preflight(); } catch (e) { refused = String(e.stderr); }
  expect(/uninstall page does not answer/.test(refused), 'preflight : pas de version tant que la page de desinstallation ne repond pas');
  uninstallPage('<p id="choices">');
  put(JUSTIFS, texts('Keeps the settings and the counters.', 'Reads the chat and the game.', '\nscripting\nRuns one function.\n\nactiveTab\nReads one tab.\n'));
  put('manifest.config.ts', manifest(", 'scripting', 'activeTab'"));
  commit('rewritten');
  const out = preflight('--html', 'by-hand.html');
  const html = fs.readFileSync(path.join(repo, 'by-hand.html'), 'utf8');
  expect(/justification of `storage` changed/.test(out) && /justification of `host permissions` changed/.test(out) && !/of `alarms`/.test(out), 'preflight : les justifications reecrites sont a recoller, pas les autres');
  expect(/new permission `scripting`/.test(out) && !/of `scripting` changed/.test(out) && /new permission `activeTab`/.test(out) && />Reads one tab\.</.test(html), 'preflight : une permission ajoutee est annoncee une seule fois, avec son texte');
}

srv.close();
fs.rmSync(dir, { recursive: true, force: true });
if (fails.length) {
  for (const f of fails) console.error('  x   ' + f);
  process.exit(1);
}
console.log('cws-selftest : 13/13');
