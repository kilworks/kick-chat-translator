/**
 * Damaged storage, at volume. Every stored record the extension reads back is damaged at
 * random; the properties: nothing throws, a damaged field costs that field only, and
 * the next save works. node scripts/heavy/fuzz-storage.mjs [n] [seed]
 */
import { fakeChrome } from './chrome-store.mjs';
import { loadModules, seeded } from './bundle.mjs';

const N = Number(process.argv[2] ?? 100_000);
const { rnd, pick, int } = seeded(Number(process.argv[3] ?? 20261227));
const chrome = fakeChrome();
globalThis.chrome = chrome;
Object.defineProperty(globalThis, 'navigator', { value: { language: 'fr-FR', languages: ['fr-FR'] }, configurable: true });
const m = await loadModules({ settings: 'shared/settings.ts', stats: 'background/stats.ts', pageStore: 'background/pageStore.ts', memo: 'background/memo.ts' });
const { settings } = m;
const pageStore = m.pageStore ?? m.memo;

const junk = (depth = 0) =>
  pick([
    null, true, false, 0, -1, 1, 3.5, 17, 1e9, '', 'x', 'auto', 'future-value', 'en', '__proto__', 'constructor',
    'http://a', [], ['a'], [1], [null], {}, { a: 1 }, { __proto__: null, x: 'y' }, 'é'.repeat(30),
    depth < 1 ? [junk(1), junk(1)] : 'y',
    depth < 1 ? { alpha: junk(1) } : 7,
  ]);

/** A set of choices unlike the defaults in every field a reader can reach. */
const CHOSEN = {
  enabled: false, pausedChannels: ['alpha'], startMode: 'manual', targetLang: 'ja', displayStyle: 'inline', showOriginal: false,
  showSourceBadge: false, showProviderBadge: true, showFloatingBar: false, keepDeleted: true, translatedFontScale: 1.2,
  translatedLineHeight: 1.6, translatedFont: 'mono', translatedDensity: 'roomy', accent: 'amber', chatScheme: 'light',
  rememberChannelLang: true, channelLangs: { alpha: 'de' }, engineMode: 'local-first', localEnabled: true,
  providerOrder: ['mymemory', 'google'], deeplPlan: 'pro', deeplSmartRouting: false, lingvaInstance: 'https://lingva.example.test',
  minTextLength: 5, ignoreEnglish: false, ignoreBots: false, extraBots: ['bot_a'], blacklistUsers: ['someone'], hideBlockedUsers: true,
  blockedKeywords: ['!fish'], blacklistChannels: ['beta'], whitelistChannels: ['alpha'], sourceLangAllowlist: ['es'], readLangs: ['de'],
  glossary: ['a->b'], cacheMaxEntries: 100, cacheTtlHours: 1, concurrency: 1, perChannelBudgetPerMin: 10, pauseWhenHidden: false,
  debug: true, popupShowsStats: false, usageStats: true, usageStatsAsked: true, helpAsked: true, uiLang: 'ja', composeEnabled: false,
  composeTargetLang: 'ko', composeInsertMode: 'copy', composeInsertKey: 'ctrl-enter', favoriteLangs: ['fr'], showComposerChip: false,
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const failures = new Map();
const fail = (what, detail) => {
  const f = failures.get(what) ?? { n: 0, example: detail };
  f.n++;
  if (detail.length < f.example.length) f.example = detail;
  failures.set(what, f);
};

const KEYS = Object.keys(settings.SettingsSchema.shape);
const chosen = Object.fromEntries(Object.entries(CHOSEN).filter(([k]) => KEYS.includes(k) && settings.SettingsSchema.shape[k].safeParse(CHOSEN[k]).success));
let done = 0;
const count = { settings: 0, local: 0, stats: 0, lastlang: 0, file: 0 };

while (done < N) {
  done++;
  const kind = pick(['settings', 'settings', 'settings', 'local', 'stats', 'lastlang', 'file']);
  count[kind]++;
  chrome.data.sync.clear();
  chrome.data.local.clear();
  if (kind === 'settings') {
    const stored = { ...chosen, engineModeMoved: true };
    const damaged = [];
    for (let i = rnd() < 0.7 ? 1 : 1 + int(6); i > 0; i--) {
      const k = pick(KEYS);
      stored[k] = junk();
      damaged.push(k);
    }
    chrome.data.sync.set('kt.settings.v2', JSON.stringify(rnd() < 0.02 ? junk() : stored));
    const raw = chrome.data.sync.get('kt.settings.v2');
    try {
      const got = await settings.loadSettings();
      if (raw.startsWith('{') && raw.includes('pausedChannels')) {
        // localEnabled can be forced on by local-only; engineMode moved by a damaged flag.
        const lost = Object.keys(chosen).filter((k) => !damaged.includes(k) && !['deeplApiKey', 'myMemoryEmail', 'engineMode', 'localEnabled'].includes(k) && !same(got[k], chosen[k]));
        if (lost.length) fail('a damaged field erases others', JSON.stringify({ damaged: damaged[0], value: stored[damaged[0]] }));
      }
      await settings.saveSettings({ showOriginal: true });
      const after = JSON.parse(chrome.data.sync.get('kt.settings.v2'));
      // What was not read is still there; the key and the address never are, and a load sets the engine mark.
      const dropped = damaged.filter((k) => !['deeplApiKey', 'myMemoryEmail', 'engineModeMoved', 'showOriginal', 'engineMode', 'localEnabled'].includes(k) && raw.includes('pausedChannels') && !same(after[k], JSON.parse(raw)[k]));
      if (dropped.length) fail('a save drops a stored value it did not change', JSON.stringify({ key: dropped[0], value: JSON.parse(raw)[dropped[0]] }));
      if ((await settings.loadSettings()).showOriginal !== true) fail('save after damage does not hold', raw);
    } catch (e) {
      fail(`settings throw: ${e.constructor.name}`, `${e.message.slice(0, 80)} ${JSON.stringify(damaged)} ${JSON.stringify(damaged.map((k) => stored[k]))}`);
    }
  } else if (kind === 'local') {
    const key = pick(['kt.deeplKey.v1', 'kt.myMemoryEmail.v1', 'kt.engineMoved.v1', 'kt.lingvaCleaned.v1']);
    const v = junk();
    chrome.data.sync.set('kt.settings.v2', JSON.stringify(chosen));
    chrome.data.local.set(key, JSON.stringify(v));
    try {
      await settings.loadSettings();
      await settings.saveSettings({ showOriginal: true });
    } catch (e) {
      fail(`a damaged local value blocks saving (${key})`, JSON.stringify(v));
    }
  } else if (kind === 'stats') {
    const day = new Date().toISOString().slice(0, 10);
    const good = { totalRequests: 5, totalCacheHits: 1, totalErrors: 0, byProvider: { google: 4 }, byLang: { es: 5 }, byChannel: { a: 5 }, charsSent: 10, todayKey: rnd() < 0.7 ? day : '2026-01-01', history: [{ day: '2026-01-01', requests: 1, cacheHits: 0 }] };
    const k = pick([...Object.keys(good), 'all']);
    let stored = { ...good };
    const v = junk();
    if (k === 'all') stored = v;
    else if (rnd() < 0.3) delete stored[k];
    else stored[k] = v;
    chrome.data.local.set('kt.stats.v1', JSON.stringify(stored));
    const t = new m.stats.StatsTracker();
    try {
      await t.load();
      t.recordRequest('google', 'de', 3, false, 'beta');
      t.recordRequest('local', 'es', 3, true, 'beta');
      t.recordError();
      t.recordThrottled();
      const s = t.current();
      // What the popup and the options page do with it.
      Object.entries(s.byLang).reduce((a, [, n]) => a + n, 0);
      (s.history ?? []).map((d) => d.requests);
      await t.flush();
    } catch (e) {
      fail(`damaged counters throw (${k})`, `${e.message.slice(0, 80)} ${JSON.stringify(v)}`);
    }
  } else if (kind === 'lastlang') {
    const v = rnd() < 0.5 ? junk() : [['alpha', 'ja'], junk()];
    chrome.data.local.set('kt.lastlang.v2', JSON.stringify(v));
    try {
      await pageStore.getLastLang('alpha');
      await pageStore.setLastLang('beta', 'fr');
      if ((await pageStore.getLastLang('beta')) !== 'fr') fail('lastlang not held after damage', JSON.stringify(v));
    } catch (e) {
      fail('damaged remembered languages throw', `${e.message.slice(0, 80)} ${JSON.stringify(v)}`);
    }
  } else {
    // A settings file damaged by hand: refused without changing anything, or applied without the device's own fields.
    chrome.data.sync.set('kt.settings.v2', JSON.stringify(chosen));
    chrome.data.local.set('kt.deeplKey.v1', '"mine:fx"');
    let text = JSON.stringify({ ...chosen, [pick(KEYS)]: junk(), deeplApiKey: 'theirs', lingvaInstance: 'https://theirs.example.test' });
    if (rnd() < 0.4) text = text.slice(0, int(text.length));
    else if (rnd() < 0.2) text = JSON.stringify(junk());
    const before = chrome.data.sync.get('kt.settings.v2');
    try {
      const got = await settings.importSettings(text);
      if (got.deeplApiKey !== 'mine:fx' || got.lingvaInstance !== chosen.lingvaInstance) fail('import replaces a device field', text);
      await settings.saveSettings({ showOriginal: true });
    } catch {
      if (chrome.data.sync.get('kt.settings.v2') !== before) fail('a refused file changed the settings', text);
      if (chrome.data.local.get('kt.deeplKey.v1') !== '"mine:fx"') fail('a refused file changed the key', text);
    }
  }
}

console.log(`inputs ${done} ${JSON.stringify(count)}, distinct failures ${failures.size}`);
for (const [what, f] of failures) console.log(`- ${what}: ${f.n}; smallest: ${f.example.slice(0, 220)}`);
process.exit(failures.size ? 1 : 0);
