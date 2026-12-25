/**
 * One chat line through the extension's own code, from the row on screen to the translation under it:
 * the real pipeline, the real phrase table, the real service client. Only the network is replaced, by
 * the answers already in hand, and a variant may change the first question of a line.
 */
import { LID_MODEL } from './page';
import { translateGroup, resetProviderHealth } from '~/background/translator';
import { setSyncLidPredictor } from '~/content/langDetect';
import { memCache } from '~/content/memcache';
import { TranslationPipeline } from '~/content/pipeline';
import { extractMessageText } from '~/content/selectors';
import { answerAround } from '~/shared/links';
import { decodeModelBytes, lidPredict } from '~/shared/lid/model';
import type { RuntimeMessage, RuntimeResponse } from '~/shared/messages';
import { defaultSettings, type Settings } from '~/shared/settings';
import { getSemanticOverride, phraseLanguage } from '~/shared/transliterationGuard';
import type { TranslationOutcome, TranslationRequest } from '~/shared/types';
import type { Variant } from './variants';

const model = decodeModelBytes(LID_MODEL);
if (!model) throw new Error('public/lid/st3all-lin.bin cannot be read');
setSyncLidPredictor((text) => lidPredict(text, model));

/** What went out for a line: to the service, answered by the phrase table, or nothing at all. */
export type Sent = { to: 'service'; text: string; sourceLang: string } | { to: 'table'; answer: string } | { to: 'nobody' };

export interface Reading {
  sent: Sent;
  /** What the reader sees under the line, null when it is left as typed. */
  shown: string | null;
  /** Requests this line needs and nobody answered yet: `shown` is not final. */
  missing: string[];
}

/** The answer of the service to a request, by `requestKey`, as its raw body. */
export type Answers = (key: string) => string | undefined;

/** Two requests with one key get one answer: the `client` the extension rotates does not count. */
export function requestKey(url: string): string {
  const q = new URL(url).searchParams;
  return JSON.stringify([q.get('sl'), q.get('tl'), q.get('q')]);
}

interface Line {
  arm: Arm;
  asked: number;
  sent: Sent;
  missing: Map<string, string>;
}

/** The line being read. One at a time: the pipeline and the client share this process. */
let current: Line | undefined;

globalThis.fetch = (input) => {
  // Only string addresses leave the Google client.
  const url = input as string;
  const line = current!;
  const key = requestKey(url);
  if (line.sent.to === 'nobody') {
    const q = new URL(url).searchParams;
    line.sent = { to: 'service', text: q.get('q') ?? '', sourceLang: q.get('sl') ?? 'auto' };
  }
  const body = line.arm.answers(key);
  if (body !== undefined) return Promise.resolve(new Response(body));
  if (!line.missing.has(key)) line.missing.set(key, url);
  return Promise.reject(new Error('no answer yet'));
};

/** The service worker's side of a translation (background/index.ts, handleTranslate), without its caches and budgets. */
async function translate(request: TranslationRequest, line: Line): Promise<TranslationOutcome> {
  const { variant, target, channelLang, settings } = line.arm;
  let req = request;
  if (line.asked++ === 0 && variant.ask) {
    const { sourceLangHint, ...rest } = request;
    const q = variant.ask({ text: request.text, ...(sourceLangHint ? { sourceLang: sourceLangHint } : {}) }, { target, channelLang });
    req = { ...rest, text: q.text, ...(q.sourceLang ? { sourceLangHint: q.sourceLang } : {}) };
  }
  let row: string | undefined;
  const answer = answerAround(req.text, (words) => {
    row = phraseLanguage(words, target);
    return getSemanticOverride(words, target);
  });
  if (answer) {
    if (line.sent.to === 'nobody') line.sent = { to: 'table', answer };
    const detectedLang = row ?? req.sourceLangHint ?? 'auto';
    return { ok: true, result: { messageId: req.messageId, translatedText: answer, detectedLang, provider: 'local', cached: false } };
  }
  // A line without its answer yet is no failure of the service: the next one must not find it resting.
  resetProviderHealth('google');
  return (await translateGroup([req], settings, 1))[0]!;
}

chrome.runtime.sendMessage = ((msg: RuntimeMessage, done: (res: RuntimeResponse) => void): void => {
  if (msg.type !== 'translate') return done({ type: 'ack' });
  void translate(msg.payload, current!).then((payload) => done({ type: 'translate.result', payload }));
}) as typeof chrome.runtime.sendMessage;

const TRANSLATION = '.kt-translation, .kt-translation-inline, .kt-translation-replace';
const turn = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** One channel read by one version of the extension. Its lines go through in the order they were written. */
export class Arm {
  readonly settings: Settings;
  private readonly pipeline: TranslationPipeline;

  constructor(
    readonly variant: Variant,
    readonly target: string,
    readonly channelLang: string | undefined,
    readonly answers: Answers,
  ) {
    this.settings = { ...defaultSettings(), targetLang: target, pauseWhenHidden: false, providerOrder: ['google'], showSourceBadge: false, showProviderBadge: false };
    this.pipeline = new TranslationPipeline(this.settings);
    // Its timer only trims a map, and would keep the process alive.
    this.pipeline.dispose();
    this.pipeline.setChannelLang('bench', channelLang);
  }

  async read(typed: string): Promise<Reading> {
    const row = document.createElement('div');
    row.setAttribute('data-index', '0');
    const target = document.createElement('div');
    target.className = 'group';
    const words = document.createElement('span');
    words.className = 'font-normal';
    words.textContent = typed;
    target.append(words);
    row.append(target);
    document.body.append(row);
    const line: Line = { arm: this, asked: 0, sent: { to: 'nobody' }, missing: new Map() };
    current = line;
    try {
      const text = extractMessageText(row);
      // The page never hands an empty line to the pipeline.
      if (!text) return { sent: line.sent, shown: null, missing: [] };
      await this.pipeline.onDomMessage({ rowElement: row, injectionTarget: target, id: 'line', text, channel: 'bench', username: '', isBot: false });
      // The pipeline does not wait for its own answer: a translation, a reason or an error says it is done.
      for (let turns = 0; !target.title && !target.querySelector(`${TRANSLATION}, .kt-error`); turns++) {
        if (turns > 1000) throw new Error('a line was neither translated nor left');
        await turn();
      }
      const shown = target.querySelector(`:is(${TRANSLATION}) > span`)?.textContent ?? null;
      return { sent: line.sent, shown, missing: [...line.missing.values()] };
    } finally {
      row.remove();
      // The extension keeps answers in the page; here one version would read the other's.
      memCache.clear();
    }
  }
}
