import { afterEach, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';

/** Translation turned off: nobody watches the rows any more, so a recycled one would show another author's deleted line. */
let apply: (next: Settings) => void = () => undefined;
const on = { ...defaultSettings(), enabled: true, keepDeleted: true };
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(on),
  patchSettings: () => Promise.resolve(on),
  watchSettings: (cb: (next: Settings) => void) => {
    apply = cb;
    return () => undefined;
  },
}));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

afterEach(() => {
  vi.unstubAllGlobals();
});

it('takes the kept lines away when translation is turned off', async () => {
  vi.stubGlobal('chrome', {
    runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p, sendMessage: () => Promise.resolve(undefined) },
  });
  history.replaceState(null, '', '/aaa');
  document.body.innerHTML = '<div id="chat"><div class="kt-kept">hola</div></div>';
  await import('./index');
  await wait(50);
  apply({ ...on, targetLang: 'de' });
  expect(document.querySelector('.kt-kept')).not.toBeNull();
  apply({ ...on, enabled: false });
  expect(document.querySelector('.kt-kept')).toBeNull();
  // Let the route poll see the copy is gone before the environment is torn down.
  vi.unstubAllGlobals();
  await wait(600);
});

it('writes the label of a kept line and the preview of a message again in the interface language just chosen', async () => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string }, reply?: (r: unknown) => void) => {
        reply?.(m.type === 'i18n.chat' ? { type: 'i18n.chat', payload: { keptDeleted: 'Supprimé' } } : undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  history.replaceState(null, '', '/aaa');
  document.body.innerHTML =
    '<div id="chat"><div class="kt-kept"><span class="kt-kept-mark">Deleted</span><span class="kt-kept-text">hola</span></div></div>';
  await import('./index');
  await wait(50);
  const { mountComposePreview } = await import('./composeUi');
  mountComposePreview(document.body.appendChild(document.createElement('textarea')), 'de', { onInsert: () => undefined });
  apply({ ...on, uiLang: 'fr' });
  await wait(20);
  expect(document.querySelector('.kt-compose')?.getAttribute('lang')).toBe('fr');
  expect(document.querySelector('.kt-kept-mark')?.textContent).toBe('Supprimé');
  expect(document.querySelector('.kt-kept-text')?.textContent).toBe('hola');
  apply({ ...on, uiLang: 'en' });
  await wait(20);
  expect(document.querySelector('.kt-kept-mark')?.textContent).toBe('Deleted');
  vi.unstubAllGlobals();
  await wait(600);
});

it('drops the words of a language left before they came', async () => {
  vi.resetModules();
  const replies = new Map<string, (words: string) => void>();
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string; locale?: string }, reply?: (r: unknown) => void) => {
        if (m.type === 'i18n.chat') replies.set(m.locale!, (keptDeleted) => reply?.({ type: 'i18n.chat', payload: { keptDeleted } }));
        else reply?.(undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  history.replaceState(null, '', '/aaa');
  document.body.innerHTML = '<div id="chat"><div class="kt-kept"><span class="kt-kept-mark">Deleted</span></div></div>';
  await import('./index');
  await wait(50);
  const mark = () => {
    const el = document.querySelector<HTMLElement>('.kt-kept-mark')!;
    return [el.lang, el.textContent];
  };
  apply({ ...on, uiLang: 'fr' });
  apply({ ...on, uiLang: 'en' });
  replies.get('fr')!('Supprimé');
  await wait(20);
  expect(mark()).toEqual(['en', 'Deleted']);
  apply({ ...on, uiLang: 'fr' });
  apply({ ...on, uiLang: 'de' });
  replies.get('de')!('Gelöscht');
  replies.get('fr')!('Supprimé');
  await wait(20);
  expect(mark()).toEqual(['de', 'Gelöscht']);
  vi.unstubAllGlobals();
  await wait(600);
});

const row = (user: string, text: string): string =>
  `<div data-index="0"><div class="w-full min-w-0 shrink-0"><button class="font-bold" style="color: rgb(1,2,3)">${user}</button>` +
  `<span class="font-normal">${text}</span></div></div>`;
const chat = (...rows: string[]): string => `<div id="channel-chatroom"><div class="no-scrollbar">${rows.join('')}</div></div>`;
const rowsOf = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('div[data-index]')];
const markDeleted = (el: Element): void => {
  const text = el.querySelector('span.font-normal')!;
  text.className = 'text-neutral';
  text.innerHTML = '<span class="font-semibold">Deleted by a moderator</span>';
};
const open = async (html: string): Promise<void> => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p, sendMessage: () => Promise.resolve(undefined) },
  });
  history.replaceState(null, '', '/aaa');
  document.body.innerHTML = html;
  await import('./index');
  await wait(50);
};
const words = (): (string | null)[] =>
  [...document.querySelectorAll<HTMLElement>('.kt-kept')].filter((b) => !b.closest('[style*="none"]')).map((b) => b.querySelector('.kt-kept-text')!.textContent);

it('hides a line deleted in a hidden tab for a word blocked meanwhile', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'hola amigos'), row('eve', 'tres')));
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  document.dispatchEvent(new Event('visibilitychange'));
  for (const el of rowsOf()) markDeleted(el);
  apply({ ...on, blockedKeywords: ['amigos'] });
  hidden.mockReturnValue(false);
  document.dispatchEvent(new Event('visibilitychange'));
  await wait(20);
  expect(words()).toEqual(['uno', 'tres']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps a line under one that was on screen before the option was turned on, through a change of style', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'hola amigos'), row('eve', 'tres')));
  apply({ ...on, keepDeleted: false });
  apply(on);
  await wait(20);
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['hola amigos']);
  apply({ ...on, displayStyle: 'inline' });
  await wait(20);
  expect(words()).toEqual(['hola amigos']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('still shows a line kept under one that a blocked word hides afterwards', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  rowsOf()[2]!.remove();
  await wait(20);
  expect(words()).toEqual(['tres']);
  apply({ ...on, blockedKeywords: ['dos'] });
  expect(rowsOf()[1]!.style.display).toBe('none');
  expect(words()).toEqual(['tres']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps nothing for a line the site draws again right after the old one', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  const old = rowsOf()[1]!;
  old.insertAdjacentHTML('afterend', row('bob', 'dos'));
  old.remove();
  await wait(20);
  expect(words()).toEqual([]);
  vi.unstubAllGlobals();
  await wait(600);
});
