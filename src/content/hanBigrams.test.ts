import { describe, expect, it } from 'vitest';
import { bigramScript } from './hanBigrams';
import { confidentLanguage } from './langDetect';

// Invented fixtures built from chosen bigrams. Escapes keep the intent readable.
describe('bigrams chosen from lines of known origin', () => {
  it('names a line Traditional or Simplified from one chosen bigram', () => {
    expect(bigramScript('下載')).toBe('zh-tw');
    expect(bigramScript('上岸')).toBe('zh');
  });

  it('stays silent on a line that carries evidence of both scripts', () => {
    expect(bigramScript('下載上岸')).toBeUndefined();
  });

  it('is not changed by a Latin word stuck to the line', () => {
    expect(bigramScript('下載ok')).toBe(bigramScript('下載'));
  });

  it('is silent on empty and one-character lines', () => {
    expect(bigramScript('')).toBeUndefined();
    expect(bigramScript('下')).toBeUndefined();
  });

  it('feeds confidentLanguage only when the character lists name nothing', () => {
    expect(confidentLanguage('下載')).toBe('zh-tw');
  });
});
