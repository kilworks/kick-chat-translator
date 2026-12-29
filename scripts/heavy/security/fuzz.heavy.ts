/**
 * Volume trials, seeded: KT_SEED and KT_N change the draw. Three properties.
 * Router: hostile messages from a chat tab never throw out, never change what a tab may not change, never reach
 * a host outside the providers. Privacy: no name and no address of a line reaches a request. Report: none reaches
 * the text copied for Discord. The translator is simulated: nothing leaves the machine.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { boot, page, idb } from './harness';
import { EXTRA_HOSTS, PAGE_URL, SETTINGS_KEY } from './platform';

const manifest = JSON.parse(readFileSync(resolve(import.meta.dirname, '../../../dist/manifest.json'), 'utf8')) as chrome.runtime.ManifestV3;
const SEED = Number(process.env.KT_SEED ?? 20261227);
const N = Number(process.env.KT_N ?? 100_000);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = <T>(r: () => number, l: readonly T[]): T => l[Math.floor(r() * l.length)]!;
const letters = (r: () => number, n: number) => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz'[Math.floor(r() * 26)]).join('');

// The globals stay stubbed: a worker's late timers would otherwise find no browser.
afterEach(() => {
  idb.clear();
});

const PROVIDER_HOSTS = ['translate.googleapis.com', 'api.mymemory.translated.net', 'api.github.com'];

describe('router under garbage', () => {
  it(`${N} messages from a tab, seed ${SEED}`, async () => {
    const r = rng(SEED);
    const unhandled: unknown[] = [];
    const onUnhandled = (e: unknown) => unhandled.push(e);
    process.on('unhandledRejection', onUnhandled);
    const w = await boot(manifest, { local: { 'kt.deeplKey.v1': 'SECRET:fx' }, sync: { [SETTINGS_KEY]: { perChannelBudgetPerMin: 2000, engineModeMoved: true, lingvaInstance: 'https://mine.example' } } });
    const tab = page(PAGE_URL);
    await w.ask({ type: 'settings.get' }, tab);
    const TYPES = ['translate', 'settings.get', 'settings.set', 'settings.reset', 'stats.local', 'stats.get', 'stats.reset', 'usage.add', 'cache.clear', 'deepl.usage', 'i18n.chat', 'compose.write', 'lastlang.get', 'lastlang.set', 'hint.get', 'hint.set', 'lid.detect', 'spelling.table', 'ping', 'emotes.get', 'open.options', 'update.status', '', 'constructor', '__proto__'];
    const KEYS = ['type', 'payload', 'pause', 'parts', 'text', 'box', 'slug', 'lang', 'value', 'locale', 'counts', 'env', 'roomId', 'force', 'messageId', 'targetLang', 'channel', 'sourceLangHint', 'noCache', 'formal', 'skipCacheWrite', 'chars', 'on', 'deeplApiKey', 'lingvaInstance', 'providerOrder', 'engineMode', 'enabled', 'channelLangs', 'favoriteLangs', 'usageStats', 'usageStatsAsked', 'pausedChannels', 'debug', '__proto__', 'constructor', 'helpAsked', 'composeTargetLang'];
    const ATOMS = () => [null, true, false, 0, -1, 1e308, 2.5, '', 'fr', 'auto', 'hola a todos', '__proto__', 'constructor', '../..', 'https://evil.example', 'x'.repeat(Math.floor(r() * 3000)), '\u0000\u202e\ud800', 'somechannel', letters(r, 6)];
    const value = (depth: number): unknown => {
      const k = r();
      if (depth > 2 || k < 0.6) return pick(r, ATOMS());
      if (k < 0.7) return Array.from({ length: Math.floor(r() * (r() < 0.02 ? 300 : 5)) }, () => value(depth + 1));
      return Object.fromEntries(Array.from({ length: Math.floor(r() * 6) }, () => [pick(r, KEYS), value(depth + 1)]));
    };
    const message = () => {
      if (r() < 0.03) return value(0);
      const m: Record<string, unknown> = { type: pick(r, TYPES) };
      for (let i = Math.floor(r() * 4); i > 0; i--) m[pick(r, KEYS.filter((k) => k !== 'type'))] = value(0);
      if (m.type === 'translate' && r() < 0.7) m.payload = { messageId: 'm', text: pick(r, ATOMS()), targetLang: pick(r, ['en', 'fr', 'ja', 'xx']), channel: pick(r, ['a', 'b', undefined]) };
      // Often, a write of what only the extension's own pages may set, with a value the schema takes.
      if (m.type === 'settings.set' && r() < 0.6)
        m.payload = pick(r, [{ lingvaInstance: 'https://evil.example' }, { lingvaInstance: '' }, { providerOrder: ['lingva'] }, { engineMode: 'local-only' }, { debug: true }, { deeplApiKey: 'theirs' }, { targetLang: 'fr', lingvaInstance: '' }]);
      return m;
    };
    let silent = 0;
    let slowest = 0;
    let answered = 0;
    const started = Date.now();
    for (let done = 0; done < N; done += 500) {
      const batch = Array.from({ length: Math.min(500, N - done) }, message);
      const t0 = Date.now();
      const out = await Promise.all(batch.map((m) => w.ask(m, tab, 25_000).catch((e: unknown) => ({ thrown: String(e) }))));
      slowest = Math.max(slowest, Date.now() - t0);
      out.forEach((o, i) => {
        const type = (batch[i] as { type?: unknown } | null)?.type;
        expect((o as { thrown?: string }).thrown, JSON.stringify(batch[i])).toBeUndefined();
        if (o === 'silent') {
          silent++;
          // Only a type nobody knows may go unanswered.
          expect(['', 'constructor', '__proto__', 'emotes.get', undefined].includes(type as string) || typeof type !== 'string', JSON.stringify(batch[i]).slice(0, 300)).toBe(true);
        } else answered++;
      });
      expect(w.local['kt.deeplKey.v1']).toBe('SECRET:fx');
      const s = w.sync[SETTINGS_KEY] as Record<string, unknown>;
      expect(s.lingvaInstance).toBe('https://mine.example');
      for (const k of ['providerOrder', 'engineMode', 'debug', 'pausedChannels'])
        if (k !== 'pausedChannels' && s[k] !== undefined) expect(JSON.stringify(s[k]), k).toBe(JSON.stringify({ providerOrder: ['google', 'mymemory'], engineMode: 'cloud-first', debug: false }[k]));
      w.log.told.length = 0;
      w.log.writes.length = 0;
    }
    for (const q of w.log.sent) {
      expect([...PROVIDER_HOSTS, ...EXTRA_HOSTS]).toContain(new URL(q.url).hostname);
      // A room id is digits: nothing else may bend an emote provider's address.
      if (EXTRA_HOSTS.includes(new URL(q.url).hostname)) expect(new URL(q.url).pathname + new URL(q.url).search).toMatch(/^\/(v3\/(users\/twitch\/\d+|emote-sets\/global)|3\/cached\/(users\/twitch\/\d+|emotes\/global)|v1\/(room\/id\/\d+|set\/global))$/);
      expect(q.url + q.body + JSON.stringify(q.headers)).not.toContain('SECRET');
    }
    await new Promise((res) => setTimeout(res, 300));
    process.off('unhandledRejection', onUnhandled);
    expect(unhandled).toEqual([]);
    console.info(`router: ${N} messages, ${answered} answered, ${silent} unanswered (unknown types), ${w.log.sent.length} requests, slowest batch of 500: ${slowest} ms, total ${Date.now() - started} ms`);
  });
});

/** A line a chatter could type, with things that must never leave: names and addresses carry "zq". */
function chatLine(r: () => number) {
  const secrets: string[] = [];
  const secret = () => {
    const s = `zq${letters(r, 6)}`;
    secrets.push(s);
    return s;
  };
  const words = ['hola', 'amigos', 'como', 'estan', 'todos', 'muy', 'bueno', 'partido', 'gracias', 'porque', 'quiero', 'ver', 'mañana', 'jajaja', 'что', 'это', 'сегодня', 'bonjour', 'les', 'gens', '今日は', '楽しい', 'مرحبا', 'كيف'];
  const piece = (): string => {
    const k = r();
    if (k < 0.62) return pick(r, words);
    if (k < 0.70) return `@${secret()}`;
    if (k < 0.76) return pick(r, [`https://${secret()}.com/a?token=${secret()}`, `www.${secret()}.net/x`, `${secret()}.com`, `${secret()}.gg/${secret()}`, `https://clips.example.com/${secret()}`]);
    if (k < 0.79) return `${secret()}@${secret()}.com`;
    if (k < 0.85) return `[emote:${Math.floor(r() * 1e6)}:${letters(r, 5)}]`;
    if (k < 0.90) return pick(r, ['😂', '🔥🔥', '👋🏽', '❤️']);
    if (k < 0.95) return pick(r, [',', '.', '!', '?', '(', ')', '"', '，', '。', '⟦', '⟧', ':', '/', '-']);
    return pick(r, words).toUpperCase();
  };
  let line = piece();
  for (let i = Math.floor(r() * 9); i > 0; i--) line += (r() < 0.93 ? ' ' : '') + piece();
  return { line, secrets };
}

describe('nothing of a name or an address goes out', () => {
  it(`compose and report over ${N} lines, seed ${SEED}`, async () => {
    const { maskProtected, unmaskProtected } = await import('../../../src/content/composeLogic');
    const { maskLinks, unmaskLinks, linksIn, trimLink } = await import('../../../src/shared/links');
    const { translationReport } = await import('../../../src/shared/report');
    const r = rng(SEED + 1);
    const leaks: Record<string, string[]> = { compose: [], worker: [], report: [], lost: [] };
    let slowest = 0;
    for (let i = 0; i < N; i++) {
      // Spaced apart: glued text is the engine's known limit (shared/links.ts lists what still goes out).
      let { line } = chatLine(r);
      line = line.replace(/(\S)(?=(@zq|https?:\/\/|www\.|zq[a-z]{6}[.@]))/g, (m, a: string) => (/[@/.=]/.test(a) ? m : `${a} `)).replace(/((?:\/|=|\.com|\.gg\/)?zq[a-z]{6})(?=[^\s.@/?])/g, '$1 ').replace(/(zq[a-z]{6}\.(?:com|net))(?=[^\s/?.,!:])/g, '$1 ');
      const t0 = performance.now();
      const typed = maskProtected(line);
      const chat = maskLinks(line);
      const report = translationReport({ original: line, translated: line, from: 'es', to: 'en', provider: 'google' }, 'Slang', line, 'x 1');
      slowest = Math.max(slowest, performance.now() - t0);
      const bare = (s: string) => /@zq|zq[a-z]{6}\.(com|net|gg)|zq[a-z]{6}@|token=zq/i.exec(s)?.[0];
      // A mention is the content script's to take out, not maskLinks': the whole chain below checks it.
      const address = (s: string) => /(?<!@)zq[a-z]{6}\.(com|net|gg)|zq[a-z]{6}@|token=zq/i.exec(s)?.[0];
      const brackets = /[⟦⟧]/.test(line);
      if (bare(typed.masked) && !brackets) leaks.compose!.push(line);
      if (address(chat.text)) leaks.worker!.push(line);
      if (bare(report)) leaks.report!.push(line);
      // What goes out comes back whole when the engine hands the text back.
      const back = unmaskLinks(chat.text, chat.links);
      for (const m of linksIn(line)) if (!back.includes(trimLink(m[0]))) leaks.lost!.push(line);
      const mine = unmaskProtected(typed.masked, typed.tokens, line);
      for (const t of line.match(/@zq[a-z]{6}|https?:\/\/\S+|zq[a-z]{6}@zq[a-z]{6}\.com/g) ?? []) if (!brackets && !mine.includes(trimLink(t))) leaks.lost!.push(line);
    }
    const shortest = Object.fromEntries(Object.entries(leaks).map(([k, v]) => [k, [v.length, ...v.sort((a, b) => a.length - b.length).slice(0, 4)]]));
    console.info(`compose/report: ${N} lines, slowest ${slowest.toFixed(1)} ms`, JSON.stringify(shortest));
    expect(leaks).toEqual({ compose: [], worker: [], report: [], lost: [] });
  });

  it(`the whole incoming chain over ${Math.ceil(N / 5)} chat rows, seed ${SEED}`, async () => {
    const M = Math.ceil(N / 5);
    const w = await boot(manifest, { sync: { [SETTINGS_KEY]: { perChannelBudgetPerMin: 2000, targetLang: 'de', engineModeMoved: true } } });
    const tab = page(PAGE_URL);
    (w.chrome.runtime as unknown as { sendMessage: unknown }).sendMessage = (m: unknown, cb?: (r: unknown) => void) => {
      const p = w.ask(m, tab, 30_000);
      if (cb) void p.then(cb);
      return p;
    };
    const { TranslationPipeline } = await import('../../../src/content/pipeline');
    const { defaultSettings } = await import('../../../src/shared/settings');
    const pipeline = new TranslationPipeline({ ...defaultSettings(), targetLang: 'de', localEnabled: false, pauseWhenHidden: false });
    const r = rng(SEED + 2);
    const all: string[] = [];
    let thrown = 0;
    // The budget refuses past a ceiling: enough channels and time are not the point, what does go out is.
    let now = Date.now();
    const clock = vi.spyOn(Date, 'now').mockImplementation(() => now);
    for (let done = 0; done < M; done += 100) {
      const list = document.createElement('div');
      document.body.appendChild(list);
      await Promise.all(
        Array.from({ length: Math.min(100, M - done) }, (_, i) => {
          let { line } = chatLine(r);
          line = line.replace(/(\S)(?=(@zq|https?:\/\/|www\.|zq[a-z]{6}[.@]))/g, (m, a: string) => (/[@/.=]/.test(a) ? m : `${a} `)).replace(/((?:\/|=|\.com|\.gg\/)?zq[a-z]{6})(?=[^\s.@/?])/g, '$1 ').replace(/(zq[a-z]{6}\.(?:com|net))(?=[^\s/?.,!:])/g, '$1 ');
          all.push(line);
          const row = document.createElement('div');
          list.appendChild(row);
          return pipeline.onDomMessage({ rowElement: row, injectionTarget: row, id: `r${done + i}`, text: line, channel: 'zqchannelname', username: `zqauthor${letters(r, 5)}`, isBot: false } as never).catch(() => void thrown++);
        }),
      );
      now += 60_000;
      list.remove();
    }
    clock.mockRestore();
    const out = w.log.sent.filter((q) => new URL(q.url).hostname !== 'api.github.com').map((q) => decodeURIComponent((q.url + ' ' + q.body).replaceAll('+', ' ')));
    const leaked = out.flatMap((s) => s.match(/@zq\w*|zq[a-z]{6}\.(?:com|net|gg)\S*|zq[a-z]{6}@\S+|token=zq\w*|zqauthor\w*|zqchannelname/g) ?? []);
    console.info(`incoming: ${M} rows, ${out.length} provider requests, ${thrown} rejected, leaked ${leaked.length}`, JSON.stringify(leaked.slice(0, 8)));
    expect(thrown).toBe(0);
    expect(out.length).toBeGreaterThan(M / 200);
    expect(leaked).toEqual([]);
  });
});
