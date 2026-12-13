import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import { STORAGE_KEY_USAGE } from '~/shared/constants';
import { SKIP_COUNTERS, USAGE_COUNTERS, addCounts, percentile } from '~/shared/usage';
import { buildEvent, buildSkipEvent, type Day } from './usage';

// Ce qui part chez GA, champ par champ. PRIVACY.md promet cette liste et rien
// d'autre : un champ ajoute ici sans y etre ecrit fait rougir ce test.
const PROMIS = [
  'ext_version', 'browser', 'ui_lang', 'target_lang', 'engine_mode', 'has_7tv', 'local_api',
  'lat_p50', 'lat_p95', 'engagement_time_msec', 'session_id', ...USAGE_COUNTERS,
].sort();

const jour: Day = {
  day: '2026-10-15',
  counts: { tr_google: 40, tr_cache: 5, skipped: 12, compose_insert: 2 },
  lat: [300, 900, 1200, 1500, 4000],
  seen: 5,
  env: { has7tv: true, localApi: false },
};

describe('the daily usage event', () => {
  const ev = buildEvent(jour, defaultSettings(), '3.3.0', 'brave', 'fr');

  it('carries exactly the fields the privacy policy lists', () => {
    expect(Object.keys(ev).sort()).toEqual(PROMIS);
  });

  it('stays within what GA4 accepts: 25 params, short values', () => {
    expect(Object.keys(ev).length).toBeLessThanOrEqual(25);
    for (const v of Object.values(ev)) expect(String(v).length).toBeLessThanOrEqual(100);
  });

  it('counts, and nothing that could carry a message', () => {
    expect(ev.tr_google).toBe(40);
    expect(ev.err_provider).toBe(0);
    expect(ev.has_7tv).toBe(1);
    expect(ev.lat_p50).toBe(1200);
    expect(ev.lat_p95).toBe(4000);
    expect(ev.ui_lang).toBe('fr'); // 'auto' resolved to the browser's language
    expect(ev.session_id).toBe(20261015);
  });
});

// Why lines were left alone goes out as a second event: daily_usage is at 21 of GA's 25 params.
describe('the daily skips event', () => {
  const ev = buildSkipEvent({ ...jour, counts: { skip_lang: 7, skip_filter: 3 } });

  it('carries the skip groups and nothing else', () => {
    expect(Object.keys(ev).sort()).toEqual([...SKIP_COUNTERS].sort());
    expect(ev.skip_lang).toBe(7);
    expect(ev.skip_no_model).toBe(0);
  });

  it('adds the groups to a day like any other count', () => {
    expect(addCounts({ skip_rule: 1 }, { skip_rule: 2, skip_engine_same: 1 })).toEqual({ skip_rule: 3, skip_engine_same: 1 });
  });
});

describe('usage helpers', () => {
  it('adds counts without inventing keys', () => {
    expect(addCounts({ skipped: 1 }, { skipped: 2, tr_local: 1 })).toEqual({ skipped: 3, tr_local: 1 });
    expect(addCounts({}, { nope: 3 } as never)).toEqual({});
  });

  it('takes a nearest-rank percentile', () => {
    expect(percentile([], 50)).toBe(0);
    expect(percentile([5], 95)).toBe(5);
    expect(percentile([1, 2, 3, 4, 100], 50)).toBe(3);
  });
});

// A count arrives from a page. A string "5" used to be concatenated into the sum
// and shipped to GA as text; a huge number skewed the day.
describe('counts from a page', () => {
  it('ignores what is not a positive finite number and bounds the rest', () => {
    const out = addCounts({ tr_google: 1 }, {
      tr_google: '5' as unknown as number,
      skipped: -3,
      tr_cache: Number.NaN,
      compose_insert: 1e12,
    });
    expect(out).toEqual({ tr_google: 1, compose_insert: 10_000 });
  });
});

// The worker wrote the whole day to storage.local on every translated line, and on
// Firefox asked the browser for the consent each time.
describe('worker usage counting, writes and consent', () => {
  function setup(opts: { firefox?: boolean; consent: boolean; stored?: Day }) {
    vi.resetModules();
    vi.useFakeTimers();
    const writes: unknown[] = [];
    const alarms = new Set<string>();
    let onAlarm: ((a: { name: string }) => void) | undefined;
    const getAll = vi.fn(async () => ({ data_collection: opts.consent ? ['technicalAndInteraction'] : [] }));
    vi.stubGlobal('chrome', {
      runtime: { getURL: () => (opts.firefox ? 'moz-extension://x/' : 'chrome-extension://x/'), getManifest: () => ({ version: '1' }) },
      i18n: { getUILanguage: () => 'fr' },
      storage: {
        local: {
          // A fresh copy per read, as storage.local gives.
          get: async (k: string) => (k === STORAGE_KEY_USAGE && opts.stored ? { [k]: structuredClone(opts.stored) } : {}),
          set: async (o: unknown) => void writes.push(o),
          remove: async () => undefined,
        },
      },
      permissions: { getAll, onAdded: { addListener: () => undefined }, onRemoved: { addListener: () => undefined } },
      alarms: {
        get: async (n: string) => (alarms.has(n) ? { name: n } : undefined),
        create: async (n: string) => void alarms.add(n),
        clear: async (n: string) => alarms.delete(n),
        onAlarm: { addListener: (l: typeof onAlarm) => void (onAlarm = l) },
      },
    });
    return { writes, alarms, getAll, fire: (name: string) => onAlarm?.({ name }) };
  }
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('writes the day once for a burst of lines', async () => {
    const { writes } = setup({ consent: true });
    const m = await import('./usage');
    const s = { ...defaultSettings(), usageStats: true };
    m.installUsage(() => s, () => undefined, Promise.resolve());
    for (let i = 0; i < 40; i++) await m.recordTranslation('google', false, 100);
    expect(writes).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(6_000);
    expect(writes).toHaveLength(1);
  });

  // A worker woken on a new day by a busy chat: each line in flight read yesterday from storage
  // on its own and sent it. TCT got 60 daily events from 7 readers on 2026-12-02 (GA).
  it('sends a finished day once when a burst of lines wakes the worker on a new day', async () => {
    setup({ consent: true, stored: { day: '2026-10-14', counts: { tr_google: 3 }, lat: [], seen: 0 } });
    const sent = vi.fn(async (_url: string, _init: RequestInit) => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', sent);
    const m = await import('./usage');
    m.installUsage(() => ({ ...defaultSettings(), usageStats: true }), () => undefined, Promise.resolve());
    await Promise.all(Array.from({ length: 8 }, () => m.recordTranslation('google', false, 100)));
    expect(sent).toHaveBeenCalledTimes(1);
    const body = JSON.parse(sent.mock.calls[0]?.[1].body as string) as { events: { name: string }[] };
    expect(body.events.map((e) => e.name)).toEqual(['daily_usage', 'daily_skips']);
  });

  // The hourly alarm is what wakes an idle worker: judged on the defaults (no consent), the day was dropped.
  it('waits for the stored settings before it closes a finished day', async () => {
    const { fire } = setup({ consent: true, stored: { day: '2026-10-14', counts: { tr_google: 3 }, lat: [], seen: 0 } });
    const sent = vi.fn(async () => new Response(null, { status: 204 }));
    vi.stubGlobal('fetch', sent);
    const m = await import('./usage');
    let s = defaultSettings();
    let loaded: () => void = () => undefined;
    m.installUsage(() => s, () => undefined, new Promise<void>((r) => (loaded = r)));
    fire('kt-usage');
    await vi.advanceTimersByTimeAsync(10);
    s = { ...s, usageStats: true };
    loaded();
    await vi.advanceTimersByTimeAsync(10);
    expect(sent).toHaveBeenCalledTimes(1);
  });

  it('asks Firefox for its consent once, not once per line', async () => {
    const { getAll } = setup({ firefox: true, consent: true });
    const m = await import('./usage');
    m.installUsage(() => defaultSettings(), () => undefined, Promise.resolve());
    await vi.advanceTimersByTimeAsync(10);
    getAll.mockClear();
    for (let i = 0; i < 10; i++) await m.recordTranslation('google', true);
    expect(getAll.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it('keeps the hourly alarm for a reader who consented, and not for one who did not', async () => {
    const yes = setup({ consent: true });
    let m = await import('./usage');
    m.syncUsageAlarm({ ...defaultSettings(), usageStats: true });
    await vi.advanceTimersByTimeAsync(10);
    expect([...yes.alarms]).toEqual(['kt-usage']);
    // Consent withdrawn: the alarm goes with it.
    m.syncUsageAlarm({ ...defaultSettings(), usageStats: false });
    await vi.advanceTimersByTimeAsync(10);
    expect(yes.alarms.size).toBe(0);
    const no = setup({ consent: false });
    m = await import('./usage');
    m.syncUsageAlarm(defaultSettings());
    await vi.advanceTimersByTimeAsync(10);
    expect(no.alarms.size).toBe(0);
  });
});
