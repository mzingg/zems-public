import {describe, expect, it} from 'vitest';
import {tokeniseJava} from './java-syntax.ts';
import type {SyntaxToken} from './java-syntax.ts';

function plain(text: string): SyntaxToken {
  return {text};
}

describe('tokeniseJava', () => {
  it('returns no tokens for the empty string', () => {
    expect(tokeniseJava('')).toEqual([]);
  });

  it.each(['ALL_CAPS', 'MAX_VALUE'])('leaves %s uncoloured because it has no lower-case letter', (source) => {
    expect(tokeniseJava(source)).toEqual([plain(source)]);
  });

  it('colours an annotation name as a type and leaves the at sign plain', () => {
    expect(tokeniseJava('@Override')).toEqual([plain('@'), {kind: 'type', text: 'Override'}]);
  });

  it('colours number forms: hex with underscores and suffix, underscored decimal, exponent, leading dot', () => {
    expect(tokeniseJava('x1 = 0x1F_FFL + 1_000 + 3.5e-2f + .5')).toEqual([
      plain('x1 = '),
      {kind: 'number', text: '0x1F_FFL'},
      plain(' + '),
      {kind: 'number', text: '1_000'},
      plain(' + '),
      {kind: 'number', text: '3.5e-2f'},
      plain(' + '),
      {kind: 'number', text: '.5'},
    ]);
  });

  it('colours string and character literals and honours the escaped quote', () => {
    expect(tokeniseJava('"a\\"b" + \'c\'')).toEqual([
      {kind: 'string', text: '"a\\"b"'},
      plain(' + '),
      {kind: 'string', text: "'c'"},
    ]);
  });

  it('ends an unterminated string at the line end', () => {
    expect(tokeniseJava('"open\nint')).toEqual([
      {kind: 'string', text: '"open'},
      plain('\n'),
      {kind: 'keyword', text: 'int'},
    ]);
  });

  it('keeps a text block across lines as one string token', () => {
    const source = '"""\n  text\n"""';
    expect(tokeniseJava(source)).toEqual([{kind: 'string', text: source}]);
  });

  it('ends a block comment at the closing marker', () => {
    expect(tokeniseJava('/* a\n b */ int')).toEqual([
      {kind: 'comment', text: '/* a\n b */'},
      plain(' '),
      {kind: 'keyword', text: 'int'},
    ]);
  });

  it('ends an unterminated block comment at the end of input', () => {
    expect(tokeniseJava('/* open\nint')).toEqual([{kind: 'comment', text: '/* open\nint'}]);
  });

  it('ends a line comment before the newline, or at the end of input', () => {
    expect(tokeniseJava('// tail')).toEqual([{kind: 'comment', text: '// tail'}]);
    expect(tokeniseJava('// a\nint')).toEqual([
      {kind: 'comment', text: '// a'},
      plain('\n'),
      {kind: 'keyword', text: 'int'},
    ]);
  });

  it('does not colour when, and colours sealed inside non-sealed', () => {
    expect(tokeniseJava('when')).toEqual([plain('when')]);
    expect(tokeniseJava('non-sealed')).toEqual([plain('non-'), {kind: 'keyword', text: 'sealed'}]);
  });

  it.each([
    'abstract',
    'while',
    'const',
    'goto',
    'true',
    'false',
    'null',
    'var',
    'record',
    'sealed',
    'permits',
    'yield',
  ])('colours %s as a keyword', (word) => {
    expect(tokeniseJava(word)).toEqual([{kind: 'keyword', text: word}]);
  });

  it('colours a capitalised word with a lower-case letter as a type and a lower-case word not at all', () => {
    expect(tokeniseJava('String name')).toEqual([{kind: 'type', text: 'String'}, plain(' name')]);
  });

  it('merges adjacent uncoloured text into one token', () => {
    expect(tokeniseJava('a.b(c);')).toEqual([plain('a.b(c);')]);
  });

  it('gives tokens whose texts join back to the source', () => {
    const source = 'record P(int x) { /* c */ String s = "q"; // t\n}';
    expect(
      tokeniseJava(source)
        .map((t) => t.text)
        .join('')
    ).toBe(source);
  });
});
