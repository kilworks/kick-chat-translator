// UX_KIT=<ux-ui-agent-skills> node test/e2e/perf-probe.mjs <slug> <duree s> <echantillon s> <label=extDir|none> ... [--profil s] [--bas ms] [--out f.json]
// Same Kick channel opened at the same time in one browser per build, so every build sees the same chat.
// Per sample: renderer counters (CDP Performance), rows Kick added, long tasks, chat mutations, our DOM state.
// Real engines (the extension translates for real): keep runs short.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from './playwright.mjs';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const PROFIL = Number(opt('--profil', 0));
const OUT = opt('--out', null);
const BAS_MS = Number(opt('--bas', 0));
const [slug, dureeS, echS, ...builds] = argv;
const DUREE = Number(dureeS), ECH = Number(echS);
const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

const SONDE = `(() => {
  if (window.__p) return;
  const S = (window.__p = { rows: 0, removed: 0, attr: {}, longues: 0, longuesMs: 0, longueMax: 0, corps: 0, corpsEnr: 0, cible: null, corpsCible: null, remplaces: 0, chars: 0, theme: 0, themeAttr: {}, remontees: 0, vus: new Set(), chargements: 0, basN: 0, basHaut: 0, basMax: 0, basSerie: 0, basSerieMax: 0, avecTr: new Set(), remTr: 0, remTrImage1: 0, remHaut: 0, remBas: 0, remMilieu: 0, tMont: new Map(), lat: [] });
  const TRS = '.kt-translation, .kt-translation-inline, .kt-translation-replace';
  const cleR = (r) => (r.querySelector('button[title]')?.getAttribute('title') ?? '') + '|' + [...r.querySelectorAll('span.font-normal')].map((x) => [...x.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('')).join(' ').trim();
    const themeObs = new MutationObserver((recs) => { S.theme++; for (const r of recs) { const k = r.target.tagName + '.' + r.attributeName; S.themeAttr[k] = (S.themeAttr[k] || 0) + 1; } });
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) { S.longues++; S.longuesMs += e.duration; S.longueMax = Math.max(S.longueMax, e.duration); } }).observe({ type: 'longtask' }); } catch {}
  const obs = new MutationObserver((recs) => {
    for (const r of recs) {
      if (r.type === 'attributes') { S.attr[r.attributeName] = (S.attr[r.attributeName] || 0) + 1; continue; }
      if (r.type === 'characterData') { S.chars++; continue; }
      for (const n of r.addedNodes) { if (n.nodeType !== 1) continue; if (n.classList.contains('kt-loading')) S.chargements++; if (/kt-translation/.test(n.className)) { const r0 = n.closest('[data-index]'); if (r0) { const k0 = cleR(r0); if (!S.avecTr.has(k0) && S.tMont.has(k0)) S.lat.push(performance.now() - S.tMont.get(k0)); S.avecTr.add(k0); } if (S.avecTr.size > 5000) S.avecTr.delete(S.avecTr.values().next().value); } if (!n.hasAttribute('data-index')) continue; S.rows++; const k = cleR(n); if (k.length > 1 && !S.tMont.has(k)) { S.tMont.set(k, performance.now()); if (S.tMont.size > 3000) S.tMont.delete(S.tMont.keys().next().value); } if (k.length > 1) { if (S.vus.has(k)) { S.remontees++; const fr = [...n.parentElement.children].map((x) => +x.getAttribute('data-index')).filter((x) => !isNaN(x)); const i = +n.getAttribute('data-index'); const lo = Math.min(...fr), hi = Math.max(...fr); if (i - lo < 3) S.remHaut++; else if (hi - i < 3) S.remBas++; else S.remMilieu++; if (S.avecTr.has(k)) { S.remTr++; requestAnimationFrame(() => { if (n.querySelector(TRS)) S.remTrImage1++; }); } } else { S.vus.add(k); if (S.vus.size > 5000) S.vus.delete(S.vus.values().next().value); } } }
      for (const n of r.removedNodes) if (n.nodeType === 1 && n.hasAttribute('data-index')) S.removed++;
    }
  });
  const corps = new MutationObserver((recs) => { S.corps++; S.corpsEnr += recs.length; });
  setInterval(() => {
    const ps = [...document.querySelectorAll('#channel-chatroom')];
    const c = ps.find((p) => p.querySelector('[data-index]') && (!p.checkVisibility || p.checkVisibility())) ?? ps[0];
    if (c && c !== S.cible) { obs.disconnect(); obs.observe(c, { childList: true, subtree: true, attributes: true, characterData: true }); S.cible = c; }
    if (document.body && document.body !== S.corpsCible) { corps.disconnect(); corps.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true }); S.corpsCible = document.body; themeObs.disconnect(); for (const t of [document.documentElement, document.body]) themeObs.observe(t, { attributes: true, attributeFilter: ['class', 'style', 'data-theme'] }); }
  }, 500);
  if (window.__basMs) setInterval(() => { const l = document.querySelector('#chatroom-messages'); if (!l) return; const g = l.scrollHeight - l.scrollTop - l.clientHeight; S.basN++; if (g > 4) { S.basHaut++; S.basSerie++; S.basSerieMax = Math.max(S.basSerieMax, S.basSerie); } else S.basSerie = 0; S.basMax = Math.max(S.basMax, Math.round(g)); }, window.__basMs);
  S.vider = () => {
    const l = document.querySelector('#chatroom-messages');
    const o = { rows: S.rows, removed: S.removed, attr: S.attr, chars: S.chars, longues: S.longues, longuesMs: Math.round(S.longuesMs), longueMax: Math.round(S.longueMax), corps: S.corps, corpsEnr: S.corpsEnr, theme: S.theme, themeAttr: S.themeAttr, lat: S.lat.map(Math.round), remontees: S.remontees, remTr: S.remTr, remTrImage1: S.remTrImage1, remHaut: S.remHaut, remBas: S.remBas, remMilieu: S.remMilieu, chargements: S.chargements, basN: S.basN, basHaut: S.basHaut, basMax: S.basMax, basSerieMax: S.basSerieMax,
      kt: document.querySelectorAll('.kt-translation, .kt-translation-inline, .kt-translation-replace').length,
      ktLoading: document.querySelectorAll('.kt-loading').length,
      ktAll: document.querySelectorAll('[class*="kt-"], [id^="kt-"]').length,
      rowsDom: document.querySelectorAll('#channel-chatroom div[data-index]').length,
      listH: l ? Math.round(l.getBoundingClientRect().height) : null, pad: l?.style.paddingBottom ?? null,
      bas: l ? Math.round(l.scrollHeight - l.scrollTop - l.clientHeight) : null,
      vis: document.visibilityState };
    Object.assign(S, { rows: 0, removed: 0, attr: {}, chars: 0, longues: 0, longuesMs: 0, longueMax: 0, corps: 0, corpsEnr: 0, theme: 0, themeAttr: {}, lat: [], remontees: 0, remTr: 0, remTrImage1: 0, remHaut: 0, remBas: 0, remMilieu: 0, chargements: 0, basN: 0, basHaut: 0, basMax: 0, basSerieMax: 0 });
    return o;
  };
})();`;

const RECON = () => {
  const q = (s) => document.querySelectorAll(s).length;
  const rows = [...document.querySelectorAll('#channel-chatroom div[data-index]')];
  const last = rows.at(-1);
  const chaine = [];
  for (let e = last; e && e.id !== 'channel-chatroom' && chaine.length < 14; e = e.parentElement) {
    const cs = getComputedStyle(e);
    chaine.push(`${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}.${String(e.className).slice(0, 70)} [${cs.position}${cs.transform !== 'none' ? ' tf' : ''}${/(auto|scroll)/.test(cs.overflowY) ? ' scroll' : ''}] kids=${e.children.length}`);
  }
  const frac = (s) => rows.length ? `${rows.filter((r) => r.querySelector(s)).length}/${rows.length}` : '0/0';
  return {
    url: location.pathname,
    counts: { chatroom: q('#channel-chatroom'), messages: q('#chatroom-messages'), rows: rows.length, noScroll: q('#channel-chatroom .no-scrollbar'), virtuoso: q('#channel-chatroom [class*="virtuoso"]'), input: q('[data-testid="chat-input"]'), chatId: q('[data-chat-id]'), testidMsgs: q('[data-testid="chat-messages"]') },
    selecteurs: { fontNormal: frac('span.font-normal'), buttonTitle: frac('button[title]'), cible: frac('div.w-full.min-w-0.shrink-0'), group: frac('div.group'), seventv: frac('span.seventv-text-token') },
    indices: rows.slice(0, 3).map((r) => r.getAttribute('data-index')).concat(['...'], rows.slice(-3).map((r) => r.getAttribute('data-index'))),
    chaine,
    ligne: last ? last.outerHTML.slice(0, 2500) : null,
  };
};

async function ouvrir(label, ext) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), `kt-probe-${label}-`));
  const args = ['--no-first-run', '--no-default-browser-check', '--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion', '--mute-audio', '--autoplay-policy=no-user-gesture-required'];
  if (ext) args.push(`--disable-extensions-except=${ext}`, `--load-extension=${ext}`);
  const ctx = await chromium.launchPersistentContext(profile, { headless: false, viewport: { width: 1400, height: 900 }, args });
  if (BAS_MS) await ctx.addInitScript(`window.__basMs = ${BAS_MS};`);
  await ctx.addInitScript(SONDE);
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  const cdp = await ctx.newCDPSession(page);
  return { label, ext, ctx, page, cdp, profile };
}

const lireMet = async (cdp) => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));

async function profil(cdp, s) {
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.setSamplingInterval', { interval: 500 });
  await cdp.send('Profiler.start');
  await sleep(s * 1000);
  const { profile } = await cdp.send('Profiler.stop');
  await cdp.send('Profiler.disable');
  const nodes = new Map(profile.nodes.map((n) => [n.id, n]));
  const parent = new Map();
  for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  const self = new Map();
  for (let i = 0; i < profile.samples.length; i++) self.set(profile.samples[i], (self.get(profile.samples[i]) ?? 0) + (profile.timeDeltas[i + 1] ?? 0));
  const SP = ['(idle)', '(program)', '(garbage collector)', '(root)'];
  const porteur = (id) => { for (let x = id; x !== undefined; x = parent.get(x)) if (nodes.get(x).callFrame.url) return nodes.get(x).callFrame; return null; };
  // Inclusive time per extension function: every frame on the stack of a sample, counted once per sample.
  const cat = {}, fns = new Map(), incl = new Map();
  for (const [id, us] of self) {
    const cf = nodes.get(id).callFrame;
    const f = SP.includes(cf.functionName) ? null : porteur(id);
    const c = !f ? (SP.includes(cf.functionName) ? cf.functionName : 'natif') : f.url.startsWith('chrome-extension://') ? 'extension' : 'page';
    cat[c] = (cat[c] ?? 0) + us;
    if (f && f.url.startsWith('chrome-extension://')) {
      const k = `${f.functionName || '(anon)'}:${f.lineNumber + 1}${cf.url ? '' : ' <' + cf.functionName + '>'}`;
      fns.set(k, (fns.get(k) ?? 0) + us);
    }
    const vus = new Set();
    for (let x = id; x !== undefined; x = parent.get(x)) {
      const fr = nodes.get(x).callFrame;
      if (!fr.url.startsWith('chrome-extension://')) continue;
      const k = `${fr.functionName || '(anon)'}:${fr.lineNumber + 1}`;
      if (vus.has(k)) continue;
      vus.add(k);
      incl.set(k, (incl.get(k) ?? 0) + us);
    }
  }
  const ms = (us) => Math.round(us / 100) / 10;
  return { s, cat: Object.fromEntries(Object.entries(cat).map(([k, v]) => [k, ms(v)])), selfTop: [...fns].sort((a, b) => b[1] - a[1]).slice(0, 25).map(([k, v]) => `${ms(v)} ${k}`), inclTop: [...incl].sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => `${ms(v)} ${k}`) };
}

const B = builds.map((b) => { const [l, p] = b.split('='); return { l, p: p === 'none' ? null : path.resolve(p) }; });
const ctxs = await Promise.all(B.map((b) => ouvrir(b.l, b.p)));
const res = { slug, duree: DUREE, ech: ECH, builds: B, recon: null, passes: {} };
try {
  await Promise.all(ctxs.map(async (c) => {
    await c.page.goto(`https://kick.com/${slug}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await c.page.waitForSelector('#channel-chatroom [data-index]', { state: 'attached', timeout: 60000 });
    // On a busy PC the script has started 30 to 90 s late: samples taken before it works would dilute every figure.
    if (c.ext) await c.page.waitForSelector('#kt-inject-style', { state: 'attached', timeout: 180000 });
  }));
  await sleep(10000);
  res.recon = await ctxs[0].page.evaluate(RECON);
  console.log('RECON', JSON.stringify({ ...res.recon, ligne: undefined }, null, 1));
  for (const c of ctxs) {
    await c.cdp.send('Performance.enable');
    await c.page.evaluate(() => window.__p.vider());
    c.prec = await lireMet(c.cdp);
    c.t = Date.now();
    res.passes[c.label] = [];
  }
  const t0 = Date.now();
  const nEch = Math.floor(DUREE / ECH);
  const kProfil = PROFIL ? Math.max(1, Math.floor(nEch / 2)) : -1;
  for (let k = 1; k <= nEch; k++) {
    if (k === kProfil) {
      const pr = await Promise.all(ctxs.map((c) => (c.ext ? profil(c.cdp, PROFIL) : null)));
      ctxs.forEach((c, i) => { if (pr[i]) (res.profils ??= {})[c.label] = pr[i]; });
    }
    await sleep(t0 + k * ECH * 1000 - Date.now());
    await Promise.all(ctxs.map(async (c) => {
      const m = await lireMet(c.cdp);
      const s = await c.page.evaluate(() => window.__p.vider());
      const dt = (Date.now() - c.t) / 1000;
      const d = (k2) => m[k2] - c.prec[k2];
      const t = { t: Math.round((Date.now() - t0) / 1000), prof: k === kProfil, scriptMs: Math.round(d('ScriptDuration') * 1000), taskMs: Math.round(d('TaskDuration') * 1000), layouts: d('LayoutCount'), layoutMs: Math.round(d('LayoutDuration') * 1000), styles: d('RecalcStyleCount'), styleMs: Math.round(d('RecalcStyleDuration') * 1000), tasMB: +(m.JSHeapUsedSize / 1048576).toFixed(1), noeuds: m.Nodes, ecouteurs: m.JSEventListeners, dt: +dt.toFixed(1), ...s };
      res.passes[c.label].push(t);
      c.prec = m; c.t = Date.now();
    }));
    console.log(`t=${k * ECH}`, ctxs.map((c) => { const t = res.passes[c.label].at(-1); return `${c.label}: rows ${t.rows} script ${t.scriptMs} task ${t.taskMs} lay ${t.layouts} sty ${t.styles} long ${t.longues}/${t.longuesMs} kt ${t.kt} nodes ${t.noeuds} rem ${t.remontees} load ${t.chargements} bas>4 ${t.basHaut}/${t.basN} max ${t.basMax} serie ${t.basSerieMax} heap ${t.tasMB} theme ${t.theme} corps ${t.corps} pad ${t.pad} h ${t.listH} bas ${t.bas}`; }).join(' | '));
  }
} catch (e) {
  console.log('ERREUR', e.message.slice(0, 400));
  res.erreur = e.message;
} finally {
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  await Promise.all(ctxs.map(async (c) => { await c.ctx.close().catch(() => {}); fs.rmSync(c.profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); }));
}
if (res.profils) for (const [l, p] of Object.entries(res.profils)) console.log('PROFIL', l, JSON.stringify(p.cat), '\n  self:', p.selfTop.slice(0, 12).join(' ; '), '\n  incl:', p.inclTop.slice(0, 15).join(' ; '));
// Totals per build over non-profiled samples, per 100 rows Kick added.
for (const [l, ts] of Object.entries(res.passes)) {
  const u = ts.filter((t) => !t.prof);
  const L = u.flatMap((t) => t.lat ?? []).sort((a, b) => a - b);
  const q = (p) => (L.length ? L[Math.min(L.length - 1, Math.floor(p * L.length))] : null);
  if (L.length) console.log(`LATENCE ${l}: ${L.length} lignes traduites, p25 ${q(0.25)} p50 ${q(0.5)} p75 ${q(0.75)} p90 ${q(0.9)} p95 ${q(0.95)} ms, >250 ms ${L.filter((x) => x > 250).length}, >1000 ms ${L.filter((x) => x > 1000).length}`);
  const sum = (k) => u.reduce((a, t) => a + (t[k] ?? 0), 0);
  const rows = sum('rows');
  const per = (k) => (rows ? Math.round((sum(k) * 100) / rows) : null);
  console.log(`TOTAL ${l}: ${u.length} ech, ${rows} rangees, par 100 rangees : script ${per('scriptMs')} ms, task ${per('taskMs')} ms, layouts ${per('layouts')}, styles ${per('styles')}, longues ${sum('longues')} (${sum('longuesMs')} ms), corps ${per('corpsEnr')} enr, remontees ${sum('remontees')} (haut ${sum('remHaut')} bas ${sum('remBas')} milieu ${sum('remMilieu')}, deja traduites ${sum('remTr')} dont traduction a la 1re image ${sum('remTrImage1')}), chargements ${sum('chargements')}, styleMs ${per('styleMs')}, layoutMs ${per('layoutMs')}, bas>4 ${sum('basHaut')}/${sum('basN')} serieMax ${Math.max(0, ...u.map((t) => t.basSerieMax ?? 0))}`);
}
