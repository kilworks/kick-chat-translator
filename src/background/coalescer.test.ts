import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Mock } from 'vitest';
import type { Settings } from '~/shared/settings';
import type { TranslationOutcome, TranslationRequest } from '~/shared/types';
import { BATCH_MAX_ITEMS, BATCH_WINDOW_MS, MIN_BATCH_WINDOW_MS } from '~/shared/constants';
import { TranslationCoalescer } from './coalescer';
import { translateGroup } from './translator';
import type { TranslationCache } from './cache';
import type { StatsTracker } from './stats';

vi.mock('./translator', () => ({ translateGroup: vi.fn() }));

const mockTranslateGroup = translateGroup as unknown as Mock;

function okOutcome(req: TranslationRequest): TranslationOutcome {
  return {
    ok: true,
    result: {
      messageId: req.messageId,
      translatedText: `t:${req.text}`,
      detectedLang: 'es',
      provider: 'deepl',
      cached: false,
    },
  };
}

function makeCoalescer() {
  const recordRequest = vi.fn();
  const recordError = vi.fn();
  const cache = {
    key: (text: string, target: string) => `${target}:${text}`,
    setMany: vi.fn(async () => undefined),
  } as unknown as TranslationCache;
  const stats = { recordRequest, recordError } as unknown as StatsTracker;
  const coalescer = new TranslationCoalescer({
    getSettings: () => ({ concurrency: 4 }) as Settings,
    cache,
    stats,
  });
  return { coalescer, recordRequest, recordError, cache };
}

function req(text: string, targetLang = 'en', messageId = text): TranslationRequest {
  return { messageId, text, targetLang };
}

describe('TranslationCoalescer', () => {
  beforeEach(() => {
    mockTranslateGroup.mockReset();
    mockTranslateGroup.mockImplementation((reqs: TranslationRequest[]) =>
      Promise.resolve(reqs.map(okOutcome)),
    );
  });

  it('sends one dispatch for messages submitted in the same window', async () => {
    const { coalescer } = makeCoalescer();
    const results = await Promise.all([
      coalescer.submit(req('uno')),
      coalescer.submit(req('dos')),
      coalescer.submit(req('tres')),
    ]);

    expect(mockTranslateGroup).toHaveBeenCalledTimes(1);
    expect((mockTranslateGroup.mock.calls[0]![0] as TranslationRequest[]).map((r) => r.text)).toEqual([
      'uno',
      'dos',
      'tres',
    ]);
    expect(results.every((r) => r.ok)).toBe(true);
  });

  it('tells a line that rides along from one that costs a request', async () => {
    const { coalescer } = makeCoalescer();
    expect(coalescer.joins('k1', 'en')).toBe(false);
    const first = coalescer.submit(req('uno'), 'k1');
    expect(coalescer.joins('k2', 'en')).toBe(true);
    expect(coalescer.joins('k2', 'fr')).toBe(false);
    await first;
    expect(coalescer.joins('k2', 'en')).toBe(false);
  });

  // The hint is part of the dedup key: looked up without it, a repeated line whose group
  // had left was charged to the channel although it joins the request in flight.
  it('knows a hinted line whose group has left but has no answer yet', async () => {
    const { coalescer } = makeCoalescer();
    let answer: () => void = () => undefined;
    mockTranslateGroup.mockImplementation(
      (reqs: TranslationRequest[]) => new Promise((resolve) => (answer = () => resolve(reqs.map(okOutcome)))),
    );
    const first = coalescer.submit({ ...req('hola'), sourceLangHint: 'es' }, 'k1');
    await vi.waitFor(() => expect(mockTranslateGroup).toHaveBeenCalledTimes(1));
    expect(coalescer.joins('k1', 'en', 'es')).toBe(true);
    // Another hint is another request.
    expect(coalescer.joins('k1', 'en', 'pt')).toBe(false);
    expect(coalescer.joins('k1', 'en')).toBe(false);
    answer();
    await first;
    expect(coalescer.joins('k1', 'en', 'es')).toBe(false);
  });

  it('translates duplicated text once and resolves every caller', async () => {
    const { coalescer, recordRequest } = makeCoalescer();
    const [a, b] = await Promise.all([coalescer.submit(req('same')), coalescer.submit(req('same', 'en', '2'))]);

    const dispatched = mockTranslateGroup.mock.calls[0]![0] as TranslationRequest[];
    expect(dispatched).toHaveLength(1);
    expect(a.ok && a.result.translatedText).toBe('t:same');
    expect(b.ok && b.result.translatedText).toBe('t:same');
    // The extra caller is booked as a cache hit, not a second provider call.
    expect(recordRequest.mock.calls.filter((c) => c[3] === true)).toHaveLength(1);
  });

  it('keeps different target languages in separate dispatches', async () => {
    const { coalescer } = makeCoalescer();
    await Promise.all([coalescer.submit(req('hola', 'en')), coalescer.submit(req('hola', 'fr'))]);

    expect(mockTranslateGroup).toHaveBeenCalledTimes(2);
    const targets = mockTranslateGroup.mock.calls
      .map((c) => (c[0] as TranslationRequest[])[0]!.targetLang)
      .sort();
    expect(targets).toEqual(['en', 'fr']);
  });

  it('flushes immediately once the batch is full instead of waiting for the window', async () => {
    const { coalescer } = makeCoalescer();
    const pending = Array.from({ length: BATCH_MAX_ITEMS }, (_, i) => coalescer.submit(req(`m${i}`)));
    await Promise.all(pending);

    expect(mockTranslateGroup).toHaveBeenCalledTimes(1);
    expect(mockTranslateGroup.mock.calls[0]![0]).toHaveLength(BATCH_MAX_ITEMS);
  });

  it('resolves every caller with an error when the dispatch throws', async () => {
    const { coalescer, recordError } = makeCoalescer();
    mockTranslateGroup.mockRejectedValue(new Error('network down'));

    const results = await Promise.all([coalescer.submit(req('uno')), coalescer.submit(req('dos'))]);
    expect(results.every((r) => !r.ok)).toBe(true);
    expect(recordError).toHaveBeenCalledTimes(2);
  });

  it('does not write skipCacheWrite results to cache and keeps distinct sourceLangHints separate', async () => {
    const { coalescer, cache } = makeCoalescer();
    await Promise.all([
      coalescer.submit({ ...req('ambig'), sourceLangHint: 'sv', noCache: true, skipCacheWrite: true }),
      coalescer.submit({ ...req('ambig'), sourceLangHint: 'pl' }),
    ]);
    const dispatched = mockTranslateGroup.mock.calls[0]![0] as TranslationRequest[];
    expect(dispatched).toHaveLength(2);
    const writes = (cache.setMany as unknown as Mock).mock.calls[0]![0] as { key: string }[];
    expect(writes).toHaveLength(1);
    expect(writes[0]!.key).toBe('en:ambig');
  });
});

/**
 * How long a line is held before dispatch, and why the thresholds sit where
 * they do.
 *
 * A window only earns its latency if another line arrives during it. Expected
 * arrivals are rate x window, so 180ms needs roughly 5.5 lines a second to
 * collect even one more. The tiers used to open at 3 lines per TEN seconds,
 * which is 0.3/s, so an ordinary chat waited 180ms to be batched with nothing.
 *
 * Measured on a live channel, 90 seconds, 40 translations: 217ms end to end at
 * p50 of which 186ms was this wait, while Google answered in 43ms, and 24 of 27
 * dispatches carried a single message.
 */
describe('TranslationCoalescer window', () => {
  beforeEach(() => {
    mockTranslateGroup.mockReset();
    mockTranslateGroup.mockImplementation((reqs: TranslationRequest[]) =>
      Promise.resolve(reqs.map(okOutcome)),
    );
  });

  /**
   * Fake milliseconds a line is held, once `warm` lines have already gone
   * through inside the estimator's ten-second memory.
   *
   * Warming happens in waves below BATCH_MAX_ITEMS, each drained before the
   * next. A single wave of 60 would trip the full-batch flush at 40 and leave
   * the remaining 20 waiting on a timer the measurement had stopped advancing,
   * which is a hung test, not a slow window.
   */
  async function waitedMs(warm: number): Promise<number> {
    vi.useFakeTimers();
    try {
      const { coalescer } = makeCoalescer();
      let sent = 0;
      while (sent < warm) {
        const wave = Math.min(30, warm - sent);
        const pending: Promise<unknown>[] = [];
        for (let i = 0; i < wave; i++) pending.push(coalescer.submit(req(`warm${sent + i}`)));
        sent += wave;
        await vi.advanceTimersByTimeAsync(400);
        await Promise.all(pending);
      }

      mockTranslateGroup.mockClear();
      const measured = coalescer.submit(req('mesure'));
      const started = Date.now();
      // Advanced in small steps so the moment the timer fires is observable
      // rather than jumped over.
      for (let t = 0; t < 600; t += 5) {
        await vi.advanceTimersByTimeAsync(5);
        if (mockTranslateGroup.mock.calls.length > 0) break;
      }
      const held = Date.now() - started;
      await measured;
      return held;
    } finally {
      vi.useRealTimers();
    }
  }

  it('holds an ordinary chat for the floor, not the batching window', async () => {
    // A handful of lines in the last ten seconds, where a 180ms window collects
    // a fraction of one extra line.
    const waited = await waitedMs(3);
    expect(waited).toBeLessThanOrEqual(MIN_BATCH_WINDOW_MS + 5);
    // Control: the assertion above must be able to fail. The old tiers held
    // this same traffic for BATCH_WINDOW_MS.
    expect(waited, 'held for the full batching window on a quiet chat').toBeLessThan(
      BATCH_WINDOW_MS,
    );
  });

  it('still batches a chat fast enough for batching to pay', async () => {
    // 60 lines in the last ten seconds is 6/s, past the point where a 180ms
    // window collects more than one line.
    const waited = await waitedMs(60);
    expect(waited).toBeGreaterThanOrEqual(BATCH_WINDOW_MS - 5);
  });
});

describe('TranslationCoalescer, writes and in-flight copies', () => {
  beforeEach(() => {
    mockTranslateGroup.mockReset();
    mockTranslateGroup.mockImplementation((reqs: TranslationRequest[]) => Promise.resolve(reqs.map(okOutcome)));
  });

  // One transaction per translated line was the worker's steadiest disk churn.
  it('writes a whole batch to the cache once, not once per line', async () => {
    const { coalescer, cache } = makeCoalescer();
    await Promise.all([coalescer.submit(req('uno')), coalescer.submit(req('dos')), coalescer.submit(req('tres'))]);
    const many = (cache as unknown as { setMany: Mock }).setMany;
    expect(many).toHaveBeenCalledTimes(1);
    expect(many.mock.calls[0]![0]).toHaveLength(3);
  });

  // The dedup ended when the batch was SENT: copypasta arriving while a slow
  // provider was still answering paid one request per copy.
  it('joins a copy of a line whose request is still in flight', async () => {
    let answer: (o: TranslationOutcome[]) => void = () => undefined;
    mockTranslateGroup.mockImplementationOnce(() => new Promise<TranslationOutcome[]>((r) => (answer = r)));
    const { coalescer } = makeCoalescer();
    const first = coalescer.submit(req('kappa', 'en', 'a'));
    await new Promise((r) => setTimeout(r, MIN_BATCH_WINDOW_MS + 30));
    expect(mockTranslateGroup).toHaveBeenCalledTimes(1);
    const copy = coalescer.submit(req('kappa', 'en', 'b'));
    answer([okOutcome(req('kappa'))]);
    await Promise.all([first, copy]);
    expect(mockTranslateGroup).toHaveBeenCalledTimes(1);
  });

  // The key folds case and the punctuation at the ends. A draft needs the answer to its own words.
  it('does not hand a draft the answer to a look-alike', async () => {
    const { coalescer, cache } = makeCoalescer();
    const key = cache.key('hola', 'en');
    const [chat, draft] = await Promise.all([
      coalescer.submit(req('hola', 'en', 'a'), key),
      coalescer.submit({ ...req('Hola!', 'en', 'b'), formal: true, noCache: true }, key),
    ]);
    expect(chat).toMatchObject({ result: { translatedText: 't:hola' } });
    expect(draft).toMatchObject({ result: { translatedText: 't:Hola!' } });
  });

  // The same spam retried by several viewers at once: one request, and joins() says it is free.
  it('lets look-alike retries of chat lines share one request', async () => {
    const { coalescer, cache } = makeCoalescer();
    const key = cache.key('que grande', 'en');
    const first = coalescer.submit({ ...req('que grande', 'en', 'a'), noCache: true }, key);
    expect(coalescer.joins(key, 'en')).toBe(true);
    await Promise.all([first, coalescer.submit({ ...req('QUE GRANDE!!', 'en', 'b'), noCache: true }, key)]);
    expect(mockTranslateGroup.mock.calls.flatMap((c) => c[0] as unknown[])).toHaveLength(1);
  });
});

/** The window follows the chat: no wait on a quiet one, a longer one on a flood so it costs fewer requests. */
describe('TranslationCoalescer window', () => {
  beforeEach(() => vi.useFakeTimers({ now: 90_000_000 }));
  afterEach(() => vi.useRealTimers());

  async function windowAfter(linesInTenSeconds: number): Promise<number> {
    mockTranslateGroup.mockReset();
    mockTranslateGroup.mockImplementation(async (reqs: TranslationRequest[]) => reqs.map(okOutcome));
    const { coalescer } = makeCoalescer();
    const line = (i: number): TranslationRequest => ({ messageId: `${i}`, text: `linea ${i}`, targetLang: 'fr' });
    for (let i = 0; i < linesInTenSeconds; i++) void coalescer.submit(line(i));
    await vi.advanceTimersByTimeAsync(1_000);
    mockTranslateGroup.mockClear();
    void coalescer.submit(line(10_000));
    let ms = 0;
    while (mockTranslateGroup.mock.calls.length === 0 && ms < 1_000) await vi.advanceTimersByTimeAsync((ms++, 1));
    return ms;
  }

  it.each([
    [2, 40],
    [60, 180],
    [260, 300],
  ])('%i lines in ten seconds are followed by a window of %i ms', async (lines, ms) => {
    expect(await windowAfter(lines)).toBe(ms);
  });

  it('forgets a flood ten seconds later', async () => {
    mockTranslateGroup.mockReset();
    mockTranslateGroup.mockImplementation(async (reqs: TranslationRequest[]) => reqs.map(okOutcome));
    const { coalescer } = makeCoalescer();
    for (let i = 0; i < 260; i++) void coalescer.submit({ messageId: `${i}`, text: `linea ${i}`, targetLang: 'fr' });
    await vi.advanceTimersByTimeAsync(11_000);
    mockTranslateGroup.mockClear();
    void coalescer.submit({ messageId: 'x', text: 'tranquilo ahora', targetLang: 'fr' });
    await vi.advanceTimersByTimeAsync(41);
    expect(mockTranslateGroup).toHaveBeenCalledTimes(1);
  });

  it('answers every waiter when the chain itself throws', async () => {
    mockTranslateGroup.mockReset();
    mockTranslateGroup.mockRejectedValue(new Error('boom'));
    const { coalescer } = makeCoalescer();
    const line: TranslationRequest = { messageId: '1', text: 'hola', targetLang: 'fr' };
    const both = Promise.all([coalescer.submit(line), coalescer.submit(line)]);
    await vi.advanceTimersByTimeAsync(500);
    for (const o of await both) expect(o).toMatchObject({ ok: false, error: { code: 'dispatch' } });
  });
});
