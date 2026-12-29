import { afterEach, describe, expect, it, vi } from 'vitest';
import { ecrireAutourDesEmotes } from './lexicalWrite';

type Node = { type: string; text?: string; children?: Node[] };

const text = (t: string): Node => ({ type: 'text', text: t });
const emote = (name: string): Node => ({ type: 'custom-emote', text: name });
const paragraph = (...children: Node[]): Node => ({ type: 'paragraph', children });

/** Kick's message box, as much of its Lexical instance as the write uses. */
function box(...paragraphs: Node[]) {
  const editor = {
    state: { root: { type: 'root', children: paragraphs } as Node },
    getEditorState: () => ({ toJSON: () => structuredClone(editor.state) }),
    parseEditorState: (json: unknown) => json,
    setEditorState: vi.fn((s: unknown) => void (editor.state = s as typeof editor.state)),
    focus: vi.fn(),
  };
  const el = document.createElement('div');
  el.dataset.ktComposer = 'b';
  Object.assign(el, { __lexicalEditor: editor });
  document.body.append(el);
  /** What each paragraph holds, an emote in braces. */
  const read = (): string[] =>
    editor.state.root.children!.map((p) => p.children!.map((n) => (n.type === 'custom-emote' ? `{${n.text}}` : n.text)).join(''));
  return { editor, read };
}

afterEach(() => (document.body.innerHTML = ''));

describe('the write around the emotes drawn in Kick’s box', () => {
  it('puts each stretch of words in its place and keeps every emote', () => {
    const { read, editor } = box(paragraph(text('bonjour '), emote('A'), text(' tout '), text('le monde '), emote('B'), text(' salut')));
    expect(ecrireAutourDesEmotes(['hello ', ' everyone ', ' bye'], 'b')).toBe(true);
    expect(read()).toEqual(['hello {A} everyone {B} bye']);
    expect(editor.focus).toHaveBeenCalled();
  });

  it('writes words where the draft had none: before the first emote and after the last', () => {
    const { read } = box(paragraph(emote('A'), emote('B')));
    expect(ecrireAutourDesEmotes(['one ', ' two ', ' three'], 'b')).toBe(true);
    expect(read()).toEqual(['one {A} two {B} three']);
  });

  it('drops the old words of a stretch that gets none', () => {
    const { read } = box(paragraph(text('bonjour '), emote('A'), text(' salut')));
    expect(ecrireAutourDesEmotes(['hello ', ''], 'b')).toBe(true);
    expect(read()).toEqual(['hello {A}']);
  });

  it('does not keep a picked name beside the words that already say it', () => {
    const { read } = box(paragraph(text('merci '), { type: 'custom-mention', text: '@bob' }, { type: 'zeroWidth', text: '' }, emote('A')));
    expect(ecrireAutourDesEmotes(['thanks @bob ', ''], 'b')).toBe(true);
    expect(read()).toEqual(['thanks @bob {A}']);
  });

  it('keeps a node it does not know, such as a line break', () => {
    const { editor } = box(paragraph(text('un'), { type: 'linebreak' }, emote('A')));
    expect(ecrireAutourDesEmotes(['one ', ''], 'b')).toBe(true);
    expect(editor.state.root.children![0]!.children!.map((n) => n.type)).toEqual(['text', 'linebreak', 'custom-emote']);
  });

  it('leaves a box whose emotes are not the ones that were read', () => {
    const { editor, read } = box(paragraph(text('bonjour '), emote('A'), emote('B')));
    expect(ecrireAutourDesEmotes(['hello ', ''], 'b')).toBe(false);
    expect(editor.setEditorState).not.toHaveBeenCalled();
    expect(read()).toEqual(['bonjour {A}{B}']);
  });

  it('leaves a box whose mark was withdrawn, or is another write’s', () => {
    const { read } = box(paragraph(text('bonjour '), emote('A')));
    expect(ecrireAutourDesEmotes(['hello ', ''], 'older')).toBe(false);
    expect(read()).toEqual(['bonjour {A}']);
  });

  it('gives up where there is no editor', () => {
    expect(ecrireAutourDesEmotes(['hello'], 'b')).toBe(false);
  });
});
