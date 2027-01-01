// @vitest-environment happy-dom
import * as messages from '~/shared/messages';
import { render } from 'preact';
import { act } from 'preact/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { EngineCard } from '~/options/sections/EngineCard';
import { FilterSection } from '~/options/sections/FilterSection';
import { ProviderSection } from '~/options/sections/ProviderSection';
import { AdvancedSection } from '~/options/sections/AdvancedSection';
import { defaultSettings, type Settings } from '~/shared/settings';
const host = () => document.body.appendChild(document.createElement('div'));
const tick = (ms = 0) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const api = (create: () => Promise<unknown> = () => new Promise(() => {})) => vi.stubGlobal('Translator', { availability: async () => 'downloadable', create });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); document.body.innerHTML = ''; });
const chips = (h: Element) => [...h.querySelectorAll<HTMLButtonElement>('button[data-state]')];
describe('options and popup', () => {
  it('on-device can be turned back on under "on-device only"', async () => {
    api();
    const h = host();
    await act(() => render(<EngineCard settings={{ ...defaultSettings(), localEnabled: false, engineMode: 'local-only' }} onPatch={() => {}} />, h));
    expect(h.querySelector<HTMLInputElement>('input[type=checkbox]')!.disabled).toBe(false);
  });
  it('offers no chip from the language read', async () => {
    api();
    const h = host();
    await act(() => render(<EngineCard settings={{ ...defaultSettings(), targetLang: 'pt-br' }} onPatch={() => {}} />, h));
    await tick(20);
    expect(chips(h).filter((c) => /portugu/i.test(c.textContent ?? ''))).toHaveLength(0);
  });
  it('a download that ends after the target changed marks nothing for the new one', async () => {
    let done!: () => void;
    api(() => new Promise((r) => { done = () => r({ translate: async () => 'ok' }); }));
    const h = host();
    const card = (targetLang: string) => <EngineCard settings={{ ...defaultSettings(), targetLang }} onPatch={() => {}} />;
    await act(() => render(card('en'), h));
    await tick(20);
    const ja = () => chips(h).find((c) => /japan/i.test(c.textContent ?? ''))!;
    await act(() => ja().click());
    await act(() => render(card('fr'), h));
    await tick(20);
    done();
    await tick(20);
    expect(ja().dataset.state).not.toBe('ready');
  });
  it('saves the address the change event carries', async () => {
    const patch = vi.fn();
    const h = host();
    await act(() => render(<ProviderSection settings={{ ...defaultSettings(), providerOrder: ['google', 'lingva'] }} providers={[]} onPatch={patch} />, h));
    const input = [...h.querySelectorAll('input')].find((i) => /lingva|https/i.test(i.placeholder + i.getAttribute('aria-label')))!;
    input.value = 'https://lingva.example.org';
    await act(() => void input.dispatchEvent(new Event('change', { bubbles: true })));
    expect(patch).toHaveBeenCalledWith({ lingvaInstance: 'https://lingva.example.org' });
  });
  it('does not reload on a refused reset', async () => {
    const reload = vi.fn();
    vi.stubGlobal('location', { ...location, reload });
    vi.spyOn(messages, 'send').mockResolvedValue({ type: 'error', payload: { message: 'no' } } as never);
    const h = host();
    await act(() => render(<AdvancedSection settings={defaultSettings()} onPatch={() => {}} />, h));
    const button = () => [...h.querySelectorAll('button')].find((b) => /Reset all|again to confirm/i.test(b.textContent ?? ''))!;
    await act(() => button().click());
    await act(() => button().click());
    await tick(20);
    expect(reload).not.toHaveBeenCalled();
  });
  it('a removal typed while the addition travels is saved', async () => {
    vi.useFakeTimers();
    const sent: string[][] = [];
    const h = host();
    const page = (list: string[]) => <FilterSection settings={{ ...defaultSettings(), whitelistChannels: list }} onPatch={(p: Partial<Settings>) => p.whitelistChannels && sent.push(p.whitelistChannels)} />;
    await act(() => render(page(['alice']), h));
    const box = [...h.querySelectorAll('textarea')].find((t) => t.value === 'alice')!;
    const type = async (v: string) => { box.value = v; await act(() => void box.dispatchEvent(new Event('input', { bubbles: true }))); };
    await act(() => void box.dispatchEvent(new FocusEvent('focus')));
    await type('alice\nbob');
    await act(() => void vi.advanceTimersByTime(600));
    await type('alice');
    await act(() => render(page(['alice', 'bob']), h));
    await act(() => void vi.advanceTimersByTime(600));
    expect(sent).toEqual([['alice', 'bob'], ['alice']]);
  });
});


describe('a download that fails after the target changed', () => {
  it('says nothing under the new one', async () => {
    let fail!: () => void;
    api(() => new Promise((_, no) => { fail = () => no(new Error('x')); }));
    const h = host();
    const card = (targetLang: string) => <EngineCard settings={{ ...defaultSettings(), targetLang }} onPatch={() => {}} />;
    await act(() => render(card('en'), h));
    await tick(20);
    await act(() => chips(h).find((c) => /japan/i.test(c.textContent ?? ''))!.click());
    await act(() => render(card('fr'), h));
    await tick(20);
    const before = h.textContent;
    fail();
    await tick(20);
    expect(h.textContent?.length).toBeLessThanOrEqual(before!.length);
  });
});
