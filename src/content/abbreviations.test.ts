import { describe, expect, it } from 'vitest';
import { spellOutAbbreviations, spellOutForLanguage } from './abbreviations';

describe('spellOutForLanguage', () => {
  it('spells out whole words of the table of that language, in any case', () => {
    expect(spellOutForLanguage('SLK que lag pqp', 'pt')).toBe('você é louco que lag puta que pariu');
    expect(spellOutForLanguage('slkk', 'pt')).toBe('slkk');
  });

  it('touches nothing for another language or no language', () => {
    expect(spellOutForLanguage('slk pqp', 'pl')).toBe('slk pqp');
    expect(spellOutForLanguage('slk pqp', undefined)).toBe('slk pqp');
    expect(spellOutForLanguage('constructor', 'constructor')).toBe('constructor');
  });
});

describe('spellOutAbbreviations', () => {
  it('spells out whole words only, in any case', () => {
    expect(spellOutAbbreviations('NGL that was a huge L')).toBe('not gonna lie that was a huge loss');
    expect(spellOutAbbreviations('lmk when he goes live')).toBe('let me know when he goes live');
    expect(spellOutAbbreviations('fresh frames')).toBe('fresh frames');
  });

  it('ignores words that only exist on Object.prototype', () => {
    expect(spellOutAbbreviations('constructor toString')).toBe('constructor toString');
  });
});

describe('ig', () => {
  it('is "I guess" unless it names Instagram', () => {
    expect(spellOutAbbreviations('he is tired ig')).toBe('he is tired I guess');
    expect(spellOutAbbreviations('follow my ig')).toBe('follow my ig');
    expect(spellOutAbbreviations('he posted it on ig')).toBe('he posted it on ig');
  });
});

describe('W and L', () => {
  it('are a verdict only when they stand alone', () => {
    expect(spellOutAbbreviations('massive W for the streamer')).toBe('massive win for the streamer');
    expect(spellOutAbbreviations('I should cancel my L.A. trip')).toBe('I should cancel my L.A. trip');
    expect(spellOutAbbreviations('playing w/ the boys')).toBe('playing w/ the boys');
  });
});

describe('slang the engine takes word for word', () => {
  it('is said plainly', () => {
    for (const [slang, plain] of [
      ['he is cooked', 'he is doomed'],
      ["we're so cooked", "we're so doomed"],
      ['hes cooked fr', 'hes doomed for real'],
      ['he got cooked', 'he got destroyed'],
      ['let him cook', 'let him do it'],
      ['no cap this is good', 'seriously this is good'],
      ["that's cap", "that's a lie"],
      ['he is cracked at this game', 'he is insanely good at this game'],
      ['touch grass bro', 'go outside bro'],
      ['this song slaps', 'this song is amazing'],
      ['he is throwing the game', 'he is losing the game on purpose'],
      ['he got clapped', 'he got destroyed'],
      ['this game is mid', 'this game is mediocre'],
      ['he is so washed', 'he is not as good as before'],
      ['bro thinks he is him', 'bro thinks he is the best'],
      ['lowkey scared', 'kind of scared'],
      ['he is tilted', 'he is angry'],
      ['stop glazing him', 'stop flattering him'],
      ['lock in bro', 'focus bro'],
      ['that is an L take', 'that is a bad opinion'],
      ['he is so goated', 'he is so good'],
      ['a goated player', 'an amazing player'],
      ['another goated game', 'another amazing game'],
      ['he is goated', 'he is the best'],
      ["that's no cap", "that's the truth"],
      ['what a banger song', 'what a great song'],
      ['what a banger', 'what a great one'],
      ["that's a W take", "that's a good opinion"],
      ['hot take', 'controversial opinion'],
      ['lowkey this map is cursed', 'honestly this map is cursed'],
      ['this is fire', 'this is amazing'],
      ['stop throwing bro', 'stop losing on purpose bro'],
      ['he one tapped him', 'he killed him in one shot'],
    ] as const) {
      expect(spellOutAbbreviations(slang)).toBe(plain);
    }
  });

  it('is left alone where the words mean what they say', () => {
    for (const line of [
      'the chicken is cooked', 'the potatoes were cooked', 'let him cook dinner', 'he cooked for us', 'there is no cap on viewers',
      'put the cap back', 'he is mid', 'go mid lane', 'my screen is cracked', 'the camera is tilted', 'the fries are salty',
      'he washed the car', 'he is not washed', 'stop throwing stuff at him', 'that is not him', 'she slaps him', 'he got clapped on the back',
      'the lowkey guy in the back', 'he plays some lowkey music', 'the server has no cap', 'there was no cap',
      'he took the longest take', 'the chicken got cooked', 'dinner is getting cooked', 'he is throwing the game controller',
      'they took top so mid and bot are open', 'he put in crazy work', 'let me cook tonight', 'stop throwing, you will break it',
      "it's so hot take a break", 'the oven is hot take the food out', 'the steaks look good, they are cooked now', 'what was that light? it was fire',
      'the house is on fire', 'he was sick yesterday', 'keep it lowkey', 'the car is locked in the garage', 'he fell off the roof',
    ]) {
      expect(spellOutAbbreviations(line)).toBe(line);
    }
  });
});

describe('a line that spelling out would make too long', () => {
  it('goes as typed', () => {
    const wall = 'no cap '.repeat(110).trim();
    expect(spellOutAbbreviations(wall)).toBe(wall);
  });

  it('keeps "take" a verb after a win or a loss', () => {
    expect(spellOutAbbreviations('he took the L take a break')).toBe('he took the loss take a break');
  });
});
