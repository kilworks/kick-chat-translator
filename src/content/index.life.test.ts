import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { pickInjectionTarget } from './selectors';

/**
 * What the content script does with a tab nobody is looking at, a copy that was
 * replaced, and a page with no chat on it. Same harness as index.relais.test.ts.
 */

const recues: string[] = [];
let nom = '';
let enPause: string[] = [];
/** The pipeline asks for a line read again unchanged: the emote it was hidden for is gone. */
let aRelire = false;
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
    setChannelGame(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): boolean {
      return aRelire;
    }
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
  aRelire = false;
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
    expect(recues.filter((r) => r.includes('une ligne pendant que l onglet dort')), 'read once, not by the reset then by the retry').toHaveLength(1);
    expect(recues.filter((r) => r.includes('hola amigo que tal')), 'a line left untranslated is read again, once').toHaveLength(1);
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

const aller = (chemin: string): void => {
  history.replaceState(null, '', chemin);
  dispatchEvent(new PopStateEvent('popstate'));
};

describe('going from a translated channel to a paused one that reuses the lines', () => {
  const traduire = (row: Element): void => {
    const t = document.createElement('div');
    t.className = 'kt-translation';
    t.textContent = 'hello friend how are you';
    pickInjectionTarget(row).append(t);
  };

  it('takes our translation and our mark off the lines on screen', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('u');
    const row = liste().firstElementChild!;
    traduire(row);
    aller('/kt-pause');
    // The site writes the paused channel's message into the same row.
    row.querySelector('span.font-normal')!.textContent = 'que buena partida';
    await attendre(60);
    expect(row.querySelector('.kt-translation')).toBeNull();
    expect(row.hasAttribute('data-kt-id')).toBe(false);
  });

  it('takes off an answer that lands after the change', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('v');
    aller('/kt-pause');
    const row = liste().firstElementChild!;
    traduire(row);
    await attendre(60);
    expect(row.querySelector('.kt-translation')).toBeNull();
  });

  it('gives those lines again when the reader goes back before the site changed them', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('w');
    aller('/kt-pause');
    await attendre(600);
    recues.length = 0;
    aller('/kt-actif');
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('w:'))).toEqual(['w:hola amigo que tal']);
  });

  it('gives them again too when a late line of the old channel was the first sign of the change', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('aa');
    history.replaceState(null, '', '/kt-pause');
    liste().insertAdjacentHTML('beforeend', rangee('que buena partida', 8));
    await attendre(60);
    recues.length = 0;
    aller('/kt-actif');
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('aa:'))).toEqual(['aa:hola amigo que tal', 'aa:que buena partida']);
  });

  it('gives the paused channel, once resumed, what it wrote into those lines in a hidden tab', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('bb');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    history.replaceState(null, '', '/kt-pause');
    liste().querySelector('span.font-normal')!.textContent = 'que buena partida';
    await attendre(600);
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('bb:'))).toEqual(['bb:que buena partida']);
  });
});

describe('a channel paused while the page is already on the next one', () => {
  it('does not hold the lines of the next one back', async () => {
    page('/kt-pause');
    await injecter('cc');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    history.replaceState(null, '', '/kt-actif');
    liste().innerHTML = rangee('bonsoir tout le monde', 9);
    enPause = ['kt-pause'];
    annoncer(reglages());
    cache.mockReturnValue(false);
    await attendre(600);
    expect(recues.filter((x) => x.startsWith('cc:'))).toContain('cc:bonsoir tout le monde');
  });
});

describe('a channel paused with its translations on screen', () => {
  it('is still known as itself under the next one when a setting draws the lines again', async () => {
    page('/kt-pause');
    await injecter('dd');
    const t = document.createElement('div');
    t.className = 'kt-translation';
    t.textContent = 'hello friend how are you';
    pickInjectionTarget(liste().firstElementChild!).append(t);
    enPause = ['kt-pause'];
    annoncer(reglages());
    await attendre(20);
    aller('/kt-actif');
    recues.length = 0;
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('dd:'))).toEqual([]);
  });
});

describe('a line that reached a paused channel just before it was left', () => {
  const quitter = async (copie: string): Promise<string[]> => {
    liste().insertAdjacentHTML('beforeend', rangee('que buena partida', 8));
    await attendre(5);
    aller('/kt-actif');
    // The new channel's own line, drawn once the address has changed.
    liste().insertAdjacentHTML('beforeend', rangee('bonsoir tout le monde', 9));
    await attendre(60);
    return recues.filter((x) => x.startsWith(`${copie}:`));
  };

  it('is not taken for the new one, however late it came', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('x');
    await attendre(600);
    expect(await quitter('x')).toEqual(['x:bonsoir tout le monde']);
  });

  it('is not taken for the new one either when it came in a hidden tab', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('y');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    liste().insertAdjacentHTML('beforeend', rangee('buenas noches a todos', 7));
    await attendre(600);
    cache.mockReturnValue(false);
    expect(await quitter('y')).toEqual(['y:bonsoir tout le monde']);
  });

  it('does not hold back a line the new channel drew before the address poll saw the change', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('z');
    history.replaceState(null, '', '/kt-actif');
    liste().innerHTML = rangee('bonsoir tout le monde', 9);
    await attendre(600);
    expect(recues.filter((x) => x.startsWith('z:'))).toEqual(['z:bonsoir tout le monde']);
  });
});

describe('a channel whose tab was hidden when its last lines came', () => {
  it('does not give them to the paused one opened next', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('ee');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    // Every line the channel had marked is gone: only the ones nobody read are left.
    liste().innerHTML = rangee('buenas noches a todos', 7);
    await attendre(20);
    aller('/kt-pause');
    await attendre(20);
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ee:'))).toEqual([]);
  });

  it('reads them once the tab is shown again on the same channel', async () => {
    page('/kt-actif');
    await injecter('ff');
    recues.length = 0;
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    liste().insertAdjacentHTML('beforeend', rangee('buenas noches a todos', 7));
    await attendre(20);
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ff:'))).toContain('ff:buenas noches a todos');
  });
});

describe('a row that held a line of a paused channel', () => {
  it('is read when the new channel writes the same words in it later', async () => {
    enPause = ['kt-pause'];
    page('/kt-pause');
    await injecter('gg');
    aller('/kt-actif');
    await attendre(60);
    const mots = liste().querySelector('span.font-normal')!;
    for (const texte of ['que buena partida', 'hola amigo que tal']) {
      mots.textContent = texte;
      await attendre(20);
    }
    expect(recues.filter((x) => x.startsWith('gg:'))).toEqual(['gg:que buena partida', 'gg:hola amigo que tal']);
  });
});

describe('a paused channel drawn into the rows one at a time', () => {
  it('gives its first line once resumed, though the old chat was still around it', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    liste().insertAdjacentHTML('beforeend', rangee('buenas noches a todos', 7));
    await injecter('ll');
    history.replaceState(null, '', '/kt-pause');
    liste().querySelector('span.font-normal')!.textContent = 'que buena partida';
    await attendre(20);
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ll:'))).toEqual(['ll:que buena partida']);
  });

  it('gives it too when the row that takes it held only an emote', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    liste().insertAdjacentHTML('afterbegin', rangee('<img alt="KEKW">', 7));
    await injecter('lm');
    history.replaceState(null, '', '/kt-pause');
    liste().querySelector('span.font-normal')!.textContent = 'que buena partida';
    await attendre(20);
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('lm:'))).toContain('lm:que buena partida');
  });

  it('gives all of them when the old chat stays in the page as a hidden copy', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('ln');
    await attendre(600); // the list on screen is checked twice a second at most
    (Element.prototype as { checkVisibility?: () => boolean }).checkVisibility = function (this: Element) {
      return !this.closest('[hidden]');
    };
    try {
      const vieille = liste();
      const neuve = vieille.cloneNode() as Element;
      vieille.setAttribute('hidden', '');
      vieille.after(neuve);
      history.replaceState(null, '', '/kt-pause');
      neuve.innerHTML = rangee('buenas noches a todos', 5) + rangee('que buena partida', 6);
      await attendre(700);
      recues.length = 0;
      enPause = [];
      annoncer(reglages());
      await attendre(60);
      expect(recues.filter((x) => x.startsWith('ln:'))).toEqual(['ln:buenas noches a todos', 'ln:que buena partida']);
    } finally {
      delete (Element.prototype as { checkVisibility?: () => boolean }).checkVisibility;
    }
  });
});

describe('a tab hidden between the change of address and the poll', () => {
  it('still knows the lines of the channel before as its own', async () => {
    page('/kt-actif');
    await injecter('mm');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    history.replaceState(null, '', '/kt-actif-2');
    document.dispatchEvent(new Event('visibilitychange'));
    await attendre(600);
    aller('/kt-actif');
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    recues.length = 0;
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('mm:'))).toContain('mm:hola amigo que tal');
  });
});

describe('a setting changed when the page is already on a paused channel', () => {
  it('leaves the paused chat unread, and gives its lines once resumed', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('oo');
    history.replaceState(null, '', '/kt-pause');
    liste().innerHTML = rangee('buenas noches a todos', 5);
    // Before the observer and the address poll: the redraw is the first to meet the new line.
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    recues.length = 0;
    enPause = [];
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('oo:'))).toEqual(['oo:buenas noches a todos']);
  });
});

describe('a line of the channel before, on screen when the page is already on a paused one', () => {
  /** What the paused channel gives once resumed. */
  const reprendre = async (copie: string, over: Partial<Settings> = {}): Promise<string[]> => {
    recues.length = 0;
    enPause = [];
    annoncer({ ...reglages(), ...over });
    await attendre(60);
    return recues.filter((x) => x.startsWith(`${copie}:`));
  };

  it.each<[string, string, Partial<Settings>]>([
    ['oq', 'a display setting', { displayStyle: 'inline' }],
    ['or', 'a blocked word', { blockedKeywords: ['zzz'] }],
  ])('stays its own (%s, %s changed before the address poll)', async (copie, _quoi, over) => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter(copie);
    history.replaceState(null, '', '/kt-pause');
    annoncer({ ...reglages(), ...over });
    await attendre(60);
    expect(await reprendre(copie, over)).toEqual([]);
  });

  it('stays its own when a scroll stops before the address poll', async () => {
    // The poll is held back: the scroll is the first to meet the change.
    const intervalle = globalThis.setInterval;
    vi.spyOn(globalThis, 'setInterval').mockImplementation(((fn: () => void, ms?: number) =>
      ms === 500 ? 0 : intervalle(fn, ms)) as unknown as typeof setInterval);
    enPause = ['kt-pause'];
    page('/kt-actif');
    await injecter('os');
    // On the same channel the scroll reads again what has no translation.
    recues.length = 0;
    liste().dispatchEvent(new Event('scroll'));
    await attendre(900);
    expect(recues.filter((x) => x.startsWith('os:'))).toEqual(['os:hola amigo que tal']);

    liste().dispatchEvent(new Event('scroll'));
    history.replaceState(null, '', '/kt-pause');
    await attendre(900);
    expect(await reprendre('os')).toEqual([]);
  });

  it('stays its own when it is read again unchanged', async () => {
    enPause = ['kt-pause'];
    page('/kt-actif');
    liste().insertAdjacentHTML('beforeend', rangee('buenas noches a todos', 7));
    await injecter('ot');
    history.replaceState(null, '', '/kt-pause');
    aRelire = true;
    // The site draws something in the row, the words stay.
    pickInjectionTarget(liste().querySelector('[data-kt-id]')!).append(document.createElement('i'));
    await attendre(60);
    aRelire = false;
    expect(await reprendre('ot')).toEqual([]);
  });
});

describe('a setting changed before the address poll', () => {
  it.each<[string, string, Partial<Settings>]>([
    ['ou', 'a display setting', { displayStyle: 'inline' }],
    ['ov', 'a blocked word', { blockedKeywords: ['zzz'] }],
  ])('reads each line of the channel just opened once (%s, %s)', async (copie, _quoi, over) => {
    page('/kt-actif');
    await injecter(copie);
    recues.length = 0;
    history.replaceState(null, '', '/kt-suite');
    liste().innerHTML = rangee('buenas noches a todos', 5) + rangee('que buena partida', 6);
    annoncer({ ...reglages(), ...over });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith(`${copie}:`))).toEqual([`${copie}:buenas noches a todos`, `${copie}:que buena partida`]);
  });

  it('leaves nothing reading a page that has no channel', async () => {
    page('/kt-actif');
    await injecter('ow');
    recues.length = 0;
    history.replaceState(null, '', '/');
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(700);
    liste().insertAdjacentHTML('beforeend', rangee('que buena partida', 6));
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ow:'))).toEqual([]);
  });
});

describe('a channel paused by the same change that keeps deleted lines', () => {
  it('leaves the next one read when the page is already on it', async () => {
    page('/kt-actif');
    await injecter('op');
    history.replaceState(null, '', '/kt-actif-2');
    liste().innerHTML = rangee('buenas noches a todos', 5);
    enPause = ['kt-actif'];
    annoncer({ ...reglages(), keepDeleted: true });
    await attendre(700);
    liste().insertAdjacentHTML('beforeend', rangee('que buena partida', 6));
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('op:'))).toContain('op:que buena partida');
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

describe('a word taken off the blocked list', () => {
  it('gives the lines it hid to be translated, not only to be seen', async () => {
    const mots = (blockedKeywords: string[]): void => annoncer({ ...reglages(), pauseWhenHidden: false, blockedKeywords });
    page('/chaine');
    await injecter('a');
    mots(['hola']);
    await attendre(20);
    recues.length = 0;
    mots(['autre']);
    mots([]);
    await attendre(20);
    expect(recues).toEqual(['a:hola amigo que tal', 'a:hola amigo que tal']);
    // A line that has its answer is not asked again.
    recues.length = 0;
    pickInjectionTarget(document.querySelector('[data-kt-id]')!).setAttribute('title', 'why');
    mots(['autre']);
    await attendre(20);
    expect(recues).toEqual([]);
  });
});
