// Read-only: list the images of a Chrome Web Store listing draft (debug Brave over CDP) and match each one
// against the repo's store/chrome/images by a 64x40 grayscale fingerprint (mean absolute difference, 0..255).
// usage: node .claude/skills/publish-stores/tools/cws-images.mjs <itemId> store/chrome/images <outDir>   (debug Brave from `cws-listing.mjs launch`;
// KCT nkkjmbkmacbdkboijmnhjnblcaiclhni, TCT cbfmiinjkceibkpdodaegnmpbeiempib). Expect 0.0 per listed image; the 128 px icon has no repo match (~70-80).
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { pageProblem } from '../../../../scripts/stores/privacy-form.mjs'

const [ITEM, IMGDIR, OUT] = process.argv.slice(2)
const K = path.join(os.homedir(), '.config/kick-chat-translator')
const PORT = fs.readFileSync(path.join(K, 'cws-browser/kt-cdp-port'), 'utf8').trim()
const PUB = JSON.parse(fs.readFileSync(path.join(K, 'cws.json'), 'utf8')).publisherId
fs.mkdirSync(OUT, { recursive: true })

const base = `http://127.0.0.1:${PORT}`
const url = `https://chrome.google.com/webstore/devconsole/${PUB}/${ITEM}/edit`
const t = await (await fetch(`${base}/json/new?${encodeURI(url)}`, { method: 'PUT' })).json()
const ws = new WebSocket(t.webSocketDebuggerUrl)
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
let id = 0
const pending = new Map()
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value

let imgs = []
let problem = ''
let signIn = false
try {
  for (let i = 0; i < 40; i++) {
    await new Promise((r) => setTimeout(r, 1500))
    imgs = await evaluate(`[...document.querySelectorAll('img')].map(i => i.currentSrc || i.src).filter(s => /googleusercontent/.test(s))`) || []
    problem = pageProblem((await evaluate(`({ url: location.href, text: document.body?.innerText ?? '' })`)) ?? { url: '', text: '' }, url)
    signIn = /sign-in/.test(problem)
    if (signIn || imgs.length >= 5) break
  }
} finally {
  // Closing the browser's last tab quits it, and the next CDP step then gets ECONNREFUSED (2026-12-03).
  const pages = (await (await fetch(`${base}/json`)).json()).filter((x) => x.type === 'page')
  // The sign-in page stays open: a person has to use it.
  if (pages.length > 1 && !signIn) await fetch(`${base}/json/close/${t.id}`).catch(() => {})
  ws.close()
}
if (!problem && imgs.length < 5) problem = `Only ${imgs.length} image(s) after a minute: the listing did not load, nothing was compared.`
if (problem) {
  console.error(problem)
  process.exit(3)
}
imgs = [...new Set(imgs.map((s) => s.replace(/=[^/=]*$/, '')))]
console.log('dashboard images:', imgs.length)

const { pathToFileURL } = await import('node:url')
const { chromium } = await import(pathToFileURL(path.join(process.env.UX_KIT || path.join(os.homedir(), '.claude/ux-ui-agent-skills'), 'node_modules/playwright/index.mjs')).href)
const b = await chromium.launch()
const p = await b.newPage()
const finger = (dataUrl) => p.evaluate(async (u) => {
  const im = new Image(); im.src = u; await im.decode()
  const c = document.createElement('canvas'); c.width = 64; c.height = 40
  const g = c.getContext('2d'); g.drawImage(im, 0, 0, 64, 40)
  const d = g.getImageData(0, 0, 64, 40).data; const a = []
  for (let k = 0; k < d.length; k += 4) a.push(Math.round(0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]))
  return { w: im.naturalWidth, h: im.naturalHeight, a }
}, dataUrl)
const local = []
for (const f of fs.readdirSync(IMGDIR).filter((f) => f.endsWith('.png'))) {
  local.push({ f, ...(await finger('data:image/png;base64,' + fs.readFileSync(path.join(IMGDIR, f)).toString('base64'))) })
}
let n = 0
for (const s of imgs) {
  const r = await fetch(s + '=s0')
  if (!r.ok) { console.log('fetch', r.status, 'image', ++n); continue }
  const buf = Buffer.from(await r.arrayBuffer())
  const type = r.headers.get('content-type') || 'image/png'
  fs.writeFileSync(path.join(OUT, `cws-${++n}.${type.split('/')[1]}`), buf)
  const fp = await finger(`data:${type};base64,` + buf.toString('base64'))
  const best = local.map((l) => ({ f: l.f, d: l.a.reduce((s2, v, k) => s2 + Math.abs(v - fp.a[k]), 0) / fp.a.length, size: `${l.w}x${l.h}` }))
    .sort((x, y) => x.d - y.d)[0]
  console.log(`image ${n} ${fp.w}x${fp.h} -> ${best.f} (${best.size}) diff ${best.d.toFixed(1)}`)
}
await b.close()
