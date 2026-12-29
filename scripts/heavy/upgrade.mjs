/**
 * Upgrade from every published version to this tree.
 *
 * For each tag, the settings code of that version is bundled and writes what a reader of
 * that version had chosen, into a fake browser storage. The current loadSettings then reads
 * that storage. Seeded: node scripts/heavy/upgrade.mjs [rounds] [seed]. Needs the tags.
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { fakeChrome } from './chrome-store.mjs';

const ROOT = resolve(import.meta.dirname, '../..');
const WORK = join(tmpdir(), `kt-upgrade-${process.pid}`);
const ROUNDS = Number(process.argv[2] ?? 200);
let seed = Number(process.argv[3] ?? 20261227);
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const pick = (a) => a[Math.floor(rnd() * a.length)];

async function bundle(dir, out, zod3) {
  // An import path takes forward slashes, on Windows too.
  const src = dir.replaceAll('\\', '/');
  const has = (f) => existsSync(join(src, f));
  const parts = [`export * as settings from '${src}/shared/settings.ts';`];
  if (has('background/stats.ts')) parts.push(`export * as stats from '${src}/background/stats.ts';`);
  if (has('background/pageStore.ts')) parts.push(`export * as pageStore from '${src}/background/pageStore.ts';`);
  if (has('background/memo.ts')) parts.push(`export * as pageStore from '${src}/background/memo.ts';`);
  await build({
    stdin: { contents: parts.join('\n'), resolveDir: ROOT, loader: 'ts' },
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: out,
    nodePaths: [join(ROOT, 'node_modules')],
    alias: { '~': src, ...(zod3 ? { zod: join(ROOT, 'node_modules/zod/v3/index.js') } : {}) },
    define: { __KT_DEV__: 'false', __KT_METRICS__: 'false' },
    logLevel: 'error',
  });
}

const LANGS = ['fr', 'de', 'ja', 'es', 'ar', 'ko', 'pt-br', 'zh-tw', 'tr', 'ru'];
const NAMES = ['alpha', 'beta_2', 'gamma', 'delta9', 'omega_', '1234'];
const some = (a) => a.filter(() => rnd() < 0.4);
/** Candidates for every key any version ever had: the old schema says which it takes. */
const CANDIDATES = {
  enabled: () => rnd() < 0.5,
  pausedChannels: () => some(NAMES),
  startMode: () => pick(['auto', 'manual']),
  targetLang: () => pick(['auto', ...LANGS]),
  displayStyle: () => pick(['below', 'inline', 'replace', 'hover']),
  showOriginal: () => rnd() < 0.5,
  showSourceBadge: () => rnd() < 0.5,
  showProviderBadge: () => rnd() < 0.5,
  showFloatingBar: () => rnd() < 0.5,
  keepDeleted: () => rnd() < 0.5,
  translatedFontScale: () => pick([0.8, 0.9, 1, 1.15, 1.4]),
  translatedLineHeight: () => pick([1.2, 1.35, 1.6, 2]),
  translatedFont: () => pick(['inherit', 'system', 'serif', 'mono', 'readable']),
  translatedDensity: () => pick(['compact', 'normal', 'roomy']),
  accent: () => pick(['kick', 'cyan', 'violet', 'green', 'amber']),
  chatScheme: () => pick(['auto', 'dark', 'light']),
  rememberChannelLang: () => rnd() < 0.5,
  channelLangs: () => Object.fromEntries(some(NAMES).map((n) => [n, pick(LANGS)])),
  engineMode: () => pick(['local-first', 'cloud-first', 'local-only']),
  localEnabled: () => rnd() < 0.7,
  providerOrder: () => pick([['google'], ['google', 'mymemory'], ['google', 'mymemory', 'lingva'], ['deepl', 'google'], ['mymemory', 'google', 'deepl', 'lingva'], []]),
  deeplApiKey: () => pick(['', 'abcd-1234:fx', 'PRO-key-000']),
  deeplPlan: () => pick(['free', 'pro']),
  deeplSmartRouting: () => rnd() < 0.5,
  deeplBudgetPct: () => pick([0, 50, 100]),
  lingvaInstance: () => pick(['', 'https://lingva.example.test']),
  myMemoryEmail: () => pick(['', 'someone@example.test']),
  minTextLength: () => pick([1, 2, 5, 50]),
  ignoreEnglish: () => rnd() < 0.5,
  ignoreBots: () => rnd() < 0.5,
  extraBots: () => some(NAMES),
  blacklistUsers: () => some(NAMES),
  hideBlockedUsers: () => rnd() < 0.5,
  blockedKeywords: () => some(['!fish', 'good game', 'viewbot*', '草']),
  blacklistChannels: () => some(NAMES),
  whitelistChannels: () => some(NAMES),
  sourceLangAllowlist: () => some(LANGS),
  readLangs: () => some(LANGS),
  glossary: () => some(['草→lol', 'kusa->lol', 'GG => bien joué']),
  cacheMaxEntries: () => pick([100, 5000, 15000, 20000]),
  cacheTtlHours: () => pick([1, 24, 72, 720]),
  concurrency: () => pick([1, 4, 16]),
  perChannelBudgetPerMin: () => pick([10, 200, 2000]),
  pauseWhenHidden: () => rnd() < 0.5,
  debug: () => rnd() < 0.5,
  popupShowsStats: () => rnd() < 0.5,
  usageStats: () => rnd() < 0.5,
  usageStatsAsked: () => rnd() < 0.5,
  helpAsked: () => rnd() < 0.5,
  uiLang: () => pick(['auto', 'en', 'fr', 'ja', 'ar', 'pt', 'ko']),
  composeEnabled: () => rnd() < 0.5,
  composeTargetLang: () => pick(['auto', ...LANGS]),
  composeInsertMode: () => pick(['insert', 'copy']),
  composeInsertKey: () => pick(['tab-and-enter', 'ctrl-enter']),
  favoriteLangs: () => some(LANGS).slice(0, 4),
  showComposerChip: () => rnd() < 0.5,
  connectionMode: () => pick(['auto', 'websocket', 'dom']),
};

const same = (a, b) => JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b));
const sortKeys = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v);

const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { maxBuffer: 1 << 28 });
const tags = String(git('tag', '--sort=v:refname')).trim().split('\n').filter(Boolean);
if (!tags.length) throw new Error('no tags: git fetch --tags first');
rmSync(WORK, { recursive: true, force: true });
mkdirSync(WORK, { recursive: true });
await bundle(join(ROOT, 'src'), join(WORK, 'now.mjs'), false);

const failures = new Map();
let checks = 0;
let cases = 0;
const fail = (tag, what, detail) => {
  const k = `${what}`;
  const f = failures.get(k) ?? { tags: new Set(), n: 0, example: detail };
  f.tags.add(tag);
  f.n++;
  failures.set(k, f);
};

for (const tag of tags) {
  const dir = join(WORK, tag);
  mkdirSync(dir);
  const tar = git('archive', tag, 'src');
  // From inside: GNU tar on Windows takes the C: of a path for a host.
  execFileSync('tar', ['-x'], { cwd: dir, input: tar });
  const zod = JSON.parse(String(git('show', `${tag}:package.json`))).dependencies.zod;
  await bundle(join(dir, 'src'), join(dir, 'old.mjs'), /^\D*3\./.test(zod));
  const chrome = fakeChrome();
  globalThis.chrome = chrome;
  Object.defineProperty(globalThis, 'navigator', { value: { language: 'fr-FR', languages: ['fr-FR'] }, configurable: true });
  const old = await import(pathToFileURL(join(dir, 'old.mjs')));
  const now = await import(pathToFileURL(join(WORK, 'now.mjs')) + `?${tag}`);
  const shape = old.settings.SettingsSchema.shape;

  for (let round = 0; round < ROUNDS; round++) {
    cases++;
    chrome.data.sync.clear();
    chrome.data.local.clear();
    const patch = {};
    const density = rnd();
    for (const [key, make] of Object.entries(CANDIDATES)) {
      if (!(key in shape) || rnd() > density) continue;
      const value = make();
      if (shape[key].safeParse(value).success) patch[key] = value;
    }
    const before = await old.settings.saveSettings(patch);
    let loaded;
    try {
      loaded = await now.settings.loadSettings();
    } catch (e) {
      fail(tag, 'load throws', `${e.message} ${JSON.stringify(patch)}`);
      continue;
    }
    // What the reader had chosen, minus the documented migrations.
    for (const key of Object.keys(patch)) {
      if (!(key in loaded)) continue;
      let want = before[key];
      if (key === 'engineMode' && want === 'local-first' && !('engineModeMoved' in shape)) want = 'cloud-first';
      if (key === 'providerOrder' && !before.lingvaInstance && same(want, ['google', 'mymemory', 'lingva'])) want = ['google', 'mymemory'];
      if (key === 'localEnabled' && loaded.engineMode === 'local-only') want = true;
      checks++;
      if (!same(want, loaded[key])) fail(tag, `upgrade changes ${key}`, `${JSON.stringify(want)} -> ${JSON.stringify(loaded[key])}`);
    }
    // Keys that must be off sync once the new code has read them.
    const synced = JSON.parse(chrome.data.sync.get('kt.settings.v2') ?? '{}');
    checks++;
    if (before.deeplApiKey && loaded.deeplApiKey !== before.deeplApiKey) fail(tag, 'DeepL key lost', '');
    if (synced.deeplApiKey || synced.myMemoryEmail) fail(tag, 'credential still in sync', '');
    const again = await now.settings.loadSettings();
    checks++;
    if (!same(again, loaded)) fail(tag, 'second load differs', '');
    try {
      await now.settings.saveSettings({});
      checks++;
      if (!same(await now.settings.loadSettings(), loaded)) fail(tag, 'save after upgrade changes settings', '');
    } catch (e) {
      fail(tag, 'save after upgrade throws', e.message);
    }

    // A backup made by the old version, restored on this one.
    if (old.settings.exportSettings) {
      chrome.data.sync.clear();
      chrome.data.local.clear();
      await old.settings.saveSettings(patch);
      const file = await old.settings.exportSettings();
      const fileObj = JSON.parse(file);
      // The same device, everything chosen still in place: the import must not take anything away.
      for (const which of ['fresh device', 'same device']) {
        if (which === 'fresh device') {
          chrome.data.sync.clear();
          chrome.data.local.clear();
        } else {
          chrome.data.sync.clear();
          chrome.data.local.clear();
          await old.settings.saveSettings(patch);
          await now.settings.loadSettings();
        }
        try {
          const got = await now.settings.importSettings(file);
          for (const key of Object.keys(patch)) {
            if (!(key in got) || ['deeplApiKey', 'myMemoryEmail', 'lingvaInstance', 'usageStats', 'usageStatsAsked'].includes(key)) continue;
            if (!(key in fileObj)) continue;
            let want = fileObj[key];
            // An older export that blanked the channel lists says nothing about them.
            const blanked = ['pausedChannels', 'channelLangs'].includes(key) && same(want, shape[key].parse(undefined)) && !same(before[key], want);
            // The file gets the one-time move the storage got.
            if (key === 'engineMode' && want === 'local-first' && !('engineModeMoved' in fileObj)) want = 'cloud-first';
            if (blanked) want = which === 'same device' ? before[key] : want;
            checks++;
            if (!same(want, got[key])) fail(tag, `import (${which}) changes ${key}${blanked ? ' that the old export had blanked' : ''}`, `${JSON.stringify(want)} -> ${JSON.stringify(got[key])}`);
          }
        } catch (e) {
          fail(tag, `old export refused (${which})`, `${e.message.slice(0, 200)} ${file.slice(0, 200)}`);
        }
      }
    }
  }

  // Counters and remembered languages of that version, read by this one.
  chrome.data.sync.clear();
  chrome.data.local.clear();
  if (old.stats) {
    const t = new old.stats.StatsTracker();
    await t.load();
    t.recordRequest('google', 'es', 12, false, 'alpha');
    t.recordRequest('google', 'es', 12, true, 'alpha');
    await (t.flush ?? t.persist).call(t);
    const n = new now.stats.StatsTracker();
    try {
      await n.load();
      n.recordRequest('google', 'de', 3, false, 'beta');
      n.recordThrottled();
      const s = n.current();
      checks++;
      if (s.totalRequests !== 3 || s.totalCacheHits !== 1 || s.byLang.es !== 2) fail(tag, 'old counters lost', JSON.stringify(s));
    } catch (e) {
      fail(tag, 'old counters throw', e.message);
    }
  }
  if (old.pageStore?.setLastLang && now.pageStore?.getLastLang) {
    await old.pageStore.setLastLang('alpha', 'ja');
    checks++;
    if ((await now.pageStore.getLastLang('alpha')) !== 'ja') fail(tag, 'remembered channel language lost', '');
  }
}

rmSync(WORK, { recursive: true, force: true });
console.log(`versions ${tags.length}, random settings ${cases}, checks ${checks}, distinct failures ${failures.size}`);
for (const [what, f] of failures) console.log(`- ${what}: ${f.n} times, ${[...f.tags].slice(0, 3).join(' ')}${f.tags.size > 3 ? ` ... (${f.tags.size} versions)` : ''}; e.g. ${f.example}`);
process.exit(failures.size ? 1 : 0);
