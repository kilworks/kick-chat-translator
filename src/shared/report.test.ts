import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyAndOpen, translationReport } from './report';

const line = {
  original: 'hej @kto_to zobacz https://x.pl/a?b=1\nserio, discord.gg/abc',
  translated: '@kto_to look',
  from: 'pl',
  to: 'pt-br',
  provider: 'google',
};

afterEach(() => vi.restoreAllMocks());

describe('the report a reader pastes on Discord', () => {
  it('names nobody, carries no link and keeps one field per line', () => {
    const text = translationReport(line, 'Slang', 'look at this', 'Kick Chat Translator 1.0.0');
    expect(text.split('\n')).toEqual([
      'Original line: hej @user zobacz [link] serio, [link]',
      'Its language: Polish (pl)',
      'Read in: Brazilian Portuguese (pt-br)',
      'What you got: @user look',
      'What it should say: look at this',
      'Problem: Slang',
      'Engine: google',
      'Version: Kick Chat Translator 1.0.0',
    ]);
  });

  it('leaves an unknown language without a code, so no reviewer is called', () => {
    expect(translationReport({ ...line, from: 'auto' }, 'Slang', '', 'x')).toContain('Its language: unknown\n');
  });

  it('does not open Discord when nothing was copied', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    vi.stubGlobal('navigator', { clipboard: { writeText: () => Promise.reject(new Error('denied')) } });
    expect(await copyAndOpen('a', 'https://discord.gg/x')).toBe(false);
    expect(open).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
});
