// @vitest-environment happy-dom
import * as messages from '~/shared/messages';
import { expect, it, vi } from 'vitest';
import { fillLangMenu, makeLangMenu } from '~/content/langMenu';
import { mountLangChip, unmountLangChip } from '~/content/langChip';
import { confidentLanguage, detectLanguage, detectLanguageWithBrowser, ensureLid, setSyncLidPredictor } from '~/content/langDetect';
it('shows a favourite language while filtering', () => {
  const menu = makeLangMenu('m');
  document.body.appendChild(menu);
  fillLangMenu(menu, { code: 'en', favorites: ['fr'] }, { onPick: vi.fn(), onAuto: vi.fn() }, vi.fn());
  menu.hidden = false;
  const input = menu.querySelector<HTMLInputElement>('.kt-lang-input')!;
  input.value = 'fr';
  input.dispatchEvent(new Event('input'));
  const shown = [...menu.querySelectorAll<HTMLElement>('[role="option"]')].filter(
    (el) => !el.hidden && !el.closest('[hidden]'),
  );
  expect(shown.some((el) => el.dataset.code === 'fr')).toBe(true);
  menu.remove();
});

it('leaves the arrows to the search box of the chip menu', () => {
  const composer = document.createElement('div');
  document.body.appendChild(composer);
  mountLangChip(composer, { mode: 'pinned', code: 'fr', favorites: [] }, { onPick: vi.fn(), onAuto: vi.fn() });
  document.getElementById('kt-lang-chip')!.click();
  const search = document.querySelector<HTMLInputElement>('.kt-chip-search')!;

  search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
  expect(document.activeElement).toBe(search);

  search.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
  expect((document.activeElement as HTMLElement)?.dataset.code).toBe('auto');
  unmountLangChip();
  composer.remove();
});

it('does not remember a worker that did not answer', async () => {
  setSyncLidPredictor(undefined);
  vi.stubGlobal('chrome', { runtime: { sendMessage: vi.fn() } });
  const sendSpy = vi.spyOn(messages, 'send')
    .mockRejectedValueOnce(new Error('Could not establish connection'))
    .mockResolvedValueOnce({ type: 'lid.result', payload: { lang: 'es', p: 0.98 } });

  expect(await ensureLid('la casa blanca de la colina')).toBeUndefined();
  expect(await ensureLid('la casa blanca de la colina')).toEqual({ lang: 'es', p: 0.98 });
  expect(sendSpy).toHaveBeenCalledTimes(2);
});

it('shares a language verdict between casings of a line', async () => {
  setSyncLidPredictor(undefined);
  vi.stubGlobal('chrome', { runtime: { sendMessage: vi.fn() } });
  vi.spyOn(messages, 'send').mockResolvedValueOnce({
    type: 'lid.result',
    payload: { lang: 'es', p: 0.98 },
  });

  expect(detectLanguage('LA CASA BLANCA DE LA COLINA')).toBeUndefined();
  await ensureLid('la casa blanca de la colina');
  await ensureLid('LA CASA BLANCA DE LA COLINA');
  expect(detectLanguage('LA CASA BLANCA DE LA COLINA')).toBe('es');
});

it('keeps our rules over the browser guess', async () => {
  setSyncLidPredictor(undefined);
  vi.stubGlobal('chrome', {
    i18n: {
      detectLanguage: vi.fn(async (t: string) =>
        t.includes('مرحبا')
          ? { isReliable: true, languages: [{ language: 'fa', percentage: 100 }] }
          : { isReliable: true, languages: [{ language: 'ru', percentage: 100 }] },
      ),
    },
  });

  expect(await detectLanguageWithBrowser('مرحبا')).toBe('ar');
  expect(await detectLanguageWithBrowser('Сайн байна уу')).toBeUndefined();
});

it('reads decomposed accents', () => {
  setSyncLidPredictor(undefined);
  expect(confidentLanguage('không'.normalize('NFD'))).toBe('vi');
  expect(detectLanguage('chévere'.normalize('NFD'))).not.toBe('it');
});

it('ignores the selector of an emoji beside a quoted word', () => {
  setSyncLidPredictor(undefined);
  expect(confidentLanguage('how do you say 사랑해 in korean')).toBeUndefined();
  expect(confidentLanguage('how do you say 사랑해 in korean ❤️')).toBeUndefined();
});

it('does not take stretched English for Finnish', () => {
  setSyncLidPredictor(undefined);
  expect(confidentLanguage('yayy we won')).toBeUndefined();
  expect(confidentLanguage('heYyy')).toBeUndefined();
});

it('does not take one kana for Japanese', () => {
  setSyncLidPredictor(undefined);
  expect(confidentLanguage('오늘 방송 진짜 재밌어요 の')).toBe('ko');
  expect(confidentLanguage('Привет всем отличный стрим ツ')).toBe('ru');
});

it('reads Han outside the first plane', () => {
  setSyncLidPredictor(undefined);
  expect(confidentLanguage('搭𨋢')).toBe('yue');
  expect(detectLanguage('搭𨋢')).toBe('yue');
});
