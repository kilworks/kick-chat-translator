/**
 * Random input against the interface's pure rules, with a simulated translation.
 *   UI_SEED=1 UI_N=20000 npx vitest run --config scripts/heavy/vitest.config.ts ui-fuzz
 */
import { expect, it } from 'vitest';
import { colsFor, gridLines, gridMove, panelGeometry, PANEL_COLUMN_SHARE } from '~/content/langMenu';
import { computePanelGeom } from '~/content/composeLogic';
import { inject, removeAllArtifacts } from '~/content/injector';
import { matchUiLocale } from '~/shared/uiLocaleMatch';
import { UI_LOCALES, resolveUiLocale } from '~/shared/i18n';
import { toLines, toNames } from '~/options/sections/FilterSection';
import { defaultSettings } from '~/shared/settings';

const SEED = Number(process.env.UI_SEED ?? 20261227);
const N = Number(process.env.UI_N ?? 20000);
let state = SEED % 2147483647 || 1;
const rnd = (): number => (state = (state * 48271) % 2147483647) / 2147483647;
const int = (a: number, b: number): number => a + Math.floor(rnd() * (b - a + 1));
const pick = <T>(a: readonly T[]): T => a[int(0, a.length - 1)]!;
const BITS = ['a', 'Z', '9', ' ', '  ', ',', '，', '\n', '\t', '@', '!', '*', '→', '->', ':', '/', '.', 'https://kick.com/', 'https://www.twitch.tv/', '<img src=x onerror=1>', '</div>', '&amp;', '"', "'", '草', 'שלום', 'مرحبا', '\u202e', '\u200d', '\u0000', '😀', '[emote:1:kekW]', 'é', 'ß', 'İ'];
const text = (max = 14): string => Array.from({ length: int(0, max) }, () => pick(BITS)).join('');

it(`names and lists typed at random (${N})`, () => {
  for (let i = 0; i < N; i++) {
    const typed = text(20);
    for (const parse of [toNames, toLines]) {
      const once = parse(typed);
      const why = `seed ${SEED} #${i} ${JSON.stringify(typed)}`;
      // What the field shows after a save, parsed again, is what was saved.
      expect(parse(once.join('\n')), why).toEqual(once);
      expect(once.every((e) => e !== ''), why).toBe(true);
    }
  }
});

it(`the language panel and the preview stay in the window (${N})`, () => {
  for (let i = 0; i < N; i++) {
    const viewport = { width: int(280, 2600), height: int(200, 1600) };
    const column = { width: int(0, viewport.width), height: rnd() < 0.2 ? 0 : int(100, viewport.height) };
    const top = int(0, viewport.height - 24);
    const anchor = { top, bottom: top + 24, right: int(24, viewport.width) };
    const content = { width: int(0, 500), height: int(40, 2000) };
    const g = panelGeometry({ anchor, column, viewport, content, prefer: rnd() < 0.5 ? 'above' : 'below' });
    const why = `seed ${SEED} #${i} ${JSON.stringify({ viewport, column, anchor, content, g })}`;
    expect(g.left >= 8 || g.width + 16 > viewport.width, why).toBe(true);
    expect(g.left + g.width <= viewport.width - 8 || g.width + 16 > viewport.width, why).toBe(true);
    expect(g.top, why).toBeGreaterThanOrEqual(Math.min(8, viewport.height - g.maxHeight - 8));
    expect(g.maxHeight, why).toBeGreaterThanOrEqual(80);
    if (column.height > 0) expect(g.maxHeight, why).toBeLessThanOrEqual(Math.max(80, column.height * PANEL_COLUMN_SHARE));
    expect(colsFor(g.width), why).toBeGreaterThanOrEqual(1);

    const rect = { left: int(-100, viewport.width), top: int(0, viewport.height), width: int(100, Math.max(100, viewport.width - 8)) };
    const p = computePanelGeom(rect, { innerWidth: viewport.width, innerHeight: viewport.height, keyboardInset: rnd() < 0.1 ? int(0, 200) : 0 }, rnd() < 0.3 ? int(0, rect.top) : undefined);
    expect(p.left >= 4 && (p.left + p.width <= viewport.width - 4 || p.left === 4), `${why} ${JSON.stringify({ rect, p })}`).toBe(true);
    expect(p.bottom, why).toBeGreaterThanOrEqual(4);
  }
});

it(`arrows on a grid never leave it, and reach every tile (${N})`, () => {
  for (let i = 0; i < N; i++) {
    const cells = Array.from({ length: int(1, 50) }, () => (rnd() < 0.08 ? 'break' : rnd() < 0.08 ? 'full' : 'tile') as 'tile' | 'full' | 'break');
    const cols = int(1, 3);
    const lines = gridLines(cells, cols);
    const total = cells.filter((c) => c !== 'break').length;
    const why = `seed ${SEED} #${i} ${cols} ${cells.join()}`;
    expect(lines.flat(), why).toEqual([...Array(total).keys()]);
    expect(lines.every((l) => l.length >= 1 && l.length <= cols), why).toBe(true);
    if (!total) continue;
    let at = int(0, total - 1);
    let col = 0;
    for (let k = 0; k < 8; k++) {
      const r = gridMove(lines, at, pick(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'] as const), col);
      at = r.to;
      col = r.col;
      expect(at >= 0 && at < total, why).toBe(true);
    }
  }
});

it(`interface language from random browser lists (${N})`, () => {
  const tags = [...UI_LOCALES, 'zh-Hant-HK', 'zh-CN', 'nb', 'nn', 'fil', 'iw', 'pt-BR', 'xx', '', 'EN-us', 'constructor', '__proto__', 'toString', 'hasOwnProperty-x'];
  for (let i = 0; i < N; i++) {
    const list = Array.from({ length: int(0, 4) }, () => (rnd() < 0.3 ? text(3) : pick(tags)));
    const supported = (v: string) => (UI_LOCALES as readonly string[]).includes(v);
    const hit = matchUiLocale(list, supported);
    const why = `seed ${SEED} #${i} ${JSON.stringify(list)}`;
    expect(hit === undefined || supported(hit), why).toBe(true);
    expect(UI_LOCALES as readonly string[], why).toContain(resolveUiLocale(rnd() < 0.5 ? pick(tags) : text(3)));
  }
});

it(`hostile translations are shown as text, once (${N})`, () => {
  const row = document.createElement('div');
  document.body.appendChild(row);
  for (let i = 0; i < N; i++) {
    const translated = text(25);
    const style = pick(['below', 'inline', 'replace', 'hover'] as const);
    const settings = { ...defaultSettings(), displayStyle: style, showSourceBadge: rnd() < 0.5, showProviderBadge: rnd() < 0.5 };
    const result = { messageId: '1', translatedText: translated, detectedLang: pick(['es', 'auto', 'zz', '<b>', 'ar']), provider: 'google' as const, cached: false };
    row.textContent = 'original';
    inject(row, result, settings, () => {}, 'original');
    inject(row, result, settings, () => {}, 'original');
    const why = `seed ${SEED} #${i} ${style} ${JSON.stringify(translated)}`;
    const added = row.querySelectorAll('.kt-translation, .kt-translation-inline, .kt-translation-replace');
    expect(added.length, why).toBe(1);
    expect(added[0]!.querySelectorAll('img, script, a, iframe').length, why).toBe(0);
    expect(added[0]!.textContent, why).toContain(translated);
    removeAllArtifacts(row);
    expect(row.textContent, why).toBe('original');
  }
});
