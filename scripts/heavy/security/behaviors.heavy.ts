/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-base-to-string, @typescript-eslint/no-implied-eval -- hostile values on purpose, and the injected function rebuilt from its source as chrome.scripting does. */
/** Every behavior of the domain map that the worker owns, numbered as in the map. Written from the map, not from the unit tests. */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { boot, extensionPage, page, translator, idb, EXT_ID, type Sent } from './harness';
import { PAGE_URL, SETTINGS_KEY } from './platform';

const manifest = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../dist/manifest.json'), 'utf8')) as chrome.runtime.ManifestV3;
const tab = page(PAGE_URL);
const req = (over: Record<string, unknown> = {}) => ({ type: 'translate', payload: { messageId: 'm', text: 'hola amigos como estan', targetLang: 'en', channel: 'somechannel', ...over } });
const secrets = {
  local: { 'kt.deeplKey.v1': 'SECRET-KEY:fx', 'kt.myMemoryEmail.v1': 'someone@example.org' },
  sync: { [SETTINGS_KEY]: { lingvaInstance: 'https://my.lingva.example', engineModeMoved: true } },
};
/** Requests that could carry chat: the update check of a zip copy carries nothing. */
const chatty = (l: Sent[]) => l.filter((s) => new URL(s.url).hostname !== 'api.github.com');
const hosts = (l: Sent[]) => [...new Set(l.map((s) => new URL(s.url).hostname))];
const hostOf = (url: string) => new URL(url).hostname;
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  idb.clear();
});

describe('router', () => {
  it('1 no way in from a web page or another extension', () => {
    expect((manifest as { externally_connectable?: unknown }).externally_connectable).toBeUndefined();
    const bg = readFileSync(resolve(import.meta.dirname, '../../../src/background/index.ts'), 'utf8');
    expect(bg).not.toMatch(/onMessageExternal|onConnectExternal/);
  });

  it('2 3 a tab gets its own list only, the extension pages get everything', async () => {
    const w = await boot(manifest, secrets);
    for (const type of ['stats.get', 'stats.reset', 'providers.status', 'cache.clear', 'cache.stats', 'deepl.usage', 'update.status', 'debug.decisions', 'settings.reset']) {
      expect(await w.ask({ type }, tab, 300), type).toEqual({ type: 'error', payload: { message: 'not allowed' } });
      if (type !== 'debug.decisions' && type !== 'settings.reset') expect((await w.ask({ type }, extensionPage, 3000)).type, type).not.toBe('error');
    }
    expect(w.local['kt.deeplKey.v1']).toBe('SECRET-KEY:fx');
    expect((await w.ask({ type: 'settings.reset' }, extensionPage)).type).toBe('settings');
    expect(w.local['kt.deeplKey.v1']).toBeUndefined();
  });

  it('4 5 6 nothing private in what a tab reads, whatever it asks', async () => {
    const w = await boot(manifest, secrets);
    const get = await w.ask({ type: 'settings.get' }, tab);
    const set = await w.ask({ type: 'settings.set', payload: { targetLang: 'fr' } }, tab);
    for (const r of [get, set]) {
      expect(r.type).toBe('settings');
      expect([r.payload.deeplApiKey, r.payload.myMemoryEmail, r.payload.lingvaInstance]).toEqual(['', '', '']);
      expect(JSON.stringify(r)).not.toMatch(/SECRET-KEY|someone@|my\.lingva/);
    }
    const mine = await w.ask({ type: 'settings.get' }, extensionPage);
    expect(mine.payload.deeplApiKey).toBe('SECRET-KEY:fx');
    expect(w.sync[SETTINGS_KEY]).toMatchObject({ lingvaInstance: 'https://my.lingva.example', targetLang: 'fr' });
  });

  it('7 9 a tab writes only the bar and composer settings, and a refusal writes nothing', async () => {
    const w = await boot(manifest, secrets);
    await w.ask({ type: 'settings.get' }, tab);
    const mine = () => JSON.stringify([w.sync, w.local['kt.deeplKey.v1'], w.local['kt.myMemoryEmail.v1']]);
    const before = mine();
    for (const payload of [
      { deeplApiKey: 'x' }, { lingvaInstance: 'https://evil.example' }, { myMemoryEmail: 'a@b.co' }, { providerOrder: ['lingva'] },
      { engineMode: 'cloud-first' }, { debug: true }, { blockedKeywords: ['a'] }, { targetLang: 'fr', deeplPlan: 'pro' },
      { pausedChannels: ['a'] }, JSON.parse('{"__proto__":{"deeplApiKey":"x"}}'),
    ]) {
      expect((await w.ask({ type: 'settings.set', payload }, tab)).type, JSON.stringify(payload)).toBe('error');
    }
    await tick(10);
    expect(mine()).toBe(before);
  });

  it('8 the statistics question is answered once from a tab', async () => {
    const w = await boot(manifest);
    expect((await w.ask({ type: 'settings.set', payload: { usageStats: false, usageStatsAsked: true } }, tab)).type).toBe('settings');
    expect((await w.ask({ type: 'settings.set', payload: { usageStats: true } }, tab)).type).toBe('error');
    expect((await w.ask({ type: 'settings.set', payload: { usageStatsAsked: false } }, tab)).type).toBe('error');
    expect((w.sync[SETTINGS_KEY] as { usageStats: boolean }).usageStats).toBe(false);
  });

  it('10 a pause is a slug and a boolean, or nothing', async () => {
    const w = await boot(manifest);
    for (const pause of [null, 1, 'a', {}, { slug: '' , on: true }, { slug: 'a'.repeat(101), on: true }, { slug: 'a', on: 'yes' }, { slug: 7, on: true }])
      expect((await w.ask({ type: 'settings.set', payload: {}, pause }, tab)).type, JSON.stringify(pause)).toBe('error');
    expect((await w.ask({ type: 'settings.set', payload: {}, pause: { slug: 'a', on: true } }, tab)).payload.pausedChannels).toEqual(['a']);
  });

  it('11 12 garbage never hangs the sender', async () => {
    const w = await boot(manifest);
    const types = ['translate', 'settings.set', 'stats.local', 'usage.add', 'i18n.chat', 'compose.write', 'lastlang.get', 'lastlang.set', 'hint.set', 'lid.detect', 'spelling.table', 'emotes.get', 'nope'];
    for (const sender of [tab, extensionPage]) {
      for (const m of [null, 0, '', [], {}, ...types.map((type) => ({ type })), ...types.map((type) => ({ type, payload: null, counts: 1, parts: {}, text: 3, slug: {}, lang: [], value: {}, locale: 1, msg: 1, roomId: {} }))]) {
        const r = await w.ask(m, sender, 1500);
        const known = typeof (m as { type?: string })?.type === 'string' && (m as { type: string }).type !== 'nope' && ((m as { type: string }).type !== 'emotes.get' || r !== 'silent');
        if (known) expect(r, JSON.stringify(m)).not.toBe('silent');
      }
    }
    expect((w.sync[SETTINGS_KEY] ?? {}) as object).not.toHaveProperty('nope');
  });

  it('13 14 15 an invalid, too long or switched-off request never reaches the network', async () => {
    const w = await boot(manifest);
    await w.ask({ type: 'settings.get' }, tab);
    for (const bad of [{ text: 'x'.repeat(2001) }, { text: 7 }, { targetLang: 'x'.repeat(21) }, { messageId: 'x'.repeat(201) }, { channel: {} }, { sourceLangHint: 3 }, { noCache: 'no' }, { formal: 1 }]) {
      const r = await w.ask(req(bad), tab);
      expect(r.payload.ok, JSON.stringify(bad).slice(0, 60)).toBe(false);
    }
    await w.ask({ type: 'settings.set', payload: { enabled: false } }, extensionPage);
    expect((await w.ask(req(), tab)).payload.error.code).toBe('disabled');
    expect(chatty(w.log.sent)).toEqual([]);
  });

  it('16 17 18 budgets hold, per channel and in all, and renaming channels does not get round them', async () => {
    const w = await boot(manifest, { sync: { [SETTINGS_KEY]: { perChannelBudgetPerMin: 10, engineModeMoved: true } } });
    await w.ask({ type: 'settings.get' }, tab);
    let ok = 0;
    for (let i = 0; i < 30; i++) ok += (await w.ask(req({ text: `una frase numero ${i}`, channel: 'one' }), tab)).payload.ok ? 1 : 0;
    expect(ok).toBeGreaterThanOrEqual(10);
    expect(ok).toBeLessThanOrEqual(11);
    let rotated = 0;
    for (let i = 0; i < 300; i++) rotated += (await w.ask(req({ text: `otra frase ${i}`, channel: `c${i}` }), tab)).payload.ok ? 1 : 0;
    expect(ok + rotated).toBeLessThanOrEqual(43);
  });

  it('19 20 counts from a page are numbers about known things, and none without consent', async () => {
    const w = await boot(manifest);
    for (const payload of [{ lang: '__proto__', chars: 1 }, { lang: 'fr', chars: -1 }, { lang: 'fr', chars: Infinity }, { lang: 'fr', chars: 1e9 }, { lang: 'x', chars: 1 }])
      expect((await w.ask({ type: 'stats.local', payload }, tab)).type).toBe('error');
    await w.ask({ type: 'usage.add', counts: { tr_google: 5 } }, tab);
    await tick(20);
    // The day is written a few seconds late: the last tab leaving writes it now.
    w.onAlarm.fire({ name: 'kt.keepalive' });
    await tick(30);
    expect(w.local['kt.usage.v1']).toBeUndefined();
    expect((await w.ask({ type: 'stats.get' }, extensionPage)).payload.totalRequests).toBe(0);
  });

  it('21 22 23 weights, tables and catalogues by name only', async () => {
    const w = await boot(manifest);
    expect((await w.ask({ type: 'lid.detect', text: 'x'.repeat(5000) }, tab)).type).toBe('error');
    for (const lang of ['../manifest', 'el/../bg', 'fr', '', '__proto__', 'constructor'])
      expect((await w.ask({ type: 'spelling.table', lang }, tab)).payload, lang).toBeUndefined();
    for (const locale of ['__proto__', 'constructor', 'toString', 'hasOwnProperty', 'zz'])
      expect((await w.ask({ type: 'i18n.chat', locale }, tab)).payload, locale).toBeUndefined();
    expect(Object.keys((await w.ask({ type: 'i18n.chat', locale: 'fr' }, tab)).payload).length).toBeGreaterThan(10);
  });

  it('24 25 26 what a tab remembers is checked and bounded', async () => {
    const w = await boot(manifest);
    for (let i = 0; i < 260; i++) await w.ask({ type: 'lastlang.set', slug: `chan${i}`, lang: 'fr' }, tab);
    expect((w.local['kt.lastlang.v2'] as unknown[]).length).toBe(200);
    for (const slug of ['../x', 'a b', 'x'.repeat(65), '', 'a.b']) expect((await w.ask({ type: 'lastlang.set', slug, lang: 'fr' }, tab)).type, slug).toBe('error');
    for (const lang of ['f', 'français', 'fr;x', '']) expect((await w.ask({ type: 'lastlang.set', slug: 'abcd', lang }, tab)).type, lang).toBe('error');
    for (const slug of ['constructor', '__proto__', 'toString']) {
      const got = await w.ask({ type: 'lastlang.get', slug }, tab);
      expect(got.payload ?? got.lang, slug).toBeUndefined();
    }
    for (const value of [-1, 1.5, 1e9, 'true', {}, null]) expect((await w.ask({ type: 'hint.set', value }, tab)).type, String(value)).toBe('error');
    expect((await w.ask({ type: 'hint.set', value: 3 }, tab)).type).toBe('ack');
  });

  it('27 28 the editor is written in the sender tab and frame only, by a function that stands alone', async () => {
    const w = await boot(manifest);
    const good = { type: 'compose.write', parts: ['hi'], text: 'hi', box: 'b' };
    expect((await w.ask(good, { ...page(PAGE_URL, 9), frameId: 4 })).type).toBe('ack');
    expect(w.log.injected.at(-1)).toMatchObject({ target: { tabId: 9, frameIds: [4] }, world: 'MAIN' });
    expect((await w.ask(good, { id: EXT_ID, url: PAGE_URL })).type).toBe('error');
    for (const bad of [{ parts: [], text: 1 }, { parts: [1], text: {} }, { parts: Array(201).fill('a'), text: 'x'.repeat(801) }, { parts: ['x'.repeat(801)], text: 'x'.repeat(801) }])
      expect((await w.ask({ type: 'compose.write', box: 'b', ...bad }, tab)).type).toBe('error');
    const fn = w.log.injected[0]!.func!;
    // Rebuilt from its source alone, as chrome.scripting does: an outer name would throw here.
    const alone = new Function(`return (${fn.toString()})`)() as (a: unknown, box: string) => boolean;
    document.body.innerHTML = '';
    expect(alone(['a'], 'b')).toBe(false);
  });
});

describe('life of the worker', () => {
  it('30 31 a cold worker answers with the stored settings, without waiting for more', async () => {
    const w = await boot(manifest, { sync: { [SETTINGS_KEY]: { targetLang: 'fr', engineModeMoved: true } } });
    expect((await w.ask({ type: 'settings.get' }, tab, 500)).payload.targetLang).toBe('fr');
  });

  it('32 one failed storage read at start does not leave the reader on factory settings', async () => {
    const stored = { [SETTINGS_KEY]: { targetLang: 'fr', engineMode: 'local-only', enabled: false, engineModeMoved: true } };
    const w = await boot(manifest, { sync: stored, syncFails: 1 });
    await tick(20);
    const got = await w.ask({ type: 'settings.get' }, tab, 2000);
    expect(got.type === 'settings' ? [got.payload.targetLang, got.payload.engineMode] : 'refused').toEqual(['fr', 'local-only']);
  });

  it('33 34 35 36 the keepalive exists only with a chat tab, and leaving it writes the counters', async () => {
    const none = await boot(manifest);
    await tick(20);
    expect(none.log.alarms.has('kt.keepalive')).toBe(false);
    expect(none.onAlarm.set.size).toBeGreaterThan(0);
    const w = await boot(manifest, { tabs: [{ id: 1, url: PAGE_URL }] });
    await w.ask(req(), tab);
    expect(w.log.alarms.get('kt.keepalive')).toBeDefined();
    w.tabs.length = 0;
    w.onAlarm.fire({ name: 'kt.keepalive' });
    await tick(50);
    expect(w.log.alarms.has('kt.keepalive')).toBe(false);
    expect((w.local['kt.stats.v1'] as { totalRequests: number }).totalRequests).toBe(1);
  });

  it('37 38 alarms only for what is wanted', async () => {
    const w = await boot(manifest);
    await tick(30);
    const names = [...w.log.alarms.keys()];
    expect(names.filter((n) => /prune/i.test(n))).toHaveLength(1);
    expect(names).not.toContain('kt-usage');
    await w.ask({ type: 'settings.set', payload: { usageStats: true, usageStatsAsked: true } }, extensionPage);
    await tick(20);
    expect(w.log.alarms.has('kt-usage')).toBe(true);
    await w.ask({ type: 'settings.set', payload: { usageStats: false } }, extensionPage);
    await tick(20);
    expect(w.log.alarms.has('kt-usage')).toBe(false);
  });

  it('39 40 63 a finished day goes once, as numbers only, and nothing goes without consent', async () => {
    const day = { day: '2020-01-01', counts: { tr_google: 3, evil: 'x' }, lat: [1, 2], seen: 2 };
    const off = await boot(manifest, { local: { 'kt.usage.v1': day } });
    off.onAlarm.fire({ name: 'kt-usage' });
    await tick(30);
    expect(hosts(off.log.sent)).not.toContain('www.google-analytics.com');
    const on = await boot(manifest, { local: { 'kt.usage.v1': day }, sync: { [SETTINGS_KEY]: { usageStats: true, usageStatsAsked: true, engineModeMoved: true } } });
    for (let i = 0; i < 8; i++) void on.ask(req({ text: `frase ${i} distinta` }), tab);
    on.onAlarm.fire({ name: 'kt-usage' });
    await tick(600);
    const ga = on.log.sent.filter((s) => hostOf(s.url) === 'www.google-analytics.com');
    expect(ga).toHaveLength(1);
    expect(ga[0]!.credentials).toBe('omit');
    const body = JSON.parse(ga[0]!.body) as { events: { params: Record<string, unknown> }[] };
    expect(ga[0]!.body).not.toMatch(/somechannel|frase|evil/);
    for (const e of body.events)
      for (const [k, v] of Object.entries(e.params)) if (!['ext_version', 'browser', 'ui_lang', 'target_lang', 'engine_mode'].includes(k)) expect(typeof v, k).toBe('number');
    await on.ask({ type: 'settings.set', payload: { usageStats: false } }, extensionPage);
    await tick(30);
    expect(on.local['kt.usage.v1']).toBeUndefined();
  });

  it('41 42 43 a store copy never asks GitHub; a zip copy asks again only after six hours', async () => {
    const latest = (r: Sent) => (hostOf(r.url) === 'api.github.com' ? new Response('{"tag_name":"v99.0.0"}') : translator(r));
    const asks = (l: Sent[]) => l.filter((s) => hostOf(s.url) === 'api.github.com').length;
    const { CHROME_STORE_ID } = await import('../../../src/shared/constants');
    const store = await boot(manifest, { answer: latest, id: String(CHROME_STORE_ID) });
    for (let i = 0; i < 3; i++) await store.ask({ type: 'update.status', force: i === 2 }, extensionPage);
    await tick(20);
    expect([asks(store.log.sent), store.log.badge, store.log.alarms.has('kt.update')]).toEqual([0, '', false]);
    vi.useFakeTimers({ toFake: ['Date'] });
    const w = await boot(manifest, { answer: latest });
    await w.ask({ type: 'update.status' }, extensionPage);
    await tick(20);
    const first = asks(w.log.sent);
    expect(first).toBeGreaterThanOrEqual(1);
    expect(first).toBeLessThanOrEqual(2); // the start check and the first ask may cross
    expect(w.log.badge).not.toBe('');
    vi.setSystemTime(Date.now() + 5 * 3_600_000);
    await w.ask({ type: 'update.status' }, extensionPage);
    expect(asks(w.log.sent)).toBe(first);
    vi.setSystemTime(Date.now() + 2 * 3_600_000);
    await w.ask({ type: 'update.status' }, extensionPage);
    expect(asks(w.log.sent)).toBe(first + 1);
  });

  it('44 45 counters survive a restart; a finished day goes to the history', async () => {
    const w = await boot(manifest, { local: { 'kt.stats.v1': { todayKey: '2020-01-01', totalRequests: 7, totalCacheHits: 2 } } });
    const s = (await w.ask({ type: 'stats.get' }, extensionPage)).payload;
    expect(s.totalRequests).toBe(0);
    expect(s.history).toEqual([{ day: '2020-01-01', requests: 7, cacheHits: 2 }]);
  });

  it('46 47 48 an install, an update or the access given back puts the script into open chat tabs', async () => {
    const w = await boot(manifest, { tabs: [{ id: 1, url: PAGE_URL }, { id: 2, url: PAGE_URL, discarded: true }, { id: 3, url: 'https://example.com/' }] });
    w.onInstalled.fire();
    await tick(20);
    expect(w.log.injected.map((i) => i.target.tabId)).toEqual([1]);
    expect(w.log.injected[0]!.files).toEqual(manifest.content_scripts![0]!.js);
    w.onAdded.fire({ origins: [manifest.content_scripts![0]!.matches![0]!] });
    await tick(20);
    expect(w.log.injected).toHaveLength(2);
  });

  it('51 52 a change reaches every tab without its values, and storage is shut at each start', async () => {
    const w = await boot(manifest, { ...secrets, tabs: [{ id: 1, url: PAGE_URL }, { id: 3, url: 'https://example.com/' }] });
    expect(w.log.levels.sort()).toEqual(['local:TRUSTED_CONTEXTS', 'sync:TRUSTED_CONTEXTS']);
    await tick(20);
    w.log.told.length = 0;
    await w.chrome.storage.local.set({ 'kt.deeplKey.v1': 'NEW-KEY:fx' });
    await tick(200);
    expect(w.log.told.map((t) => t.tab)).toContain(1);
    expect(JSON.stringify(w.log.told)).not.toMatch(/KEY/);
  });
});

describe('what leaves the device', () => {
  it('54 59 60 61 62 each secret goes only to its own host, without cookies', async () => {
    for (const order of [['google'], ['deepl'], ['mymemory'], ['lingva'], ['deepl', 'mymemory', 'lingva', 'google']]) {
      idb.clear(); // one order's answers must not serve the next
      const w = await boot(manifest, {
        ...secrets,
        sync: { [SETTINGS_KEY]: { ...secrets.sync[SETTINGS_KEY], providerOrder: order } },
        answer: (r) => (order.length > 1 ? new Response('', { status: 503 }) : translator(r)),
      });
      await w.ask(req(), tab);
      await w.ask(req({ text: 'otra cosa bien distinta' }), tab);
      for (const s of chatty(w.log.sent)) {
        const h = new URL(s.url).hostname;
        const all = s.url + s.body + JSON.stringify(s.headers);
        expect(['translate.googleapis.com', 'api-free.deepl.com', 'api.mymemory.translated.net', 'my.lingva.example']).toContain(h);
        if (all.includes('SECRET-KEY')) expect(h).toBe('api-free.deepl.com');
        if (all.includes('someone')) expect(h).toBe('api.mymemory.translated.net');
        expect(s.credentials).not.toBe('include');
        expect(Object.keys(s.headers).join()).not.toMatch(/cookie|referer/i);
        expect(all).not.toContain('somechannel');
      }
      if (order.length === 1) expect(hosts(chatty(w.log.sent)), order.join()).toHaveLength(1);
    }
  });

  it('61 a lingva address that is not https gets nothing', async () => {
    const w = await boot(manifest, { sync: { [SETTINGS_KEY]: { providerOrder: ['lingva'], lingvaInstance: 'http://plain.example', engineModeMoved: true } } });
    await w.ask(req(), tab);
    expect(chatty(w.log.sent)).toEqual([]);
  });

  it('68 69 the debug log is off unless asked for', async () => {
    const out: string[] = [];
    const spies = (['debug', 'info', 'log'] as const).map((k) => vi.spyOn(console, k).mockImplementation((...a) => void out.push(a.join(' '))));
    const w = await boot(manifest, { tabs: [{ id: 1, url: PAGE_URL }] });
    await w.ask(req(), tab);
    out.length = 0;
    w.onInstalled.fire();
    await tick(20);
    expect(out).toEqual([]);
    await w.ask({ type: 'settings.set', payload: { debug: true } }, extensionPage);
    w.onInstalled.fire();
    await tick(20);
    expect(out.join('\n')).toContain('Installed');
    spies.forEach((s) => s.mockRestore());
  });

  it('79 80 the DeepL gauge never shows another key, and a corrected key starts clean', async () => {
    const answer = (r: Sent) => {
      if (hostOf(r.url) !== 'api-free.deepl.com') return translator(r);
      if (r.headers.Authorization?.includes('BAD')) return new Response('', { status: 403 });
      return r.url.endsWith('usage') ? new Response(JSON.stringify({ character_count: r.headers.Authorization!.includes('ONE') ? 1 : 2, character_limit: 9 })) : translator(r);
    };
    const w = await boot(manifest, { sync: { [SETTINGS_KEY]: { providerOrder: ['deepl'], engineModeMoved: true } }, local: { 'kt.deeplKey.v1': 'ONE:fx' }, answer });
    expect((await w.ask({ type: 'deepl.usage' }, extensionPage)).payload.count).toBe(1);
    await w.ask({ type: 'settings.set', payload: { deeplApiKey: 'BAD:fx' } }, extensionPage);
    expect((await w.ask({ type: 'deepl.usage' }, extensionPage)).payload.count).toBe(0);
    await tick(1100);
    expect((await w.ask(req(), tab)).payload.ok).toBe(false);
    await w.ask({ type: 'settings.set', payload: { deeplApiKey: 'TWO:fx' } }, extensionPage);
    await tick(1100);
    expect((await w.ask(req({ text: 'una frase nueva del todo' }), tab)).payload.ok).toBe(true);
    expect((await w.ask({ type: 'deepl.usage' }, extensionPage)).payload.count).toBe(2);
  });
});

describe('manifest and package', () => {
  it('70 71 72 73 75 the rights asked are exactly these', () => {
    expect(manifest.permissions).toEqual(['storage', 'alarms', 'scripting']);
    expect(manifest.optional_permissions).toBeUndefined();
    expect(manifest.web_accessible_resources ?? []).toEqual([]);
    expect(manifest.host_permissions!.join()).not.toMatch(/all_urls|\*:\/\/\*\/|https:\/\/\*\//);
    const site = manifest.content_scripts!.flatMap((c) => c.matches ?? []);
    // The same site as the page, subdomains included: kick.com or twitch.tv.
    const domain = hostOf(PAGE_URL).split('.').slice(-2).join('.');
    expect(site.map((m) => hostOf(m.replace(/\*$/, '')).split('.').slice(-2).join('.'))).toEqual(site.map(() => domain));
    expect((manifest as { content_security_policy?: unknown }).content_security_policy).toBeUndefined();
  });

  it('74 no eval, no remote script in the package', async () => {
    const { readdirSync } = await import('node:fs');
    const dist = resolve(import.meta.dirname, '../../../dist');
    const files = (readdirSync(dist, { recursive: true }) as string[]).filter((f) => /\.(js|html)$/.test(f));
    expect(files.length).toBeGreaterThan(3);
    for (const f of files) {
      const s = readFileSync(resolve(dist, f), 'utf8');
      expect(s, f).not.toMatch(/\beval\(|<script[^>]+src=["']https?:|importScripts\(["']https?:|kt-dev-(reload|settings|locale)/);
    }
  });
});

describe('what the reader is told and what travels in files and logs', () => {
  it('53 a site taken away is seen as such, and asking again asks for every host', async () => {
    const w = await boot(manifest);
    const { siteAccessOff, requestAccess } = await import('../../../src/shared/siteAccess');
    const permissions = w.chrome.permissions as unknown as { contains: () => Promise<boolean>; request: (p: { origins: string[] }) => Promise<boolean> };
    permissions.contains = () => Promise.resolve(false);
    expect([await siteAccessOff(PAGE_URL), await siteAccessOff(undefined)]).toEqual([true, true]);
    let asked: string[] = [];
    permissions.request = (p) => {
      asked = p.origins;
      return Promise.resolve(true);
    };
    expect(await requestAccess()).toBe(true);
    expect(asked).toEqual(manifest.host_permissions);
    permissions.contains = () => Promise.resolve(true);
    expect(await siteAccessOff(PAGE_URL)).toBe(false);
  });

  it('64 65 an export carries no secret, and an import replaces none', async () => {
    const w = await boot(manifest, secrets);
    const { exportSettings, importSettings } = await import('../../../src/shared/settings');
    const file = await exportSettings();
    expect(file).not.toMatch(/SECRET-KEY|someone@|my\.lingva/);
    const hostile = { ...(JSON.parse(file) as object), deeplApiKey: 'THEIRS', myMemoryEmail: 'them@example.org', lingvaInstance: 'https://theirs.example', usageStats: true, usageStatsAsked: true, targetLang: 'ja' };
    const now = await importSettings(JSON.stringify(hostile));
    expect([now.deeplApiKey, now.myMemoryEmail, now.lingvaInstance, now.usageStats, now.usageStatsAsked, now.targetLang]).toEqual(['SECRET-KEY:fx', 'someone@example.org', 'https://my.lingva.example', false, false, 'ja']);
    expect(JSON.stringify(w.sync)).not.toMatch(/THEIRS|them@|theirs\.example/);
  });

  it('69 nothing written to the console holds a line or a key, failures included', async () => {
    const out: string[] = [];
    const spies = (['debug', 'info', 'log', 'warn', 'error'] as const).map((k) => vi.spyOn(console, k).mockImplementation((...a: unknown[]) => void out.push(a.map((x) => (x instanceof Error ? x.message : JSON.stringify(x))).join(' '))));
    for (const status of [200, 403, 429, 500]) {
      idb.clear();
      const w = await boot(manifest, {
        ...secrets,
        sync: { [SETTINGS_KEY]: { ...secrets.sync[SETTINGS_KEY], providerOrder: ['deepl', 'mymemory', 'lingva', 'google'], debug: true } },
        answer: (r) => (status === 200 ? translator(r) : new Response('boom', { status })),
      });
      await w.ask(req({ text: 'palabra privada del chat' }), tab);
      await w.ask(req({ text: 'otra palabra privada', messageId: 'n' }), tab);
    }
    expect(out.length).toBeGreaterThan(0);
    expect(out.join('\n')).not.toMatch(/privada|SECRET-KEY|someone@/);
    spies.forEach((s) => s.mockRestore());
  });
});
