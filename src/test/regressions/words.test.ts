/* eslint-disable @typescript-eslint/no-unused-vars -- the mock header is the one of the suite it was taken from */
// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest';
import { KeptLines, noteGone, filterKept, type Gone } from '~/content/kept';
import { isOwnChatWord, saySlangLine, saySlangWords } from '~/content/chatSlang';
import { readTable, spelledIn } from '~/content/nativeSpelling';
import { spellOutAbbreviations, spellOutForLanguage } from '~/content/abbreviations';
import { sayInContext } from '~/content/englishInContext';
import { MAX_TEXT_LENGTH } from '~/shared/constants';
import { fillLangMenu, makeLangMenu } from '~/content/langMenu';
import { mountLangChip, unmountLangChip } from '~/content/langChip';
import { confidentLanguage, detectLanguage, detectLanguageWithBrowser, ensureLid, setSyncLidPredictor } from '~/content/langDetect';
it('keeps a deleted line that a comment node borders', () => {
  const root = document.body.appendChild(document.createElement('div'));
  const r1 = document.createElement('div'); r1.className = 'row';
  const anchor = document.createComment('v-if');
  const r2 = document.createElement('div'); r2.className = 'row';
  const r3 = document.createElement('div'); r3.className = 'row';
  root.append(r1, anchor, r2, r3);
  const isRow = (el: Element) => el.classList.contains('row');

  const kept = new KeptLines();
  kept.setEnabled(true, root);
  kept.remember(r2, r2, 'message supprime', 'bob');

  const gone: Gone = new Map();
  noteGone(gone, { removedNodes: [r2], previousSibling: anchor, nextSibling: r3 } as unknown as MutationRecord, isRow);
  r2.remove();
  kept.keepGone(gone, isRow, (row) => row);

  expect(r1.querySelector('.kt-kept-text')?.textContent).toBe('message supprime');
});

it('does not hide a new deleted line after a row is recycled', () => {
  const root = document.createElement('div');
  const row = document.createElement('div');
  root.appendChild(row);
  const kept = new KeptLines();
  kept.setEnabled(true, root);

  kept.remember(row, row, 'gg', 'troll');
  kept.keepHere(row, row, 'troll');
  filterKept(root, (_text, user) => user === 'troll');

  kept.remember(row, row, 'gg', 'alice');
  kept.keepHere(row, row, 'alice');

  expect(row.querySelector<HTMLElement>('.kt-kept')?.style.display).toBe('');
});

it('reads slang beside composed emoji and direction marks', () => {
  expect(isOwnChatWord('ok ❤️', 'fr')).toBe(true);
  expect(saySlangLine('jpp ❤️', ['fr'])).toEqual({ text: "je n'en peux plus ❤️", language: 'fr' });
  expect(saySlangLine('jpp 😮‍💨', ['fr'])).toEqual({ text: "je n'en peux plus 😮‍💨", language: 'fr' });
  expect(saySlangLine('كفو\u200F', ['ar'])).toEqual({ text: 'عمل رائع\u200F', language: 'ar' });
});

it('reads accented Hungarian typed in NFD', () => {
  const table = readTable('hu', '#\nértem köszönöm\nertem koszonom\n\n')!;
  const nfd = 'értem köszönöm'.normalize('NFD');
  expect(spelledIn(nfd, 'hu', table)?.language).toBe('hu');
});

it('spells out "this fire"', () => {
  expect(spellOutAbbreviations('this fire')).toBe('this is amazing');
  expect(spellOutAbbreviations('ts fire')).toBe('this is amazing');
});

it('spells out by language without touching names, and within the length bound', () => {
  expect(spellOutForLanguage('slk mano', 'pt-BR')).toBe('você é louco mano');
  expect(spellOutForLanguage('!pqp @slk user_slk slk.png', 'pt')).toBe('!pqp @slk user_slk slk.png');
  const spam = 'pqp '.repeat(Math.floor(MAX_TEXT_LENGTH / 4)).trim();
  expect(spellOutForLanguage(spam, 'pt').length).toBeLessThanOrEqual(MAX_TEXT_LENGTH);
});

it('spells out a one-letter Vietnamese word that opens the line', () => {
  expect(saySlangWords('T không biết', 'vi')).toBe('tôi không biết');
  expect(saySlangWords('B ăn chưa', 'vi')).toBe('bạn ăn chưa');
});


it('reads "ure" as "your" after a preposition', () => {
  expect(sayInContext('with ure good friend')).toBe('with your good friend');
  expect(sayInContext('fix ure gaming pc')).toBe('fix your gaming pc');
});

it('puts no comma before a word left as typed', () => {
  expect(spellOutAbbreviations('cells produce ATP')).toBe('cells produce ATP');
  expect(spellOutAbbreviations('he plays Fs')).toBe('he plays Fs');
  expect(spellOutAbbreviations('check ngl++')).toBe('check ngl++');
});

it('spells out shorthand glued behind punctuation, not a file or a command', () => {
  expect(spellOutForLanguage('si!pqp no...pqp', 'pt')).toBe('si!puta que pariu no...puta que pariu');
  expect(spellOutForLanguage('!pqp arquivo.pqp', 'pt')).toBe('!pqp arquivo.pqp');
});
