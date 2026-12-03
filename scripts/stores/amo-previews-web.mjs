/**
 * Replace the AMO screenshots through the developer hub, in the debug Brave
 * (`cws-listing.mjs launch`, signed in to the Mozilla account), when the API
 * path (`amo.mjs previews`) is throttled. AMO caps API writes per account and
 * per day, both add-ons together, DELETE included: on 2026-12-03 it answered
 * "available in 82673 seconds". The hub forms are not under that cap.
 *
 *   node scripts/stores/amo-previews-web.mjs <slug> <dir> <previews.json>
 *
 * Uploads every image named in previews.json first (nothing is deleted if one
 * fails), then posts the media form once: the old screenshots deleted, the new
 * ones in order with their captions. Then reads the public API back: exit 0
 * only if none of the old screenshot ids is left, the count equals
 * previews.json and every caption is equal (the images are not compared).
 * Exit 2: the debug browser is not signed in to AMO (sign in by hand, the
 * two-step code is the account owner's).
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const [slug, dir, spec] = process.argv.slice(2);
if (!/^[a-z0-9-]+$/.test(slug ?? '') || !dir || !spec) {
  console.error('usage: amo-previews-web.mjs <slug> <dir> <previews.json>');
  process.exit(2);
}
const captions = JSON.parse(fs.readFileSync(spec, 'utf8'));
const names = Object.keys(captions);
const files = names.map((n) => path.resolve(dir, n));
for (const f of files) if (!fs.existsSync(f)) throw new Error('missing ' + f);

const PORT = Number(process.env.CWS_CDP_PORT) || Number(fs.readFileSync(path.join(os.homedir(), '.config', 'kick-chat-translator', 'cws-browser', 'kt-cdp-port'), 'utf8'));
const EDIT = `https://addons.mozilla.org/en-US/developers/addon/${slug}/edit`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const t = targets.find((x) => x.type === 'page' && x.url.startsWith('https://addons.mozilla.org/')) ?? (await (await fetch(`http://127.0.0.1:${PORT}/json/new?${encodeURIComponent(EDIT)}`, { method: 'PUT' })).json());
const ws = new WebSocket(t.webSocketDebuggerUrl);
await new Promise((ok, ko) => ((ws.onopen = ok), (ws.onerror = () => ko(new Error('cannot reach the debug browser')))));
let id = 0;
const pending = new Map();
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  const p = pending.get(m.id);
  if (!p) return;
  pending.delete(m.id);
  if (m.error) p.ko(new Error(m.error.message));
  else p.ok(m.result);
};
const send = (method, params = {}) => new Promise((ok, ko) => (pending.set(++id, { ok, ko }), ws.send(JSON.stringify({ id, method, params }))));
const ev = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
};

await send('Page.bringToFront');
await send('Page.navigate', { url: EDIT });
let page = {};
for (let i = 0; i < 20 && !(page.ready && page.path); i++) {
  await sleep(1000);
  page = await ev(`({ ready: document.readyState === 'complete', path: location.href.startsWith(${JSON.stringify(EDIT)}), token: !!document.querySelector('[name=csrfmiddlewaretoken]') })`).catch(() => ({}));
}
if (!page.path || !page.token) {
  console.error(`amo-previews-web: not signed in to AMO in the debug browser (${(await ev('location.host').catch(() => '?'))}): sign in there by hand, then run again`);
  process.exit(2);
}

// The files reach the page through a file input, never through a tool call.
await ev(`(() => { document.getElementById('kt-up')?.remove(); const i = Object.assign(document.createElement('input'), { type: 'file', id: 'kt-up', multiple: true }); document.body.appendChild(i); })()`);
const { root } = await send('DOM.getDocument', { depth: -1 });
const { nodeId } = await send('DOM.querySelector', { nodeId: root.nodeId, selector: '#kt-up' });
await send('DOM.setFileInputFiles', { nodeId, files: [path.resolve(spec), ...files] });

const result = await ev(`(async () => {
  const names = ${JSON.stringify(names)};
  const picked = [...document.getElementById('kt-up').files];
  const captions = JSON.parse(await picked[0].text());
  const token = document.querySelector('[name=csrfmiddlewaretoken]').value;
  const h = { 'X-Requested-With': 'XMLHttpRequest', 'X-CSRFToken': token };
  const hashes = [];
  for (const [k, name] of names.entries()) {
    const up = new FormData();
    up.append('upload_image', picked[k + 1], name);
    up.append('csrfmiddlewaretoken', token);
    const r = await fetch('/en-US/developers/addon/${slug}/upload_preview', { method: 'POST', body: up, credentials: 'same-origin', headers: h });
    const j = await r.json().catch(() => ({ errors: ['status ' + r.status] }));
    if (!j.upload_hash || (j.errors && j.errors.length)) return { stage: 'upload', name, status: r.status, errors: j.errors };
    hashes.push(j.upload_hash);
  }
  const url = '/en-US/developers/addon/${slug}/edit_media/edit';
  const form = new DOMParser().parseFromString(await (await fetch(url, { credentials: 'same-origin', headers: h })).text(), 'text/html').querySelector('form');
  const fd = new FormData(form);
  fd.set('csrfmiddlewaretoken', token);
  const initial = Number(fd.get('files-INITIAL_FORMS'));
  const old = [];
  for (let i = 0; i < initial; i++) { old.push(Number(fd.get('files-' + i + '-id'))); fd.set('files-' + i + '-DELETE', 'on'); }
  names.forEach((name, k) => {
    const i = initial + k;
    fd.set('files-' + i + '-id', '');
    fd.set('files-' + i + '-upload_hash', hashes[k]);
    fd.set('files-' + i + '-position', String(k + 1));
    for (const [l, t] of Object.entries(captions[name])) fd.set('files-' + i + '-caption_' + l, t);
  });
  fd.set('files-TOTAL_FORMS', String(initial + names.length));
  const r = await fetch(url, { method: 'POST', body: fd, credentials: 'same-origin', headers: h });
  const back = new DOMParser().parseFromString(await r.text(), 'text/html');
  return { stage: 'form', status: r.status, removed: initial, old, errors: [...back.querySelectorAll('.errorlist li')].map((e) => e.textContent.trim()).slice(0, 10) };
})()`);
ws.close();
console.log(JSON.stringify({ ...result, old: result.old?.length }));
if (result.stage !== 'form' || result.status !== 200 || result.errors.length) process.exit(1);

// Read back what the public page serves.
const apiLocale = (l) => l.replace(/-([a-z]+)$/, (_, r) => '-' + r.toUpperCase());
await sleep(3000);
// The public API sits behind a CDN cache of 360 s: a fresh query string skips it.
const previews = ((await (await fetch(`https://addons.mozilla.org/api/v5/addons/addon/${slug}/?fresh=${Date.now()}`)).json()).previews ?? []).sort((a, b) => a.position - b.position);
// A 200 that changed nothing would leave the old ids, captions and count intact.
let bad = previews.length !== names.length || previews.some((p) => result.old.includes(p.id));
previews.forEach((p, k) => {
  const want = captions[names[k]] ?? {};
  const same = Object.keys(want).filter((l) => p.caption?.[apiLocale(l)] === want[l]).length;
  if (same !== Object.keys(want).length) bad = true;
  console.log(`${p.id} @${p.position} ${names[k] ?? '?'} ${p.image_size?.join('x')} captions ${same}/${Object.keys(want).length}`);
});
console.log(`previews: ${result.removed} removed, ${names.length} added, ${previews.length} on the page`);
process.exit(bad ? 1 : 0);
