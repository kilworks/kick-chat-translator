import { describe, expect, it } from 'vitest';
import { saySlangLine, saySlangWords } from './chatSlang';

describe('a line made of one slang expression', () => {
  // Google, before: "the cow", "powder" (from Hausa), "what a wave", "Noisu", "lies", "I'm here" (from Slovak).
  it.each([
    ['la vache', 'fr', 'oh mon Dieu'],
    ['foda', 'pt', 'incrível'],
    ['que onda?', 'es', 'qué tal?'],
    ['ないす！', 'ja', 'ナイス！'],
    ['лагает', 'ru', 'трансляция лагает'],
    ['Sem som', 'pt', 'está sem som'],
    ["C’est pas terrible...", 'fr', "ce n'est pas très bon..."],
    ['Läuft bei dir', 'de', 'du machst das großartig'],
    ['NOSSAAAA', 'pt', 'meu Deus'],
    ['YOK ARTIK', 'tr', 'inanılmaz'],
  ])('%s', (line, language, plain) => {
    expect(saySlangLine(line, [undefined, undefined])).toEqual({ text: plain, language });
  });

  it('is read over a wrong guess when it is nothing else', () => {
    expect(saySlangLine('que onda', ['pt'])).toEqual({ text: 'qué tal', language: 'es' });
  });

  it('waits for the language when it is a word elsewhere', () => {
    for (const line of ['boh', 'tg', 'nan', 'dale', '菜', 'a plus', 'oha']) expect(saySlangLine(line, [undefined, 'en']), line).toBeUndefined();
    expect(saySlangLine('boh', ['sk', 'it'])).toEqual({ text: 'non lo so', language: 'it' });
    expect(saySlangLine('tg', ['fr', undefined])).toEqual({ text: 'ta gueule', language: 'fr' });
    expect(saySlangLine('bora', [undefined, 'pt-BR'])).toEqual({ text: 'vamos', language: 'pt' });
  });

  it('leaves the same words alone inside a sentence', () => {
    for (const line of ['la vache est dans le pré', 'que onda tan grande', 'il est mort', 'constructor', 'hello', '']) expect(saySlangLine(line, ['fr']), line).toBeUndefined();
  });
});

describe('slang words inside a sentence of a known language', () => {
  it.each([
    ['fr', "tkt je suis la demain", "ne t'inquiète pas je suis la demain"],
    ['fr', 'mais tkt pas', "mais ne t'inquiète pas"],
    ['fr', 'Jpp de ce jeu', "je n'en peux plus de ce jeu"],
    ['pt', 'vlw mano tmj', 'obrigado mano estamos juntos'],
    ['pt-br', 'mds que jogada', 'meu Deus que jogada'],
    ['de', 'das ist iwie komisch', 'das ist irgendwie komisch'],
    ['it', 'nn ci credo', 'non ci credo'],
    ['pl', 'to wgl nie działa', 'to w ogóle nie działa'],
  ])('%s: %s', (language, line, plain) => expect(saySlangWords(line, language)).toBe(plain));

  it('sends a wall of slang as typed rather than past the size limit', () => {
    const wall = 'tkt '.repeat(190).trim();
    expect(saySlangWords(wall, 'fr')).toBe(wall);
  });

  it('leaves another language, names and longer words alone', () => {
    expect(saySlangWords('tkt je suis la', undefined)).toBe('tkt je suis la');
    expect(saySlangWords('nn ci credo', 'fr')).toBe('nn ci credo');
    expect(saySlangWords('mein handy hat nur 50 KB frei', 'de')).toBe('mein handy hat nur 50 KB frei');
    for (const line of ['j ai une box dsl chez moi', 'le forfait MTN', 'merci @frr et #jsp', 'le dsl_club', 'jspa']) expect(saySlangWords(line, 'fr')).toBe(line);
  });
});
