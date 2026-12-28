import type {SyntaxKind} from './code-block.tsx';

export type SyntaxToken = {kind?: SyntaxKind; text: string};

const KEYWORDS: ReadonlySet<string> = new Set([
  'abstract',
  'assert',
  'boolean',
  'break',
  'byte',
  'case',
  'catch',
  'char',
  'class',
  'const',
  'continue',
  'default',
  'do',
  'double',
  'else',
  'enum',
  'extends',
  'final',
  'finally',
  'float',
  'for',
  'goto',
  'if',
  'implements',
  'import',
  'instanceof',
  'int',
  'interface',
  'long',
  'native',
  'new',
  'package',
  'private',
  'protected',
  'public',
  'return',
  'short',
  'static',
  'strictfp',
  'super',
  'switch',
  'synchronized',
  'this',
  'throw',
  'throws',
  'transient',
  'try',
  'void',
  'volatile',
  'while',
  'true',
  'false',
  'null',
  'var',
  'record',
  'sealed',
  'permits',
  'yield',
]);

const IDENTIFIER = /[A-Za-z_$][A-Za-z0-9_$]*/y;
const NUMBER = /0[xX][0-9a-fA-F_]+[lL]?|0[bB][01_]+[lL]?|(?:\d[\d_]*\.?[\d_]*|\.\d[\d_]*)(?:[eE][+-]?\d+)?[lLfFdD]?/y;
const DIGIT = /[0-9]/;
const UPPER_START = /^[A-Z]/;
const LOWER_LETTER = /[a-z]/;

function endOfMarker(source: string, marker: string, from: number): number {
  const index = source.indexOf(marker, from);
  return index < 0 ? source.length : index + marker.length;
}

function endOfLine(source: string, from: number): number {
  const index = source.indexOf('\n', from);
  return index < 0 ? source.length : index;
}

function endOfQuoted(source: string, quote: string, start: number): number {
  let index = start + 1;
  while (index < source.length) {
    const char = source[index];
    if (char === '\\') index += 2;
    else if (char === quote) return index + 1;
    else if (char === '\n') return index;
    else index += 1;
  }
  return source.length;
}

function matchAt(pattern: RegExp, source: string, at: number): string | undefined {
  pattern.lastIndex = at;
  return pattern.exec(source)?.[0];
}

function isNumberStart(source: string, at: number): boolean {
  return DIGIT.test(source[at]) || (source[at] === '.' && DIGIT.test(source[at + 1] ?? ''));
}

function identifierKind(word: string): SyntaxKind | undefined {
  if (KEYWORDS.has(word)) return 'keyword';
  return UPPER_START.test(word) && LOWER_LETTER.test(word) ? 'type' : undefined;
}

function coloured(source: string, at: number): SyntaxToken | undefined {
  const rest = source.startsWith.bind(source);
  if (rest('//', at)) return {kind: 'comment', text: source.slice(at, endOfLine(source, at))};
  if (rest('/*', at)) return {kind: 'comment', text: source.slice(at, endOfMarker(source, '*/', at + 2))};
  if (rest('"""', at)) return {kind: 'string', text: source.slice(at, endOfMarker(source, '"""', at + 3))};
  if (source[at] === '"' || source[at] === "'") {
    return {kind: 'string', text: source.slice(at, endOfQuoted(source, source[at], at))};
  }
  if (isNumberStart(source, at)) {
    const text = matchAt(NUMBER, source, at);
    if (text) return {kind: 'number', text};
  }
  const word = matchAt(IDENTIFIER, source, at);
  if (word) return {kind: identifierKind(word), text: word};
  return undefined;
}

export function tokeniseJava(source: string): readonly SyntaxToken[] {
  const tokens: SyntaxToken[] = [];
  let plain = '';
  let at = 0;
  while (at < source.length) {
    const token = coloured(source, at) ?? {text: source[at]};
    at += token.text.length;
    if (token.kind) {
      if (plain) tokens.push({text: plain});
      plain = '';
      tokens.push(token);
    } else {
      plain += token.text;
    }
  }
  if (plain) tokens.push({text: plain});
  return tokens;
}
