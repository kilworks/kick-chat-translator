import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { asRead } from '~/shared/normalize';
import { confidentLanguage, detectLanguage, setSyncLidPredictor } from './langDetect';

describe('a foreign word quoted in a sentence', () => {
  // The classifier is asked about the words around the quoted one.
  const asked: string[] = [];
  beforeEach(() => {
    asked.length = 0;
    setSyncLidPredictor((text) => (asked.push(text), { lang: 'en', p: 0.99 }));
  });
  afterEach(() => setSyncLidPredictor(undefined));

  it.each([
    ['how do you say 사랑해 in korean please', 'how do you say in korean please'],
    ['i love アニメ so much', 'i love so much'],
    ['he said "すごい" when he won the game', 'he said " " when he won the game'],
    ['what does 대박 mean', 'what does mean'],
    ['why is everyone typing привет in chat', 'why is everyone typing in chat'],
  ])('%s is named by its own words', (line, words) => {
    expect(detectLanguage(line)).toBe('en');
    expect(confidentLanguage(line)).toBe('en');
    expect(asked).toContain(words);
  });

  it.each([
    ['오늘 league of legends 하자', 'ko'],
    ['league of legends 하자', 'ko'],
    ['valorant에서 league of legends로 넘어감', 'ko'],
    ['league of legends랑 valorant 중에 뭐', 'ko'],
    ['new album release date 언제', 'ko'],
    ['league of legends より valorant', 'ja'],
    ['league of legends やろう', 'ja'],
    ['今日の stream was so good', 'ja'],
    ['BTS Dynamite 무대 Official Video', 'ko'],
    ['gg 진짜 wp', 'ko'],
  ])('%s keeps the language of its script', (line, lang) => {
    expect(confidentLanguage(line)).toBe(lang);
    expect(asked).toEqual([]);
  });
});

it('reads a Hangul filler as the space it draws', () => {
  expect(asRead('bonjour\u3164\u3164tout le monde \uFFA0\u3164')).toBe('bonjour tout le monde');
});
