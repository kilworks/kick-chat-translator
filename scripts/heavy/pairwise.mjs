/**
 * Every value of every setting with every value of every other one: saved, read back,
 * exported, imported on a fresh device. node scripts/heavy/pairwise.mjs
 */
import { fakeChrome } from './chrome-store.mjs';
import { loadModules } from './bundle.mjs';

const chrome = fakeChrome();
globalThis.chrome = chrome;
Object.defineProperty(globalThis, 'navigator', { value: { language: 'fr-FR', languages: ['fr-FR'] }, configurable: true });
const { settings, channelLang } = await loadModules({ settings: 'shared/settings.ts', channelLang: 'shared/channelLang.ts' });
const shape = settings.SettingsSchema.shape;
const d = settings.defaultSettings();

const SPECIAL = {
  targetLang: ['auto', 'ja', 'pt-br'], composeTargetLang: ['auto', 'ko'], pausedChannels: [[], ['alpha'], Array.from({ length: 50 }, (_, i) => `c${i}`)],
  channelLangs: [{}, { alpha: 'de' }, Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`c${i}`, 'zh-tw']))],
  providerOrder: [[], ['google'], ['deepl', 'mymemory', 'lingva', 'google']], deeplApiKey: ['', 'k:fx'], lingvaInstance: ['', 'https://l.example.test'],
  myMemoryEmail: ['', 'a@example.test'], favoriteLangs: [[], ['fr', 'de', 'ja', 'ko']],
};
const valuesOf = (k) => {
  if (SPECIAL[k]) return SPECIAL[k];
  const v = d[k];
  if (typeof v === 'boolean') return [true, false];
  if (Array.isArray(v)) return [[], ['alpha', 'beta_2']];
  const enums = ['auto', 'manual', 'below', 'inline', 'replace', 'hover', 'inherit', 'system', 'serif', 'mono', 'readable', 'compact', 'normal', 'roomy', 'kick', 'cyan', 'violet', 'green', 'amber', 'dark', 'light', 'local-first', 'cloud-first', 'local-only', 'free', 'pro', 'insert', 'copy', 'tab-and-enter', 'ctrl-enter', 'en', 'ar', 'zh-tw', 'ta'];
  if (typeof v === 'string') return enums.filter((e) => shape[k].safeParse(e).success);
  return [v, ...[0.8, 1.4, 1.2, 2, 1, 16, 100, 20000, 10, 2000, 720, 50].filter((n) => n !== v && shape[k].safeParse(n).success).slice(0, 2)];
};
const keys = Object.keys(shape);
const values = Object.fromEntries(keys.map((k) => [k, valuesOf(k)]));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const failures = new Map();
const fail = (what, detail) => failures.set(what, { n: (failures.get(what)?.n ?? 0) + 1, detail: failures.get(what)?.detail ?? detail });
let pairs = 0;
const DEVICE = ['deeplApiKey', 'lingvaInstance', 'myMemoryEmail', 'usageStats', 'usageStatsAsked'];
for (let i = 0; i < keys.length; i++) {
  for (let j = i + 1; j < keys.length; j++) {
    const [a, b] = [keys[i], keys[j]];
    for (const va of values[a]) for (const vb of values[b]) {
      pairs++;
      chrome.data.sync.clear();
      chrome.data.local.clear();
      let want = { [a]: va, [b]: vb };
      // The one pair the product never allows.
      const impossible = (s) => s.engineMode === 'local-only' && s.localEnabled === false;
      try {
        await settings.saveSettings(want);
        const got = await settings.loadSettings();
        for (const k of [a, b]) {
          const moved = k === 'engineMode' && want.engineMode === 'local-first' && want.engineModeMoved === false;
          const expected = impossible({ ...d, ...want }) && k === 'localEnabled' ? true : moved ? 'cloud-first' : want[k];
          if (!eq(got[k], expected)) fail(`saved ${k} read otherwise`, JSON.stringify(want));
        }
        const file = await settings.exportSettings();
        if (/k:fx|l\.example|a@example/.test(file)) fail('a device value in the export', JSON.stringify(want));
        chrome.data.sync.clear();
        chrome.data.local.clear();
        await settings.importSettings(file);
        const back = await settings.loadSettings();
        for (const k of [a, b]) {
          const expected = DEVICE.includes(k) ? d[k] : got[k];
          if (!eq(back[k], expected)) fail(`${k} lost by export and import`, JSON.stringify(want));
        }
        const view = channelLang.vueDeChaine(got, 'alpha', new Set());
        if (got.pausedChannels.includes('alpha') && view.enabled) fail('a paused channel reads as on', JSON.stringify(want));
        if (got.startMode === 'manual' && view.enabled) fail('manual start reads as on before the start', JSON.stringify(want));
      } catch (e) {
        fail(`throws: ${e.message.slice(0, 80)}`, JSON.stringify(want).slice(0, 300));
      }
    }
  }
}
console.log(`settings ${keys.length}, value pairs ${pairs}, distinct failures ${failures.size}`);
for (const [what, f] of failures) console.log(`- ${what}: ${f.n}; e.g. ${f.detail}`);
process.exit(failures.size ? 1 : 0);
