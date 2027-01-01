import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import { COMPOSE_DEBOUNCE_MS } from '~/content/composeLogic';
import type * as Selectors from '~/content/selectors';

const ui = vi.hoisted(() => ({
  state: 'hidden',
  inserted: [] as string[],
  onInsert: undefined as (() => void) | undefined,
  reads: 0,
  mounted: true,
  /** The write into the editor, when it goes through the worker. */
  write: undefined as Promise<void> | undefined,
  chip: false,
  abandoned: 0,
  seventv: false,
}));
const net = vi.hoisted(() => ({ asked: [] as string[], last: undefined as unknown, hold: undefined as Promise<void> | undefined, echo: false, answer: undefined as ((asked: string) => string) | undefined, detects: undefined as string | undefined, hints: [] as (string | undefined)[], second: undefined as (() => Promise<unknown>) | undefined, provider: 'google' }));

// The panel and the network are faked; what is under test is when the
// controller decides to insert, and what.
vi.mock('~/content/composeUi', () => ({
  abandonWrite: () => void ui.abandoned++,
  insertIntoComposer: (_el: HTMLElement, text: string) => {
    ui.inserted.push(text);
    return ui.write && { done: ui.write };
  },
  isComposePreviewMounted: () => ui.mounted,
  isComposePreviewVisible: () => ui.state !== 'hidden',
  isKickSuggestionOpen: () => false,
  mountComposePreview: (_el: HTMLElement, _lang: string, h: { onInsert: () => void }) => {
    ui.onInsert = h.onInsert;
    ui.mounted = true;
  },
  readComposerText: (el: HTMLElement) => {
    ui.reads++;
    return el.textContent ?? '';
  },
  setComposeTargetLang: () => undefined,
  setComposeThrottle: () => undefined,
  unmountComposePreview: () => undefined,
  // As the panel does: a first translation on its way has nothing to show yet.
  updateComposePreview: (s: { kind: string }) => void (ui.state = s.kind === 'loading' && ui.state === 'hidden' ? 'hidden' : s.kind),
  setComposeInsertKey: () => undefined,
  noteComposeInserted: () => undefined,
}));
vi.mock('~/content/langChip', () => ({
  mountLangChip: () => void (ui.chip = true),
  unmountLangChip: () => void (ui.chip = false),
  updateLangChip: () => undefined,
}));
vi.mock('~/content/platform', () => ({ refresh7TV: () => ui.seventv }));
vi.mock('~/content/usage', () => ({ countUsage: () => undefined }));
vi.mock('~/content/selectors', async (orig) => ({
  ...(await orig<typeof Selectors>()),
  findComposer: () => document.querySelector<HTMLElement>('#composer'),
}));
vi.mock('~/shared/messages', () => ({
  send: async (m: { payload: { text: string; targetLang: string; sourceLangHint?: string } }) => {
    net.asked.push(m.payload.text);
    net.last = m.payload;
    net.hints.push(m.payload.sourceLangHint);
    const lang = m.payload.targetLang.toUpperCase();
    await net.hold;
    if (m.payload.sourceLangHint === 'fr' && net.second) return net.second();
    return {
      type: 'translate.result',
      payload: { ok: true, result: { translatedText: net.answer?.(m.payload.text) ?? (net.echo ? m.payload.text : `${lang}[${m.payload.text}]`), detectedLang: m.payload.sourceLangHint ?? net.detects ?? 'auto', provider: net.provider, cached: false } },
    };
  },
}));

const { ComposeController } = await import('~/content/compose');

let controller: InstanceType<typeof ComposeController> | undefined;

function typeInto(el: HTMLElement, text: string): void {
  el.textContent = text;
  el.dispatchEvent(new Event('input'));
}

function pressTab(el: HTMLElement): void {
  el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
}

async function previewFor(el: HTMLElement, text: string): Promise<void> {
  typeInto(el, text);
  await vi.advanceTimersByTimeAsync(COMPOSE_DEBOUNCE_MS + 10);
  expect(ui.state).toBe('ready');
}

beforeEach(() => {
  vi.useFakeTimers();
  ui.state = 'hidden';
  ui.inserted = [];
  ui.mounted = true;
  ui.write = undefined;
  ui.abandoned = 0;
  ui.seventv = false;
  net.asked = [];
  net.hold = undefined;
  net.echo = false;
  net.answer = undefined;
  document.body.innerHTML = '<div id="composer" contenteditable="true"></div>';
  controller = new ComposeController({
    ...defaultSettings(),
    composeEnabled: true,
    composeTargetLang: 'en',
    showComposerChip: false,
  });
  controller.start();
});

afterEach(() => {
  controller?.stop();
  vi.useRealTimers();
});

const composer = (): HTMLElement => document.querySelector<HTMLElement>('#composer')!;

describe('writing', () => {
  it('a box taken off the page takes its preview with it', async () => {
    await previewFor(composer(), 'hola amigo como estas');
    composer().remove();
    controller!.followRoute();
    await vi.advanceTimersByTimeAsync(2000);
    expect(ui.state).toBe('hidden');
  });
  it('a request that fails late does not hide the draft shown since', async () => {
    await previewFor(composer(), 'hola amigo como estas');
    let fail!: (e: Error) => void;
    net.hold = new Promise<void>((_, no) => (fail = no));
    typeInto(composer(), 'hola amigo como estas y mas');
    await vi.advanceTimersByTimeAsync(COMPOSE_DEBOUNCE_MS + 10);
    net.hold = undefined;
    await previewFor(composer(), 'hola amigo como estas');
    fail(new Error('restarted'));
    await vi.advanceTimersByTimeAsync(50);
    expect(ui.state).toBe('ready');
  });
  it('switched off, the preview leaves and Tab inserts nothing', async () => {
    await previewFor(composer(), 'hola amigo como estas');
    controller!.updateSettings({ ...defaultSettings(), composeEnabled: true, composeTargetLang: 'en', showComposerChip: false, enabled: false });
    pressTab(composer());
    await vi.advanceTimersByTimeAsync(2000);
    expect([ui.state, ui.inserted.length]).toEqual(['hidden', 0]);
  });
});

describe('writing', () => {
  it('the words typed back after a late write have their preview again', async () => {
    let landed!: () => void;
    ui.write = new Promise<void>((r) => (landed = r));
    await previewFor(composer(), 'hola amigo como estas');
    pressTab(composer());
    composer().textContent = 'EN[hola amigo como estas]';
    landed();
    await vi.advanceTimersByTimeAsync(10);
    typeInto(composer(), 'hola amigo como estas');
    await vi.advanceTimersByTimeAsync(COMPOSE_DEBOUNCE_MS + 10);
    expect(ui.state).toBe('ready');
  });
});

describe('what a late write or an unchanged draft leaves behind', () => {
  it('shows no translation of another draft after a pause', async () => {
    const on = { ...defaultSettings(), composeEnabled: true, composeTargetLang: 'en', showComposerChip: false };
    net.echo = true;
    typeInto(composer(), 'buenas noches a todos');
    await vi.advanceTimersByTimeAsync(COMPOSE_DEBOUNCE_MS + 10);
    net.echo = false;
    await previewFor(composer(), 'hola amigo como estas');
    typeInto(composer(), 'buenas noches a todos');
    await vi.advanceTimersByTimeAsync(COMPOSE_DEBOUNCE_MS + 10);
    controller!.updateSettings({ ...on, enabled: false });
    controller!.updateSettings(on);
    await vi.advanceTimersByTimeAsync(10);
    expect(ui.state).toBe('hidden');
  });
  it('previews what was typed while the page was still writing', async () => {
    let landed!: () => void;
    ui.write = new Promise<void>((r) => (landed = r));
    await previewFor(composer(), 'hola amigo como estas');
    pressTab(composer());
    typeInto(composer(), 'EN[hola amigo como estas] y otra cosa');
    landed();
    await vi.advanceTimersByTimeAsync(COMPOSE_DEBOUNCE_MS + 10);
    expect(ui.state).toBe('ready');
  });
});
