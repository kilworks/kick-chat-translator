import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';

/**
 * What the content script does with a tab nobody is looking at, a copy that was
 * replaced, and a page with no chat on it. Same harness as index.relais.test.ts.
 */

const recues: string[] = [];
let nom = '';
let enPause: string[] = [];
let annoncer: (s: Settings) => void = () => undefined;
const reglages = (): Settings => ({ ...defaultSettings(), enabled: true, pausedChannels: enPause });

vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(reglages()),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: (cb: (s: Settings) => void) => {
    annoncer = cb;
    return () => undefined;
  },
}));
vi.mock('./kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: () => Promise.resolve(undefined),
}));
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    private readonly copie = nom;
    setChannelLang(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    dispose(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    onDomMessage(m: { text: string }): Promise<void> {
      recues.push(`${this.copie}:${m.text}`);
      return Promise.resolve();
    }
  },
}));

const rangee = (texte: string, i: number): string =>
  `<div data-index="${i}"><div class="w-full min-w-0 shrink-0">` +
  `<button class="font-bold" style="color: rgb(1,2,3)">pseudo${i}</button>` +
  `<span class="font-normal">${texte}</span></div></div>`;
const liste = (): Element => document.querySelector('#channel-chatroom .no-scrollbar')!;
const attendre = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function injecter(copie: string): Promise<void> {
  nom = copie;
  vi.resetModules();
  await import('./index');
  await attendre(50);
}

function page(chemin: string): void {
  vi.stubGlobal('chrome', { runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p } });
  history.replaceState(null, '', chemin);
  document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar">' + rangee('hola amigo que tal', 0) + '</div></div>';
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  recues.length = 0;
  enPause = [];
  history.replaceState(null, '', '/');
});

describe('a tab that is hidden and paused', () => {
  it('stops reading the chat, and takes in what came meanwhile when it is shown again', async () => {
    page('/kt-cache');
    await injecter('a');
    recues.length = 0;
    const masque = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    liste().insertAdjacentHTML('beforeend', rangee('une ligne pendant que l onglet dort', 1));
    await attendre(60);
    expect(recues, 'the observer is disconnected while hidden').toEqual([]);

    masque.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await attendre(60);
    expect(recues.some((r) => r.includes('une ligne pendant que l onglet dort'))).toBe(true);
  });
});

describe('a channel opened while it is paused', () => {
  it('is not read, and gives the lines on screen when it is resumed', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('p');
    // The copies of the tests above are still around: only this one is asked about.
    const lues = (): string[] => recues.filter((r) => r.startsWith('p:'));
    expect(lues(), 'nothing reads a paused chat').toEqual([]);

    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(lues()).toEqual(['p:hola amigo que tal']);
  });
});

describe('going from a channel that is on to a paused one', () => {
  // The page's own address poll, or the new chat's first line, whichever comes first.
  it.each(['address', 'line'])('leaves the paused chat unread until it is resumed (%s first)', async (premier) => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('q');
    history.replaceState(null, '', '/kt-pause');
    const lignes = (): void => {
      liste().innerHTML = rangee('buenas noches a todos', 5) + rangee('que buena partida', 6);
    };
    recues.length = 0;
    if (premier === 'address') {
      liste().innerHTML = '';
      await attendre(20);
      const parent = liste().parentElement!;
      const neuve = liste().cloneNode() as Element;
      neuve.innerHTML = rangee('buenas noches a todos', 5) + rangee('que buena partida', 6);
      liste().remove();
      parent.prepend(neuve);
      dispatchEvent(new PopStateEvent('popstate'));
    } else lignes();
    await attendre(60);
    const lues = (): string[] => recues.filter((x) => x.startsWith('q:'));
    expect(lues()).toEqual([]);

    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(lues()).toEqual(['q:buenas noches a todos', 'q:que buena partida']);
  });
});

describe('leaving a paused channel for one that is on', () => {
  it('does not take the paused chat, still on screen, for the new one', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('r');
    await attendre(600); // one turn of the address poll
    history.replaceState(null, '', '/kt-actif');
    dispatchEvent(new PopStateEvent('popstate'));
    await attendre(60);
    const lues = (): string[] => recues.filter((x) => x.startsWith('r:'));
    expect(lues()).toEqual([]);
    // Nor when the tab is hidden and shown again.
    const masque = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    masque.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await attendre(60);
    expect(lues()).toEqual([]);
    liste().innerHTML = rangee('bonsoir tout le monde', 7);
    await attendre(60);
    expect(lues()).toEqual(['r:bonsoir tout le monde']);
  });

  it('reads the new chat when the site reuses the same rows for it', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('s');
    await attendre(600);
    const neuves = document.createElement('div');
    neuves.innerHTML = rangee('bonsoir tout le monde', 0);
    liste().firstElementChild!.innerHTML = neuves.firstElementChild!.innerHTML;
    history.replaceState(null, '', '/kt-actif');
    dispatchEvent(new PopStateEvent('popstate'));
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('s:'))).toEqual(['s:bonsoir tout le monde']);
  });

  it('keeps the lines of a paused channel out of the next one, also paused, when that one resumes', async () => {
    enPause = ['kt-pause', 'kt-pause-2'];
    page('/kt-pause');
    await injecter('u');
    await attendre(600);
    history.replaceState(null, '', '/kt-pause-2');
    dispatchEvent(new PopStateEvent('popstate'));
    await attendre(600);
    enPause = ['kt-pause'];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('u:'))).toEqual([]);
  });

  it('gives the paused chat when the reader comes back and resumes it', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('t');
    await attendre(600);
    for (const chemin of ['/kt-actif', '/kt-pause']) {
      history.replaceState(null, '', chemin);
      dispatchEvent(new PopStateEvent('popstate'));
      await attendre(60);
    }
    const lues = (): string[] => recues.filter((x) => x.startsWith('t:'));
    expect(lues()).toEqual([]);
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(lues()).toEqual(['t:hola amigo que tal']);
  });
});

describe('a copy that was replaced', () => {
  it('takes its document listeners with it', async () => {
    page('/kt-vie');
    const signaux: AbortSignal[] = [];
    const add = document.addEventListener.bind(document);
    vi.spyOn(document, 'addEventListener').mockImplementation(((type: string, fn: EventListener, opt?: AddEventListenerOptions) => {
      if (type === 'visibilitychange' && opt?.signal) signaux.push(opt.signal);
      return add(type, fn, opt);
    }) as typeof document.addEventListener);
    await injecter('premiere');
    await injecter('seconde');
    // The first copy notices it was replaced on its next mutation.
    liste().insertAdjacentHTML('beforeend', rangee('encore une ligne', 2));
    await attendre(80);
    expect(signaux).toHaveLength(2);
    expect(signaux[0]!.aborted).toBe(true);
    expect(signaux[1]!.aborted).toBe(false);
  });
});

describe('a page with no chat', () => {
  it('does not start the bar search loop on the home page', async () => {
    page('/');
    document.body.innerHTML = '<main>home</main>';
    const attentes = vi.spyOn(globalThis, 'setTimeout');
    await injecter('accueil');
    expect(attentes.mock.calls.filter((c) => c[1] === 400)).toEqual([]);
  });

  it('does not put the 58 KB stylesheet in a page with no chat, and does on a channel', async () => {
    document.getElementById('kt-inject-style')?.remove();
    page('/');
    document.body.innerHTML = '<main>home</main>';
    await injecter('accueil');
    expect(document.querySelector('style#kt-inject-style')).toBeNull();
    page('/kt-style');
    await injecter('chaine');
    expect(document.querySelector('style#kt-inject-style')).not.toBeNull();
  });
});
