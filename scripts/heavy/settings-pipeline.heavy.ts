import { expect, it, vi } from 'vitest';

/**
 * Random settings over the real message pipeline and injector, with a simulated
 * translator. Properties: nothing throws, no line gets two translations, a line is
 * translated, hidden or says why not, links and @names come back in the translation,
 * and the site's own text is never touched.
 *
 * HEAVY_LINES and HEAVY_SEED choose the volume and the seed.
 */
const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));
vi.mock('~/content/memcache', () => ({ memCache: { get: () => undefined, set: () => undefined } }));
vi.mock('~/content/localEngine', () => ({ localEngine: { present: () => false, noteSeen: () => undefined, isReady: () => false } }));

import { TranslationPipeline } from '~/content/pipeline';
import { pickInjectionTarget } from '~/content/selectors';
import { defaultSettings, SettingsSchema, type Settings } from '~/shared/settings';

const LINES = Number(process.env.HEAVY_LINES ?? 100_000);
let seed = Number(process.env.HEAVY_SEED ?? 20261227) >>> 0;
const rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const int = (n: number) => Math.floor(rnd() * n);
const pick = <T>(a: readonly T[]) => a[int(a.length)]!;
const some = <T>(a: readonly T[], p = 0.3) => a.filter(() => rnd() < p);

const WORDS = ['hola', 'como', 'estas', 'gracias', 'partida', 'bonjour', 'tout', 'monde', 'danke', 'schön', 'привет', 'всем', 'こんにちは', '안녕하세요', 'مرحبا', 'merhaba', 'nasıl', 'jogo', 'muito', 'bom', '!fish', 'viewbot', 'kusa', 'pog', 'gg', 'ok', 'the', 'stream', 'is', 'great', '草', '123', '$5', ':)', '😂', 'a', 'é'];
const NAMES = ['alpha', 'beta_2', 'gamma', 'delta9', 'omega_', 'nightbot', 'someone'];
const LINKS = ['https://example.test/a?b=1&c=2', 'www.example.test/x', 'https://ex.example/é(1)'];

const word = () => (rnd() < 0.06 ? pick(LINKS) : rnd() < 0.08 ? `@${pick(NAMES)}` : pick(WORDS));
const text = () => Array.from({ length: 1 + int(rnd() < 0.02 ? 200 : 9) }, word).join(' ');

function randomSettings(): Settings {
  return SettingsSchema.parse({
    ...defaultSettings(),
    enabled: rnd() < 0.92,
    targetLang: pick(['auto', 'fr', 'de', 'en', 'es', 'ja', 'ar', 'pt-br', 'zh-tw']),
    displayStyle: pick(['below', 'inline', 'replace', 'hover']),
    showOriginal: rnd() < 0.5,
    showSourceBadge: rnd() < 0.5,
    showProviderBadge: rnd() < 0.5,
    minTextLength: pick([1, 2, 5, 20, 50]),
    ignoreEnglish: rnd() < 0.5,
    ignoreBots: rnd() < 0.5,
    extraBots: some(NAMES, 0.1),
    blacklistUsers: some(NAMES, 0.1),
    hideBlockedUsers: rnd() < 0.5,
    blockedKeywords: some(['!fish', 'viewbot*', 'kusa', '草'], 0.2),
    blacklistChannels: some(['chan', 'other'], 0.05),
    whitelistChannels: rnd() < 0.1 ? ['other'] : [],
    sourceLangAllowlist: rnd() < 0.2 ? some(['es', 'ru', 'ja', 'fr'], 0.5) : [],
    readLangs: some(['de', 'ru', 'en'], 0.15),
    glossary: some(['kusa->lol', 'TR->tr', 'stream -> diffusion'], 0.3),
    engineMode: pick(['cloud-first', 'local-first', 'local-only']),
    pauseWhenHidden: rnd() < 0.5,
    translatedFont: pick(['inherit', 'mono']),
  });
}

const ARTIFACTS = '.kt-translation, .kt-translation-inline, .kt-translation-replace';
const flush = () => new Promise((r) => setTimeout(r, 0));

it(`${LINES} random lines under random settings`, async () => {
  sendMock.mockImplementation((m: { type: string; payload: { text: string; messageId: string } }) =>
    Promise.resolve(
      m.type === 'translate'
        ? { type: 'translate.result', payload: { ok: true, result: { messageId: m.payload.messageId, translatedText: `TR ${m.payload.text}`, detectedLang: 'es', provider: 'google', cached: false } } }
        : { type: 'ack' },
    ),
  );
  const failures = new Map<string, string>();
  const fail = (what: string, detail: unknown) => {
    const d = JSON.stringify(detail);
    if (!failures.has(what) || d.length < failures.get(what)!.length) failures.set(what, d);
  };
  const tally = { translated: 0, skipped: 0, hidden: 0, armed: 0, off: 0, silent: 0 };
  let slowest = 0;
  let done = 0;
  let id = 0;
  while (done < LINES) {
    let settings = randomSettings();
    const pipeline = new TranslationPipeline(settings);
    document.body.innerHTML = '';
    let changed = false;
    const batch: { row: HTMLElement; raw: string; user: string; msg: Parameters<TranslationPipeline['onDomMessage']>[0] }[] = [];
    for (let i = 0; i < 100; i++, done++) {
      // A setting changed in the middle of the chat, as from the popup.
      if (rnd() < 0.02 && (changed = true)) pipeline.updateSettings((settings = randomSettings()));
      const raw = text();
      const user = pick(NAMES);
      const row = document.createElement('div');
      row.setAttribute('data-index', String(i));
      row.innerHTML = `<div class="w-full min-w-0 shrink-0"><button title="${user}">${user}</button><span class="font-normal"></span></div>`;
      row.querySelector('span')!.textContent = raw;
      document.body.appendChild(row);
      const msg = { rowElement: row, injectionTarget: pickInjectionTarget(row), id: `h${id++}`, text: raw, channel: 'chan', username: user, isBot: false };
      const t0 = performance.now();
      try {
        await pipeline.onDomMessage(msg);
      } catch (e) {
        fail('the pipeline throws', { raw, e: String(e) });
      }
      slowest = Math.max(slowest, performance.now() - t0);
      batch.push({ row, raw, user, msg });
    }
    await flush();
    await flush();
    for (const { row, raw, msg } of batch) {
      const shown = row.querySelectorAll(ARTIFACTS);
      if (shown.length > 1) fail('two translations on one line', { raw });
      if (row.querySelector('span.font-normal')!.textContent !== raw) fail('the site text changed', { raw });
      if (row.style.display === 'none') tally.hidden++;
      else if (shown.length === 1) {
        tally.translated++;
        const out = shown[0]!.textContent ?? '';
        for (const token of raw.match(/(https?:\/\/|www\.)\S+|@\w+/g) ?? []) if (!out.includes(token.replace(/^@/, ''))) fail('a link or @name lost from the translation', { raw, out, token, settings: { glossary: settings.glossary, displayStyle: settings.displayStyle } });
        if (/⟦|⟧/.test(out)) fail('a placeholder shown', { raw, out });
      } else if (msg.injectionTarget.hasAttribute('title')) tally.skipped++;
      else if (row.querySelector('.kt-loading, .kt-error')) fail('a line left waiting or in error', { raw });
      else if (shown.length === 0 && !changed && settings.enabled && settings.displayStyle !== 'hover') fail('a line lost: no translation and no reason', { raw, settings });
      else tally.silent++;
    }
    pipeline.dispose();
  }
  console.info('lines', done, 'seed', process.env.HEAVY_SEED ?? 20261227, JSON.stringify(tally), 'slowest ms', Math.round(slowest));
  console.info('failures', JSON.stringify([...failures], null, 1));
  expect([...failures]).toEqual([]);
  expect(slowest).toBeLessThan(2000);
});
