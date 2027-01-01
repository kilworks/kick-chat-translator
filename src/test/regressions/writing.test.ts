// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { localEngine } from '~/content/localEngine';
import { isLinkOrMentionOnly } from '~/content/composeLogic';
import { abandonWrite, insertIntoComposer, readComposerText } from '~/content/composeUi';
const done = { translate: vi.fn(), destroy: vi.fn() };
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); document.body.innerHTML = ''; });
describe('writing', () => {
  it('starts every pair within the gesture, and each once', () => {
    const created: string[] = [];
    vi.stubGlobal('Translator', { create: ({ sourceLanguage }: { sourceLanguage: string }) => { created.push(sourceLanguage); return new Promise(() => {}); }, availability: async () => 'downloadable' });
    void localEngine.download([{ src: 'es', tgt: 'en' }, { src: 'ja', tgt: 'en' }]);
    void localEngine.download([{ src: 'es', tgt: 'en' }]);
    expect(created).toEqual(['es', 'ja']);
  });
  it('probes once, and a late probe does not take "available" back', async () => {
    let answer!: (v: string) => void;
    const availability = vi.fn(() => new Promise<string>((r) => { answer = r; }));
    vi.stubGlobal('Translator', { availability, create: async () => done });
    localEngine.noteSeen('it', 'en');
    localEngine.noteSeen('it', 'en');
    expect(availability).toHaveBeenCalledTimes(1);
    await localEngine.download([{ src: 'it', tgt: 'en' }]);
    answer('downloadable');
    await new Promise((r) => setTimeout(r, 0));
    expect(localEngine.isReady('it', 'en')).toBe(true);
  });
  it('stops making a translator that cannot be made', async () => {
    const create = vi.fn(async () => { throw new Error('crash'); });
    vi.stubGlobal('Translator', { availability: async () => 'available', create });
    await localEngine.probe('nl', 'en');
    for (let i = 0; i < 5; i++) await expect(localEngine.translate('nl', 'en', 'm' + i)).rejects.toThrow();
    expect(create).toHaveBeenCalledTimes(3);
  });
  it('takes no emoji or direction mark for a word', () => {
    expect(['@alice \u2764\uFE0F', '@alice \u{1F468}\u200D\u{1F469}', '@alice \u200F'].map(isLinkOrMentionOnly)).toEqual([true, true, true]);
  });
  it('keeps the line break beside an emote', () => {
    const el = document.createElement('div');
    el.innerHTML = '<p>bonjour<br>monde <img data-emote-id="1" data-emote-name="KEKW"></p>';
    expect(readComposerText(el)).toBe('bonjour\nmonde [emote:1:KEKW]');
  });
  it('copies nothing for a box that is gone', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } });
    const el = document.body.appendChild(document.createElement('div'));
    el.textContent = 'bonjour';
    insertIntoComposer(el, 'hello', 'insert');
    el.remove();
    abandonWrite();
    await vi.advanceTimersByTimeAsync(300);
    expect(writeText).not.toHaveBeenCalled();
  });
});
