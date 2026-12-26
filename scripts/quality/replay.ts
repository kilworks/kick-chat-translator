/**
 * One chat line through the extension's own code, from the row on screen to the translation under it:
 * the real pipeline, the real phrase table, the real service client. Only the network is replaced, by
 * the answers already in hand, and a variant may change the first question of a line.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { LID_MODEL } from './page';
import { translateGroup, resetProviderHealth } from '~/background/translator';
import { googleProvider } from '~/background/translator/google';
import type { ProviderResult } from '~/background/translator/types';
import { setSyncLidPredictor } from '~/content/langDetect';
import { memCache } from '~/content/memcache';
import { TranslationPipeline } from '~/content/pipeline';
import { extractMessageText } from '~/content/selectors';
import { answerAround } from '~/shared/links';
import { decodeModelBytes, lidPredict } from '~/shared/lid/model';
import type { RuntimeMessage, RuntimeResponse } from '~/shared/messages';
import { defaultSettings } from '~/shared/settings';
import { getSemanticOverride, phraseLanguage } from '~/shared/transliterationGuard';
import type { TranslationOutcome, TranslationRequest } from '~/shared/types';
import type { Question, Variant } from './variants';

const model = decodeModelBytes(LID_MODEL);
if (!model) throw new Error('public/lid/st3all-lin.bin cannot be read');
setSyncLidPredictor((text) => lidPredict(text, model));

/** What went out for a line: to the service, answered by the phrase table, or nothing at all. */
export type Sent = { to: 'service'; text: string; sourceLang: string } | { to: 'table'; answer: string } | { to: 'nobody' };

/** One line of a request to the service, as the extension's client takes it. */
export interface Wanted {
  /** Two with the same key get the same answer. */
  key: string;
  text: string;
  targetLang: string;
  sourceLangHint?: string;
}

/** The service's answer to one line. */
export type Answer = Pick<ProviderResult, 'translatedText' | 'detectedLang'>;
export type Answers = (key: string) => Answer | undefined;

export interface Reading {
  sent: Sent;
  /** The first question about the line, before the variant. None when the line was left. */
  question?: Question;
  /** What the reader sees under the line, null when it is left as typed. */
  shown: string | null;
  /** What the service is asked for this line. While one has no answer, `shown` is not final. */
  wanted: Wanted[];
}

/** What a channel's earlier lines taught the extension, as numbers. */
export type Learnt = Record<string, number>;

interface Line {
  channel: Channel;
  variant: Variant;
  typed: string;
  asked: number;
  question?: Question;
  /** The language announced for the question being answered. */
  hint?: string;
  sent: Sent;
  wanted: Map<string, Wanted>;
}

/** The line being read. One at a time: the pipeline and the client share this process. */
let current: Line | undefined;
/** Set while the client asks the service for good. */
let network: typeof fetch | undefined;

globalThis.fetch = (input, init) => {
  if (network) return network(input, init);
  // A line read alone goes through the client's request for one line, whose address says it all.
  const q = new URL(input as string).searchParams;
  const [text, sourceLang] = [q.get('q') ?? '', q.get('sl') ?? 'auto'];
  // Not the `client` the extension rotates.
  const key = JSON.stringify([sourceLang, q.get('tl'), text]);
  const line = current!;
  if (line.sent.to === 'nobody') line.sent = { to: 'service', text, sourceLang };
  // The client announces Japanese by itself when it turned Latin letters into kana.
  const hint = sourceLang === 'auto' ? undefined : (line.hint ?? sourceLang);
  line.wanted.set(key, { key, text, targetLang: line.channel.target, ...(hint ? { sourceLangHint: hint } : {}) });
  const answer = line.channel.answers(key);
  if (!answer) return Promise.reject(new Error('no answer yet'));
  return Promise.resolve(new Response(JSON.stringify([[[answer.translatedText, text]], null, answer.detectedLang])));
};

/**
 * One request for several lines, written and read by the extension's own client: the grouped address for two
 * lines or more. All must share their languages, as the client announces a source only then. A line it could
 * not answer comes back blank.
 */
export async function askTogether(lines: readonly Wanted[], send: typeof fetch): Promise<Answer[]> {
  network = send;
  try {
    const { deeplApiKey, deeplPlan, lingvaInstance, myMemoryEmail } = defaultSettings();
    return await googleProvider.translateBatch!(
      lines.map(({ text, targetLang, sourceLangHint }) => ({ messageId: 'bench', text, targetLang, ...(sourceLangHint ? { sourceLangHint } : {}) })),
      { deeplApiKey, deeplPlan, lingvaInstance, myMemoryEmail, concurrency: 1 },
    );
  } finally {
    network = undefined;
  }
}

/** A table of the package, as background/spelling.ts hands it over. */
const spellingFile = (lang: string): string => readFileSync(resolve(import.meta.dirname, `../../public/spelling/${lang}.txt`), 'utf8');

/** The service worker's side of a translation (background/index.ts, handleTranslate), without its caches and budgets. */
async function translate(request: TranslationRequest, line: Line): Promise<TranslationOutcome> {
  const { target, channelLang, settings } = line.channel;
  let req = request;
  if (line.asked++ === 0) {
    const { sourceLangHint, ...rest } = request;
    line.question = { text: request.text, ...(sourceLangHint ? { sourceLang: sourceLangHint } : {}) };
    if (line.variant.ask) {
      const q = line.variant.ask(line.question, { typed: line.typed, target, channelLang });
      req = { ...rest, text: q.text, ...(q.sourceLang ? { sourceLangHint: q.sourceLang } : {}) };
    }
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
  line.hint = req.sourceLangHint;
  // A line without its answer yet is no failure of the service: the next one must not find it resting.
  resetProviderHealth('google');
  return (await translateGroup([req], settings, 1))[0]!;
}

chrome.runtime.sendMessage = ((msg: RuntimeMessage, done: (res: RuntimeResponse) => void): void => {
  // Without its tables the pipeline would send such a line as typed, and the bench would measure an extension nobody has.
  if (msg.type === 'spelling.table') return done({ type: 'spelling.table', payload: spellingFile(msg.lang) });
  if (msg.type !== 'translate') return done({ type: 'ack' });
  void translate(msg.payload, current!).then((payload) => done({ type: 'translate.result', payload }));
}) as typeof chrome.runtime.sendMessage;

const TRANSLATION = '.kt-translation, .kt-translation-inline, .kt-translation-replace';
const CHANNEL = 'bench';
const turn = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

/** One channel, read by one reader. Its lines go through in the order they were written. */
export class Channel {
  readonly settings;
  private readonly pipeline: TranslationPipeline;

  constructor(
    readonly target: string,
    readonly channelLang: string | undefined,
    readonly answers: Answers,
  ) {
    this.settings = { ...defaultSettings(), targetLang: target, pauseWhenHidden: false, providerOrder: ['google' as const], showSourceBadge: false, showProviderBadge: false };
    this.pipeline = new TranslationPipeline(this.settings);
    // Its timer only trims a map, and would keep the process alive.
    this.pipeline.dispose();
    this.pipeline.setChannelLang(CHANNEL, channelLang);
    // Or the first line would start over what `goBackTo` gave.
    this.pipeline['priorChannel'] = CHANNEL;
  }

  /**
   * What the lines before this one taught: the family of the stream's language (streamPrior.ts). Nothing else is
   * carried from line to line here, since the input names no author and no game.
   */
  learnt(): Learnt {
    return { ...this.pipeline['prior'] } as unknown as Learnt;
  }

  /** To read a line again, as another variant or in another run, after the same lines as the first time. */
  goBackTo(learnt: Learnt): void {
    Object.assign(this.pipeline['prior'], learnt);
  }

  async read(typed: string, variant: Variant): Promise<Reading> {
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
    const line: Line = { channel: this, variant, typed, asked: 0, sent: { to: 'nobody' }, wanted: new Map() };
    current = line;
    try {
      const text = extractMessageText(row);
      // The page never hands an empty line to the pipeline.
      if (!text) return { sent: line.sent, shown: null, wanted: [] };
      await this.pipeline.onDomMessage({ rowElement: row, injectionTarget: target, id: 'line', text, channel: CHANNEL, username: '', isBot: false });
      // The pipeline does not wait for its own answer: a translation, a reason or an error says it is done.
      for (let turns = 0; !target.title && !target.querySelector(`${TRANSLATION}, .kt-error`); turns++) {
        if (turns > 1000) throw new Error('a line was neither translated nor left');
        await turn();
      }
      const shown = target.querySelector(`:is(${TRANSLATION}) > span`)?.textContent ?? null;
      return { sent: line.sent, ...(line.question ? { question: line.question } : {}), shown, wanted: [...line.wanted.values()] };
    } finally {
      row.remove();
      // The extension keeps answers in the page; here one version would read the other's.
      memCache.clear();
    }
  }
}
