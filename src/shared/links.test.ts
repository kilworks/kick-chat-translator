import { describe, expect, it } from 'vitest';
import { LINK_RE, linkMark, maskLinks, putLinksBack, unmaskLinks } from './links';

const found = (t: string): string[] => t.match(LINK_RE) ?? [];

describe('LINK_RE', () => {
  // Each one came back rewritten from the free Google endpoint, or passed by the old list.
  it('finds the links chat writes without https', () => {
    for (const [line, link] of [
      ['follow me on x.com/someone please', 'x.com/someone'],
      ['read the article on lemonde.fr it is good', 'lemonde.fr'],
      ['join us on t.me/mygroup now', 't.me/mygroup'],
      ['the rules are on example.co.uk/rules', 'example.co.uk/rules'],
      ['buy it at amazon.es/ofertas today', 'amazon.es/ofertas'],
      ['the shop is at boutique.de/angebote', 'boutique.de/angebote'],
      ['go to www.example.com/path for it', 'www.example.com/path'],
      ['my discord is discord.gg/abcd come', 'discord.gg/abcd'],
      ['on x.com', 'x.com'],
    ] as const) {
      expect(found(line), line).toEqual([link]);
    }
  });

  // The path ran to the next space, so a sentence with no spaces went with the link and was never translated.
  it('ends a link where a script written without spaces begins', () => {
    for (const [line, link] of [
      ['x.com/aを見てください', 'x.com/a'],
      ['discord.gg/abc来て', 'discord.gg/abc'],
      ['www.example.com/pathカタカナ', 'www.example.com/path'],
      ['https://example.com/p?v=Ab1에서 봐요', 'https://example.com/p?v=Ab1'],
      ['clips.twitch.tv/abcดูนี่', 'clips.twitch.tv/abc'],
      ['x.com/a、見て', 'x.com/a'],
      ['youtube.comを見て', 'youtube.com'],
      ['https://example.comを見て', 'https://example.com'],
      // A name in such a script is still a link, and never reaches an engine.
      ['see https://日本語.jp/a now', 'https://日本語.jp/a'],
      ['see www.한국어.kr now', 'www.한국어.kr'],
      ['see https://例え.中国/a now', 'https://例え.中国/a'],
      ['www.example.comを見て.GG', 'www.example.com'],
      ['watch x.com/a！nice stream', 'x.com/a'],
      // Pasted from an address bar that shows them: a part of the path written in such a script.
      ['https://ko.wikipedia.org/wiki/한국어', 'https://ko.wikipedia.org/wiki/한국어'],
      ['https://ja.wikipedia.org/wiki/日本_(曖昧) 見て', 'https://ja.wikipedia.org/wiki/日本_(曖昧)'],
    ] as const) {
      expect(found(line), line).toEqual([link]);
    }
  });

  it('leaves words joined by a dot alone', () => {
    for (const line of ['ok.so what now', 'e.g. this one', 'look.at this', 'kkk.eu também quero', 'isso.ca sim', 'nice.thanks', '1.5/10 game', 'es.es verdad']) {
      expect(found(line), line).toEqual([]);
    }
  });
});

describe('maskLinks and unmaskLinks', () => {
  it('numbers links after the placeholders a line already has, and puts them back as typed', () => {
    const sent = maskLinks('⟦1⟧ on x.com/someone and t.me/group');
    expect(sent.text).toBe('⟦1⟧ on ⟦2⟧ and ⟦3⟧');
    expect(unmaskLinks('⟦1⟧ sur ⟦ 2 ⟧ et ⟦3⟧', sent.links)).toBe('⟦1⟧ sur x.com/someone et t.me/group');
  });

  it('adds a link the engine dropped at the end, never loses it', () => {
    const sent = maskLinks('see lemonde.fr');
    expect(unmaskLinks('voir', sent.links)).toBe('voir lemonde.fr');
  });

  // Links never reach an engine (PRIVACY.md): with no placeholder to trust, they stay home.
  it('sends a line with brackets of its own without its links, and adds them to the answer', () => {
    const sent = maskLinks('⟦ see x.com/a now');
    expect(sent.text).toBe('⟦ see now');
    expect(unmaskLinks('⟦ voir maintenant', sent.links)).toBe('⟦ voir maintenant x.com/a');
  });

  it('takes away the pieces of a placeholder the engine pulled apart, and keeps whole ones', () => {
    const sent = maskLinks('⟦1⟧ go to x.com/a now');
    expect(unmaskLinks('⟦1⟧ allez à ⟦ 2 maintenant ⟧', sent.links)).toBe('⟦1⟧ allez à maintenant x.com/a');
  });

  it('puts links back where their marks are, whatever the case of the mark', () => {
    expect(putLinksBack(`go to ${linkMark(0)} and ${linkMark(1).toLowerCase()}`, ['a.com/x', 'B.TV'])).toBe('go to a.com/x and B.TV');
    const many = Array.from({ length: 30 }, (_, i) => `l${i}.com`);
    expect(putLinksBack(many.map((_, i) => linkMark(i)).join(' '), many)).toBe(many.join(' '));
  });
});
