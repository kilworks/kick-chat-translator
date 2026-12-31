import { render } from 'preact';
import { act } from 'preact/test-utils';
import { describe, expect, it, vi } from 'vitest';
import * as i18n from './i18n';
import { useLoadedLocale } from './i18nContext';

describe('a catalogue that does not load', () => {
  it('leaves the page in the language it had', async () => {
    vi.spyOn(i18n, 'loadUiMessages').mockImplementation((locale) => (locale === 'de' ? Promise.reject(new Error('gone')) : Promise.resolve()));
    const page = document.createElement('div');
    const Page = ({ wanted }: { wanted: i18n.UiLocale }) => <p>{useLoadedLocale(wanted)}</p>;
    await act(async () => render(<Page wanted="fr" />, page));
    await act(async () => render(<Page wanted="de" />, page));
    await act(() => new Promise<void>((r) => setTimeout(r, 0)));
    expect(page.textContent).toBe('fr');
  });
});
