import { describe, expect, it } from 'vitest';
import { ChatNames } from './names';

const held = (names: ChatNames, line: string): string[] => names.find(line).map((s) => line.slice(s.start, s.end));
const chatOf = (...viewers: string[]): ChatNames => {
  const names = new ChatNames();
  for (const v of viewers) names.see(v);
  return names;
};
const playing = (title: string): ChatNames => {
  const names = new ChatNames();
  names.setCategory(title);
  return names;
};

describe('ChatNames, viewers', () => {
  it.each([
    ['Blue_Moon', 'i think blue_moon is right', 'blue_moon'],
    ['redwolf77', 'gg RedWolf77 that was clean', 'RedWolf77'],
    ['BlueMoon', 'BlueMoon is cheating', 'BlueMoon'],
    ['BlueMoon', 'is bluemoon cheating?', 'bluemoon'],
    ['BlueMoon', "that was bluemoon's idea", 'bluemoon'],
    ['Blue_Moon', 'blue_moonさんは上手い', 'blue_moon'],
    ['Blue_Moon', 'blue_moon님 안녕하세요', 'blue_moon'],
  ])('%s: keeps the name in "%s"', (viewer, line, name) => {
    expect(held(chatOf(viewer), line)).toEqual([name]);
  });

  it.each([
    ['lucky', 'you are so lucky today'],
    ['Lucky', 'Lucky shot'],
    ['Shadow', 'the shadow is too dark'],
    ['nightmare', 'what a nightmare'],
    ['NightMare', 'what a nightmare'],
    ['HeadShot', 'nice headshot'],
    ['SunDay', 'see you sunday'],
    ['bluemoon', 'a bluemoon tonight'],
    ['Blue_Moon', 'blue_moonlight is a song'],
    ['99_9', 'i give it 99_9 percent'],
  ])('%s: translates "%s"', (viewer, line) => {
    expect(held(chatOf(viewer), line)).toEqual([]);
  });

  it('knows nobody before they wrote, and forgets them with the channel', () => {
    const names = new ChatNames();
    expect(held(names, 'gg blue_moon')).toEqual([]);
    names.see('blue_moon');
    expect(held(names, 'gg blue_moon')).toEqual(['blue_moon']);
    names.clear();
    expect(held(names, 'gg blue_moon')).toEqual([]);
  });

  it('keeps the capitals it saw when a later line gives the login alone', () => {
    expect(held(chatOf('BlueMoon', 'bluemoon'), 'gg bluemoon')).toEqual(['bluemoon']);
  });

  it('stays bounded in a chat of thousands', () => {
    const names = new ChatNames();
    for (let i = 0; i < 6000; i++) names.see(`viewer_${i}`);
    expect(held(names, 'viewer_0 viewer_5999')).toEqual(['viewer_5999']);
  });
});

describe('ChatNames, category', () => {
  it.each([
    ['Path of Exile', 'path of exile is better than diablo', 'path of exile'],
    ['Path of Exile 2', 'is Path of Exile dead', 'Path of Exile'],
    ['Counter-Strike', 'i miss counter strike', 'counter strike'],
    ["Baldur's Gate 3", 'baldurs gate 3 is long', 'baldurs gate 3'],
    ['The Legend of Zelda: Tears of the Kingdom', 'i finished tears of the kingdom', 'tears of the kingdom'],
    ['Rust', 'rust is better on pc', 'rust'],
    ['Control', 'i love Control so much', 'Control'],
    ['Just Chatting', 'i miss the old Just Chatting streams', 'Just Chatting'],
    ['What? (The Game)', 'i play what? (the game)', 'what? (the game)'],
  ])('%s: keeps the name in "%s"', (title, line, name) => {
    expect(held(playing(title), line)).toContain(name);
  });

  it.each([
    ['Just Chatting', 'we are just chatting here'],
    ['Inside', 'he is inside'],
    ['Inside', 'Inside the house'],
    ['Inside', 'He Is Inside The House'],
    ['Control', 'YOU LOST CONTROL'],
    ['Chess', 'i love Chess'],
    ['Slots & Casino', 'the best slots'],
    ['Rust', 'i trust you'],
    ['Skyrim: Special Edition', 'a special edition of the show'],
    ['Path of Exile', 'the path of the exile'],
    ['', 'nothing is played'],
  ])('%s: translates "%s"', (title, line) => {
    expect(held(playing(title), line)).toEqual([]);
  });

  it('follows the game the streamer moves to', () => {
    const names = playing('Path of Exile');
    names.setCategory('Dead by Daylight');
    expect(held(names, 'path of exile or dead by daylight')).toEqual(['dead by daylight']);
  });
});
