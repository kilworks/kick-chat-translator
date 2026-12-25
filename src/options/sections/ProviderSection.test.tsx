import { afterEach, describe, expect, it, vi } from 'vitest';
import { render } from 'preact';
import { defaultSettings } from '~/shared/settings';
import type { Settings } from '~/shared/settings';
import type { ProviderStatus } from '~/shared/types';

vi.mock('~/shared/messages', () => ({ send: async () => ({ type: 'ok' }) }));
const { ProviderSection } = await import('./ProviderSection');

let host: HTMLDivElement | undefined;

function mount(over: Partial<Settings>) {
  host = document.createElement('div');
  document.body.appendChild(host);
  render(<ProviderSection settings={{ ...defaultSettings(), ...over }} providers={[]} onPatch={() => {}} />, host);
  return host;
}

afterEach(() => {
  if (host) render(null, host);
  host?.remove();
  host = undefined;
  delete (self as unknown as { Translator?: unknown }).Translator;
});

const withLocal = () => {
  (self as unknown as { Translator?: unknown }).Translator = { availability: async () => 'available' };
};

describe('saving DeepL', () => {
  // routeForBudget looks at the language translated INTO: a Japanese chat read in French uses DeepL.
  it('says which language decides', () => {
    const el = mount({ deeplApiKey: 'k' });
    expect(el.textContent).toContain('What counts is the language you translate into.');
    expect(el.textContent).not.toContain('used only for European languages');
  });
});

describe('the cloud list says what it is for', () => {
  it('cloud first (the default): tried first, not "used when on-device is off"', () => {
    withLocal();
    const el = mount({ engineMode: 'cloud-first', localEnabled: true });
    expect(el.textContent).toContain('Tried first, in this order');
    expect(el.textContent).not.toContain('Used when on-device is off');
  });

  it('on-device first: the fallback', () => {
    withLocal();
    expect(mount({ engineMode: 'local-first', localEnabled: true }).textContent).toContain(
      'Used when on-device cannot translate a line',
    );
  });

  it('on-device only: what is still sent there, and the order of the list can be changed', () => {
    withLocal();
    const el = mount({ engineMode: 'local-only', localEnabled: true });
    expect(el.textContent).toContain('What you type, the lines you translate again, and a few lines your device hands back untranslated still go to the cloud engines.');
    expect(el.textContent).not.toContain('Not used');
    expect(el.querySelector('fieldset')).toBeNull();
  });

  it('no on-device engine at all: plainly the only engines', () => {
    expect(mount({ engineMode: 'cloud-first', localEnabled: true }).textContent).toContain(
      'Tried in this order. One that fails',
    );
  });
});

describe('provider facts', () => {
  it('names Lingva for what it is, and claims no DeepL figure', () => {
    const el = mount({ providerOrder: ['lingva'] });
    expect(el.textContent).toContain('Lingva (Google Translate front end');
    expect(el.textContent).not.toContain('LibreTranslate');
    expect(el.textContent).not.toContain('1,000,000');
  });
});

function mountFull(over: Partial<Settings>, providers: ProviderStatus[] = [], onPatch: (p: Partial<Settings>) => void = () => {}) {
  host = document.createElement('div');
  document.body.appendChild(host);
  render(<ProviderSection settings={{ ...defaultSettings(), ...over }} providers={providers} onPatch={onPatch} />, host);
  return host;
}

const rowOf = (el: HTMLElement, name: string) =>
  [...el.querySelectorAll('li')].find((li) => li.textContent?.includes(name))!;

describe('provider rows (P2-10)', () => {
  it('says the state in words, with the time back and the reason', () => {
    const el = mountFull({ providerOrder: ['google', 'mymemory'] }, [
      { id: 'google', available: true, cooldownLeftSec: 0 },
      { id: 'mymemory', available: false, cooldownLeftSec: 90, lastError: 'HTTP 429' },
    ]);
    expect(rowOf(el, 'Google').textContent).toContain('Ready');
    const paused = rowOf(el, 'MyMemory');
    expect(paused.textContent).toContain('Paused, back in 2 min');
    expect(paused.querySelector('[title="HTTP 429"]')).not.toBeNull();
    expect(el.textContent).not.toMatch(/\b(ok|down)\b/i);
  });

  it('shows the pause reason as text, not only a title', () => {
    const el = mountFull({ providerOrder: ['mymemory'] }, [
      { id: 'mymemory', available: false, cooldownLeftSec: 90, lastError: 'HTTP 429' },
    ]);
    expect(rowOf(el, 'MyMemory').textContent).toContain('HTTP 429');
  });

  it('keeps keyboard focus on the pressed arrow after a move', async () => {
    const { act } = await import('preact/test-utils');
    const order: Settings['providerOrder'] = ['google', 'mymemory', 'lingva'];
    // Mounted inside act(): Preact 11 leaves the mount's effects pending until an act() flushes
    // them, and that first run took the refocus meant for the move. A real page ran them long before a click.
    let el!: HTMLElement;
    await act(() => {
      el = mountFull({ providerOrder: order }, [], () => {});
    });
    const up = () => rowOf(el, 'MyMemory').querySelector<HTMLButtonElement>('button[aria-label^="Move up"]')!;
    up().focus();
    up().click();
    await act(() => {
      render(
        <ProviderSection settings={{ ...defaultSettings(), providerOrder: ['mymemory', 'google', 'lingva'] }} providers={[]} onPatch={() => {}} />,
        el,
      );
    });
    // MyMemory is now first: its up arrow is the dead end, and must still hold focus.
    expect(document.activeElement).toBe(up());
    expect(up().getAttribute('aria-disabled')).toBe('true');
  });

  it('disables up on the first row and down on the last', () => {
    const el = mountFull({ providerOrder: ['google', 'mymemory', 'lingva'] });
    const up = (n: string) => rowOf(el, n).querySelector<HTMLButtonElement>('button[aria-label^="Move up"]')!;
    const down = (n: string) => rowOf(el, n).querySelector<HTMLButtonElement>('button[aria-label^="Move down"]')!;
    // aria-disabled, not disabled: a disabled button drops keyboard focus.
    const dead = (b: HTMLButtonElement) => b.getAttribute('aria-disabled') === 'true';
    expect(dead(up('Google'))).toBe(true);
    expect(dead(down('Google'))).toBe(false);
    expect(dead(up('Lingva'))).toBe(false);
    expect(dead(down('Lingva'))).toBe(true);
    expect(up('Google').disabled).toBe(false);
  });

  it('a removed provider comes back in the add list', () => {
    let patched: Partial<Settings> = {};
    const el = mountFull({ providerOrder: ['google', 'mymemory'] }, [], (p) => (patched = p));
    rowOf(el, 'MyMemory').querySelector<HTMLButtonElement>('button[aria-label^="Remove"]')!.click();
    expect(patched.providerOrder).toEqual(['google']);
    render(null, el);
    const again = mountFull({ providerOrder: patched.providerOrder });
    const adds = [...again.querySelectorAll('button')].map((b) => b.textContent ?? '');
    expect(adds.some((s) => s.startsWith('+') && s.includes('MyMemory'))).toBe(true);
  });

  it('draws arrows and remove as kit icons, not text glyphs', () => {
    const el = mountFull({ providerOrder: ['google', 'mymemory'] });
    const row = rowOf(el, 'Google');
    for (const name of ['chevron-up', 'chevron-down', 'x']) {
      expect(row.querySelector(`use[href="#i-${name}"]`)).not.toBeNull();
      expect(el.querySelector(`symbol#i-${name}`)).not.toBeNull();
    }
    expect(row.textContent).not.toMatch(/[↑↓✕]/);
  });
});

describe('DeepL card (P2-11)', () => {
  const hasCard = (el: HTMLElement) => [...el.querySelectorAll('h2')].some((h) => h.textContent === 'DeepL');

  it('stays hidden while DeepL is not in the chain and has no key', () => {
    expect(hasCard(mountFull({ providerOrder: ['google'], deeplApiKey: '' }))).toBe(false);
  });
  it('shows once DeepL is in the chain', () => {
    expect(hasCard(mountFull({ providerOrder: ['google', 'deepl'], deeplApiKey: '' }))).toBe(true);
  });
  it('shows when a key exists, even out of the chain', () => {
    expect(hasCard(mountFull({ providerOrder: ['google'], deeplApiKey: 'abc:fx' }))).toBe(true);
  });

  it('stays mounted while the key is cleared', async () => {
    const { act } = await import('preact/test-utils');
    const el = mountFull({ providerOrder: ['google'], deeplApiKey: 'a' });
    const input = el.querySelector<HTMLInputElement>('input[aria-label="API key"]')!;
    input.focus();
    void act(() => {
      render(<ProviderSection settings={{ ...defaultSettings(), providerOrder: ['google'], deeplApiKey: '' }} providers={[]} onPatch={() => {}} />, el);
    });
    expect(hasCard(el)).toBe(true);
    expect(el.querySelector('input[aria-label="API key"]')).toBe(input);
    expect(document.activeElement).toBe(input);
  });

  it('ties the API key and Plan labels to their fields', () => {
    const el = mountFull({ providerOrder: ['deepl'], deeplApiKey: 'abc:fx' });
    for (const name of ['API key', 'Plan']) {
      const lab = [...el.querySelectorAll('label')].find((l) => l.textContent === name)!;
      expect(lab.htmlFor).toBeTruthy();
      expect(el.querySelector(`#${CSS.escape(lab.htmlFor)}`)).not.toBeNull();
    }
  });

  it('masks the key by default, with a show toggle', async () => {
    const { act } = await import('preact/test-utils');
    const el = mountFull({ providerOrder: ['deepl'], deeplApiKey: 'abc:fx' });
    const input = el.querySelector<HTMLInputElement>('input[aria-label="API key"]')!;
    const btn = el.querySelector<HTMLButtonElement>(`button[aria-controls="${CSS.escape(input.id)}"]`)!;
    expect(input.type).toBe('password');
    // The label carries the state; aria-pressed on top would read backwards.
    expect(btn.textContent).toBe('Show key');
    expect(btn.hasAttribute('aria-pressed')).toBe(false);
    void act(() => btn.click());
    expect(el.querySelector<HTMLInputElement>('input[aria-label="API key"]')!.type).toBe('text');
    expect(btn.textContent).toBe('Hide key');
    void act(() => btn.click());
    expect(el.querySelector<HTMLInputElement>('input[aria-label="API key"]')!.type).toBe('password');
    expect(btn.textContent).toBe('Show key');
  });
});

describe('readable text (P2-7, P2-8)', () => {
  it('no meaningful text under 12px', () => {
    const el = mountFull({ providerOrder: ['google', 'deepl'], deeplApiKey: 'abc:fx' }, [
      { id: 'google', available: true },
    ]);
    expect(el.innerHTML).not.toMatch(/text-\[(9|10|11)px\]/);
  });
});

// The DeepL switch was the one control on the start column of the page.
describe('one column for switches', () => {
  it('puts every switch on the end, the DeepL one included', () => {
    const el = mountFull({ providerOrder: ['deepl'], deeplApiKey: 'abc:fx' });
    const switches = [...el.querySelectorAll('.kt-switch')];
    expect(switches.some((s) => s.textContent?.includes('Save DeepL'))).toBe(true);
    for (const s of switches) expect(s.hasAttribute('data-reverse'), s.textContent ?? '').toBe(true);
  });
});

// Typing a Lingva address saved "h" (refused as a URL), flashed "saved" on every
// letter and showed the https warning from the first character.
describe('Lingva address field', () => {
  it('saves when the reader is done, and says what it holds only then', async () => {
    const { act } = await import('preact/test-utils');
    const patches: Partial<Settings>[] = [];
    const root = document.createElement('div');
    document.body.appendChild(root);
    void act(() =>
      render(
        <ProviderSection
          settings={{ ...defaultSettings(), providerOrder: ['google', 'mymemory', 'lingva'] }}
          providers={[]}
          onPatch={(p) => patches.push(p)}
        />,
        root,
      ),
    );
    const input = root.querySelector<HTMLInputElement>('#kt-lingva-url')!;
    for (const text of ['h', 'ht', 'http://x.example']) {
      await act(() => {
        input.value = text;
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }
    expect(patches).toEqual([]);
    await act(() => void input.dispatchEvent(new Event('change', { bubbles: true })));
    expect(patches).toEqual([{ lingvaInstance: 'http://x.example' }]);
    // Hint and warning are tied to the field.
    expect(input.getAttribute('aria-describedby')!.split(' ')).toHaveLength(2);
    render(null, root);
  });

  it('shows Needs a server URL when Lingva is added without an https URL', () => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    render(
      <ProviderSection
        settings={{ ...defaultSettings(), providerOrder: ['google', 'lingva'], lingvaInstance: '' }}
        providers={[{ id: 'google', available: true }, { id: 'lingva', available: false }]}
        onPatch={() => {}}
      />,
      root,
    );
    expect(root.textContent).toContain('Needs a server URL');
    render(null, root);
  });

  it('wires MyMemory contact email and rejects malformed addresses', async () => {
    const { act } = await import('preact/test-utils');
    const patches: Partial<Settings>[] = [];
    const root = document.createElement('div');
    document.body.appendChild(root);
    void act(() => render(<ProviderSection settings={defaultSettings()} providers={[]} onPatch={(p) => patches.push(p)} />, root));
    const input = root.querySelector<HTMLInputElement>('input[type="email"]')!;
    expect(input).not.toBeNull();
    await act(() => {
      input.value = 'not-an-email';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(patches).toEqual([]);
    expect(root.textContent).toContain('Enter a valid email address');
    await act(() => {
      input.value = 'reader@example.com';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(patches).toEqual([{ myMemoryEmail: 'reader@example.com' }]);
    render(null, root);
  });

  it('keeps a password manager away from the DeepL key', () => {
    const root = document.createElement('div');
    document.body.appendChild(root);
    render(<ProviderSection settings={{ ...defaultSettings(), providerOrder: ['deepl', 'google'] }} providers={[]} onPatch={() => {}} />, root);
    expect(root.querySelector('input[aria-label="API key"]')?.getAttribute('autocomplete')).toBe('off');
    render(null, root);
  });
});
