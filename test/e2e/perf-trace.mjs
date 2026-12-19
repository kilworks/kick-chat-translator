// UX_KIT=<ux-ui-agent-skills> node test/e2e/perf-trace.mjs <slug> <trace s> <label=extDir|none> ... [--out f.json]
// One browser per build on the same channel, at the same time. After 25 s of warm-up, a Chrome trace of
// <trace s>: style recalcs (count, time, elements, who forced them), CSS selector stats, invalidation reasons.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { chromium } from './playwright.mjs';

const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf(n); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const OUT = opt('--out', null);
const CATS = (opt('--cats', 'devtools.timeline,disabled-by-default-devtools.timeline,disabled-by-default-devtools.timeline.stack,disabled-by-default-blink.debug,disabled-by-default-devtools.timeline.invalidationTracking')).split(',');
const [slug, traceS, ...builds] = argv;
const sleep = (ms) => new Promise((r) => setTimeout(r, Math.max(0, ms)));

async function ouvrir(label, ext) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), `kt-trace-${label}-`));
  const args = ['--no-first-run', '--no-default-browser-check', '--window-position=-2400,-2400', '--disable-backgrounding-occluded-windows', '--disable-features=CalculateNativeWinOcclusion', '--mute-audio', '--autoplay-policy=no-user-gesture-required'];
  if (ext) args.push(`--disable-extensions-except=${ext}`, `--load-extension=${ext}`);
  const ctx = await chromium.launchPersistentContext(profile, { headless: false, viewport: { width: 1400, height: 900 }, args });
  const page = ctx.pages()[0] ?? (await ctx.newPage());
  const cdp = await ctx.newCDPSession(page);
  return { label, ext, ctx, page, cdp, profile };
}

async function tracer(cdp, s) {
  const evs = [];
  const onData = (e) => { for (const x of e.value) evs.push(x); };
  cdp.on('Tracing.dataCollected', onData);
  const fin = new Promise((r) => cdp.once('Tracing.tracingComplete', r));
  await cdp.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: CATS, excludedCategories: ['*'] } });
  await sleep(s * 1000);
  await cdp.send('Tracing.end');
  await fin;
  cdp.off('Tracing.dataCollected', onData);
  return evs;
}

const isExt = (u) => typeof u === 'string' && u.startsWith('chrome-extension://');
function analyser(evs) {
  // Main thread of the renderer: the thread holding most UpdateLayoutTree events.
  const ult = evs.filter((e) => e.name === 'UpdateLayoutTree' && e.ph === 'X');
  const parTid = new Map();
  for (const e of ult) parTid.set(`${e.pid}:${e.tid}`, (parTid.get(`${e.pid}:${e.tid}`) ?? 0) + 1);
  const main = [...parTid].sort((a, b) => b[1] - a[1])[0]?.[0];
  const surMain = (e) => `${e.pid}:${e.tid}` === main;
  const u = ult.filter(surMain);
  const lay = evs.filter((e) => e.name === 'Layout' && e.ph === 'X' && surMain(e));
  const forcees = { ext: { n: 0, us: 0, fns: {} }, page: { n: 0, us: 0 }, frame: { n: 0, us: 0 } };
  const qui = (e) => {
    const st = e.args?.beginData?.stackTrace ?? e.args?.data?.stackTrace;
    if (!st?.length) return { k: 'frame' };
    const f = st.find((x) => x.url) ?? st[0];
    return isExt(f.url) ? { k: 'ext', fn: `${st[0].functionName || '(anon)'}:${st[0].lineNumber}<-${(st[1]?.functionName) || ''}` } : { k: 'page' };
  };
  for (const e of [...u, ...lay]) {
    const q = qui(e);
    forcees[q.k].n++; forcees[q.k].us += e.dur ?? 0;
    if (q.fn) forcees.ext.fns[q.fn] = (forcees.ext.fns[q.fn] ?? 0) + (e.dur ?? 0);
  }
  // Selector stats: one SelectorStats event per recalc, timings per selector.
  const sel = new Map();
  for (const e of evs.filter((x) => x.name === 'SelectorStats' && surMain(x))) {
    for (const t of e.args?.selector_stats?.selector_timings ?? []) {
      const k = t.selector;
      const a = sel.get(k) ?? { us: 0, essais: 0, ok: 0, rejet: 0 };
      a.us += t['elapsed (us)'] ?? 0; a.essais += t.match_attempts ?? 0; a.ok += t.match_count ?? 0; a.rejet += t.fast_reject_count ?? 0;
      sel.set(k, a);
    }
  }
  const selTot = [...sel.values()].reduce((a, x) => a + x.us, 0);
  const selKt = [...sel].filter(([k]) => /kt-/.test(k)).reduce((a, [, x]) => a + x.us, 0);
  // Invalidations: what changed to make the style dirty.
  const inval = {};
  for (const e of evs.filter((x) => /InvalidationTracking/.test(x.name) && surMain(x))) {
    const d = e.args?.data ?? {};
    const k = `${e.name.replace('InvalidationTracking', '')}|${d.reason ?? ''}|${d.changedAttribute ?? ''}${d.changedClass ? '.' + d.changedClass : ''}${d.changedId ? '#' + d.changedId : ''}${d.changedPseudo ? ':' + d.changedPseudo : ''}|${(d.nodeName ?? '').slice(0, 40)}`;
    inval[k] = (inval[k] ?? 0) + 1;
  }
  const ms = (us) => Math.round(us / 100) / 10;
  return {
    recalcs: u.length, recalcMs: ms(u.reduce((a, e) => a + (e.dur ?? 0), 0)), elements: u.reduce((a, e) => a + (e.args?.elementCount ?? 0), 0),
    layouts: lay.length, layoutMs: ms(lay.reduce((a, e) => a + (e.dur ?? 0), 0)),
    forcees: { ext: { n: forcees.ext.n, ms: ms(forcees.ext.us), top: Object.entries(forcees.ext.fns).sort((a, b) => b[1] - a[1]).slice(0, 12).map(([k, v]) => `${ms(v)} ${k}`) }, page: { n: forcees.page.n, ms: ms(forcees.page.us) }, frame: { n: forcees.frame.n, ms: ms(forcees.frame.us) } },
    selecteurs: { totalMs: ms(selTot), ktMs: ms(selKt), top: [...sel].sort((a, b) => b[1].us - a[1].us).slice(0, 25).map(([k, x]) => `${ms(x.us)}ms ${x.essais}/${x.ok}/${x.rejet} ${k.slice(0, 110)}`) },
    invalidations: Object.entries(inval).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => `${v} ${k}`),
  };
}

const B = builds.map((b) => { const [l, p] = b.split('='); return { l, p: p === 'none' ? null : path.resolve(p) }; });
const ctxs = await Promise.all(B.map((b) => ouvrir(b.l, b.p)));
const res = {};
try {
  await Promise.all(ctxs.map(async (c) => {
    await c.page.goto(`https://kick.com/${slug}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await c.page.waitForSelector('#channel-chatroom [data-index]', { state: 'attached', timeout: 60000 });
  }));
  await sleep(25000);
  const rowsAvant = await Promise.all(ctxs.map((c) => c.page.evaluate(() => document.querySelector('#channel-chatroom [data-index]:last-child')?.getAttribute('data-index'))));
  const traces = await Promise.all(ctxs.map((c) => tracer(c.cdp, Number(traceS))));
  ctxs.forEach((c, i) => { res[c.label] = analyser(traces[i]); res[c.label].evenements = traces[i].length; });
} catch (e) {
  console.log('ERREUR', e.message.slice(0, 400));
} finally {
  if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
  await Promise.all(ctxs.map(async (c) => { await c.ctx.close().catch(() => {}); fs.rmSync(c.profile, { recursive: true, force: true, maxRetries: 20, retryDelay: 250 }); }));
}
for (const [l, r] of Object.entries(res)) {
  console.log(`== ${l}: ${r.evenements} ev, recalcs ${r.recalcs} (${r.recalcMs} ms, ${r.elements} elements), layouts ${r.layouts} (${r.layoutMs} ms)`);
  console.log('  forcees', JSON.stringify(r.forcees));
  console.log('  selecteurs total', r.selecteurs.totalMs, 'ms, dont kt-', r.selecteurs.ktMs, 'ms');
  for (const s of r.selecteurs.top.slice(0, 15)) console.log('   ', s);
  console.log('  invalidations');
  for (const s of r.invalidations.slice(0, 22)) console.log('   ', s);
}
