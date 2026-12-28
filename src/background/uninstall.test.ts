import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EXT_NAME } from '~/shared/constants';
import { UI_LOCALES } from '~/shared/i18n';
import { setUninstallPage, uninstallUrl } from './uninstall';

const html = readFileSync('site/uninstall/index.html', 'utf8');
const json = /<script type="application\/json" id="texts">([\s\S]*?)<\/script>/.exec(html)![1]!;
const texts = JSON.parse(json) as Record<string, string[]>;

afterEach(() => vi.unstubAllGlobals());

describe('the page opened once the extension is removed', () => {
  it('tells the server nothing by being opened: all it knows sits after "#"', () => {
    const url = new URL(uninstallUrl('fr', '3.12.0'));
    expect(url.search).toBe('');
    expect(url.pathname).toBe('/');
    const e = EXT_NAME.startsWith('Kick') ? 'kick' : 'twitch';
    expect(url.hash).toBe(`#e=${e}&v=3.12.0&l=fr`);
    expect(new URL(uninstallUrl('auto', '3.12.0')).hash).toBe(`#e=${e}&v=3.12.0`);
  });

  it('follows the interface language, and is set again only when it changes', () => {
    const set = vi.fn(() => Promise.resolve());
    vi.stubGlobal('chrome', { runtime: { getManifest: () => ({ version: '3.12.0' }), setUninstallURL: set } });
    for (const lang of ['auto', 'auto', 'ja']) setUninstallPage(lang);
    expect(set.mock.calls).toEqual([[uninstallUrl('auto', '3.12.0')], [uninstallUrl('ja', '3.12.0')]]);
  });

  it('is written in every interface language, whole', () => {
    expect(Object.keys(texts).sort()).toEqual([...UI_LOCALES].sort());
    for (const [lang, t] of Object.entries(texts)) {
      expect(t, lang).toHaveLength(texts.en!.length);
      expect(t.every((s) => s.trim() !== ''), lang).toBe(true);
      expect(t[0], lang).toContain('{x}');
      expect(t.join(' '), lang).not.toMatch(/[\u2013\u2014]/);
    }
  });

  it('offers the reasons the server keeps', () => {
    const list = /const REASONS = \[(.*?)\]/.exec(html)![1]!.replace(/[' ]/g, '').split(',');
    const kept = /"~\^\((broken[^)]*)\)\$"/.exec(readFileSync('site/uninstall/nginx.conf', 'utf8'))![1]!.split('|');
    expect(kept).toEqual(list);
  });
});
