import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';

/**
 * Deux copies vivantes du script de contenu dans la meme page.
 *
 * C'est l'etat d'un onglet Kick sur Firefox apres chaque mise a jour : Firefox
 * injecte lui-meme le nouveau script dans les onglets ouverts, ce que Chrome ne
 * fait pas, puis `onInstalled` l'injecte une seconde fois. Les deux copies ont
 * un `chrome.runtime` valide, donc le test d'orphelin ne les separait pas, et
 * chacune traduisait chaque message.
 *
 * Le test charge le module deux fois, comme deux injections, puis pose une
 * ligne et compte qui la passe au pipeline. Rouge sans la passation de
 * `data-kt-instance` : les deux copies la prennent.
 */

const recues: string[] = [];
let copie = '';
// Les reglages se font attendre tant que `retenir` est vrai, pour rejouer deux
// injections dont la seconde arrive avant que la premiere ait fini de monter.
let retenir = false;
const enAttente: (() => void)[] = [];
let uiLang: 'auto' | 'fr' = 'auto';
/** Une entree par copie qui s'est montee. */
const montees: string[] = [];

vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () =>
    new Promise((ok) => {
      const rendre = () => ok({ ...defaultSettings(), enabled: true, uiLang });
      if (retenir) enAttente.push(rendre);
      else rendre();
    }),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: () => () => undefined,
}));
vi.mock('./kickApi', async (orig) => ({
  ...(await orig<object>()),
  fetchChannelLangIso: () => Promise.resolve(undefined),
}));
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    private readonly nom = copie;
    constructor() {
      montees.push(copie);
    }
    setChannelLang(): void {}
    setChannelGame(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    dispose(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    onDomMessage(): Promise<void> {
      recues.push(this.nom);
      return Promise.resolve();
    }
  },
}));

const rangee = (texte: string, i: number): string =>
  `<div data-index="${i}"><div class="w-full min-w-0 shrink-0">` +
  `<button class="font-bold" style="color: rgb(1,2,3)">pseudo${i}</button>` +
  `<span class="font-normal">${texte}</span></div></div>`;

const attendre = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function injecter(nom: string): Promise<void> {
  copie = nom;
  vi.resetModules();
  await import('./index');
  await attendre(50);
}

describe('deux copies vivantes du script dans un onglet', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    recues.length = 0;
  });

  it('ne laisse que la plus recente prendre les messages', async () => {
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/kt-un');
    document.body.innerHTML =
      '<div id="channel-chatroom"><div class="no-scrollbar">' + rangee('hola amigo que tal', 0) + '</div></div>';

    await injecter('auto');
    await injecter('onInstalled');
    recues.length = 0;

    document
      .querySelector('#channel-chatroom .no-scrollbar')!
      .insertAdjacentHTML('beforeend', rangee('seguimos aqui despues de actualizar', 1));
    await attendre(100);

    expect(recues).toEqual(['onInstalled']);
  });

  // Sur Firefox les deux injections tombent a quelques millisecondes : la
  // premiere copie attend encore ses reglages quand la seconde se nomme.
  it('tient quand la seconde copie arrive pendant le montage de la premiere', async () => {
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    const erreurs = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    history.replaceState(null, '', '/kt-un');
    document.body.innerHTML =
      '<div id="channel-chatroom"><div class="no-scrollbar">' + rangee('hola amigo que tal', 0) + '</div></div>';

    retenir = true;
    await injecter('auto');
    await injecter('onInstalled');
    retenir = false;
    for (const rendre of enAttente.splice(0)) rendre();
    await attendre(50);
    recues.length = 0;

    document
      .querySelector('#channel-chatroom .no-scrollbar')!
      .insertAdjacentHTML('beforeend', rangee('seguimos aqui despues de actualizar', 1));
    await attendre(100);

    expect(recues).toEqual(['onInstalled']);
    expect(document.querySelectorAll('#kt-floating-bar').length).toBeLessThanOrEqual(1);
    expect(erreurs).not.toHaveBeenCalled();
    erreurs.mockRestore();
  });
});

describe("ce que laisse la copie coupee par une mise a jour", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    recues.length = 0;
    uiLang = 'auto';
  });

  const ouvrir = (attente = 0): void => {
    vi.stubGlobal('chrome', {
      runtime: {
        id: 'kt',
        onMessage: { addListener: () => undefined },
        getURL: (p: string) => p,
        sendMessage: (_m: unknown, rendre?: (r: unknown) => void) => void setTimeout(() => rendre?.({ type: 'i18n.chat', payload: {} }), attente),
      },
    });
    history.replaceState(null, '', '/kt-un');
    document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar">' + rangee('hola amigo que tal', 0) + '</div></div>';
  };

  // Chaque message arme un minuteur de 500 ms qui remonte le bandeau. Arme juste avant la mise a jour,
  // il posait un bandeau mort que la nouvelle copie prenait pour le sien.
  it('ne pose plus de bandeau apres la nouvelle copie', async () => {
    ouvrir(700);
    await injecter('avant');
    document.body.append(document.createElement('i'));
    await attendre(20);
    uiLang = 'fr';
    await injecter('apres');
    // La nouvelle attend encore ses textes : un bandeau pose ici serait celui de l'ancienne.
    await attendre(570);
    expect(document.querySelector('#kt-floating-bar')).toBeNull();
    await attendre(600);
    expect(document.querySelectorAll('#kt-floating-bar')).toHaveLength(1);
  });

  it('ne se monte pas quand la nouvelle arrive pendant que ses textes chargent', async () => {
    ouvrir(200);
    uiLang = 'fr';
    montees.length = 0;
    await injecter('avant');
    await injecter('apres');
    await attendre(400);
    expect(montees).toHaveLength(1);
  });

  it('emporte ses questions, dont les boutons ne repondent plus', async () => {
    ouvrir();
    await injecter('avant');
    const bandeau = document.querySelector('#kt-floating-bar')!;
    bandeau.insertAdjacentHTML('afterend', '<section id="kt-usage-ask"></section><section id="kt-help-ask"></section>');
    await injecter('apres');
    expect(document.querySelectorAll('#kt-usage-ask, #kt-help-ask')).toHaveLength(0);
  });
});
