import type {IdentityTokens, TokenTree} from './dtcg.ts';

export class UnsupportedTokenError extends Error {
  constructor(tokenPath: string, reason: string) {
    super(`Unsupported token at ${tokenPath}: ${reason}`);
    this.name = 'UnsupportedTokenError';
  }
}

type Leaf = {path: readonly string[]; dotted: string; type: string | undefined; value: unknown};
type Dimension = {value: number; unit: string};
type Layer = {
  color: {hex: string; alpha?: number};
  offsetX: Dimension;
  offsetY: Dimension;
  blur: Dimension;
  spread: Dimension;
};

const BASE_GROUPS = ['font', 'typography', 'space', 'radius', 'size'];
const SCHEME_GROUPS = ['color', 'shadow'];
const GROUP_TYPE: Readonly<Record<string, string>> = {
  color: 'color',
  shadow: 'shadow',
  font: 'fontFamily',
  typography: 'typography',
  space: 'dimension',
  radius: 'dimension',
  size: 'dimension',
};
const UNITS = new Set(['px', 'rem']);
const HEX = /^#[0-9a-fA-F]{6}$/;
const ALIAS = /^\{[^{}]*\}$/;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function collect(tree: TokenTree, groups: readonly string[]): Leaf[] {
  const leaves: Leaf[] = [];
  const walk = (node: Record<string, unknown>, trail: readonly string[], inherited: string | undefined) => {
    for (const [key, child] of Object.entries(node)) {
      if (key.startsWith('$') || !isRecord(child)) continue;
      const here = [...trail, key];
      if (trail.length === 0 && !groups.includes(key)) throw new UnsupportedTokenError(key, `unknown group ${key}`);
      const type = typeof child['$type'] === 'string' ? child['$type'] : inherited;
      if ('$value' in child) leaves.push({path: here, dotted: here.join('.'), type, value: child['$value']});
      else walk(child, here, type);
    }
  };
  walk(tree as Record<string, unknown>, [], undefined);
  return leaves;
}

function checkType(leaf: Leaf): void {
  if (typeof leaf.value === 'string' && ALIAS.test(leaf.value)) throw new UnsupportedTokenError(leaf.dotted, 'alias');
  if (leaf.type !== GROUP_TYPE[leaf.path[0]]) {
    throw new UnsupportedTokenError(leaf.dotted, `unknown type ${leaf.type ?? 'none'}`);
  }
}

function dimension(leaf: Leaf, value: unknown): string {
  if (!isRecord(value) || typeof value['value'] !== 'number') {
    throw new UnsupportedTokenError(leaf.dotted, 'malformed dimension');
  }
  const unit = String(value['unit']);
  if (!UNITS.has(unit)) throw new UnsupportedTokenError(leaf.dotted, `unit ${unit}`);
  return `${value['value']}${unit}`;
}

function hexOf(leaf: Leaf, value: unknown): string {
  if (!isRecord(value) || typeof value['hex'] !== 'string' || !HEX.test(value['hex'])) {
    throw new UnsupportedTokenError(leaf.dotted, 'no hex');
  }
  return value['hex'];
}

function shadow(leaf: Leaf): string {
  if (!Array.isArray(leaf.value)) throw new UnsupportedTokenError(leaf.dotted, 'malformed shadow');
  return leaf.value
    .map((layer: unknown) => {
      if (!isRecord(layer) || !isRecord(layer['color']))
        throw new UnsupportedTokenError(leaf.dotted, 'malformed shadow');
      const {color, offsetX, offsetY, blur, spread} = layer as Layer;
      const hex = hexOf(leaf, color);
      const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
      const alpha = color.alpha ?? 1;
      const lengths = [offsetX, offsetY, blur, spread].map((d) => dimension(leaf, d));
      return `${lengths.join(' ')} rgb(${r} ${g} ${b} / ${alpha})`;
    })
    .join(', ');
}

function fontFamily(leaf: Leaf, value: unknown): string {
  if (!Array.isArray(value) || !value.every((name) => typeof name === 'string')) {
    throw new UnsupportedTokenError(leaf.dotted, 'malformed fontFamily');
  }
  return value.map((name: string) => (/\s/.test(name) ? `"${name}"` : name)).join(', ');
}

function nameWithin(leaf: Leaf, skip: number): string {
  return leaf.path.slice(skip).join('-');
}

function declaration(leaf: Leaf): string {
  checkType(leaf);
  const [group] = leaf.path;
  switch (group) {
    case 'color':
      return `--zm-${nameWithin(leaf, 1)}: ${hexOf(leaf, leaf.value)};`;
    case 'shadow':
      return `--zm-shadow-${nameWithin(leaf, 1)}: ${shadow(leaf)};`;
    case 'font':
      if (leaf.path[1] !== 'family') throw new UnsupportedTokenError(leaf.dotted, `unknown group font.${leaf.path[1]}`);
      return `--zm-font-${nameWithin(leaf, 2)}: ${fontFamily(leaf, leaf.value)};`;
    case 'space':
      return `--zm-space-${nameWithin(leaf, 1)}: ${dimension(leaf, leaf.value)};`;
    case 'radius':
      return `--zm-radius-${nameWithin(leaf, 1)}: ${dimension(leaf, leaf.value)};`;
    default:
      return `--zm-${nameWithin(leaf, 1)}: ${dimension(leaf, leaf.value)};`;
  }
}

function typeClass(leaf: Leaf, families: ReadonlyMap<string, string>): string {
  checkType(leaf);
  const style = leaf.value;
  if (!isRecord(style) || typeof style['fontWeight'] !== 'number' || typeof style['lineHeight'] !== 'number') {
    throw new UnsupportedTokenError(leaf.dotted, 'malformed typography');
  }
  const literal = fontFamily(leaf, style['fontFamily']);
  const named = families.get(JSON.stringify(style['fontFamily']));
  const lines = [
    `font-family: ${named ? `var(--zm-font-${named})` : literal};`,
    `font-size: ${dimension(leaf, style['fontSize'])};`,
    `font-weight: ${style['fontWeight']};`,
    `letter-spacing: ${dimension(leaf, style['letterSpacing'])};`,
    `line-height: ${style['lineHeight']};`,
  ];
  return `.zm-type-${nameWithin(leaf, 1)} {\n${lines.map((line) => `  ${line}`).join('\n')}\n}`;
}

function indented(lines: readonly string[], depth: number): string {
  return lines.map((line) => `${'  '.repeat(depth)}${line}`).join('\n');
}

export function tokensToCss(tokens: IdentityTokens): string {
  const base = collect(tokens.base, BASE_GROUPS);
  const light = collect(tokens.schemes.light, SCHEME_GROUPS);
  const dark = collect(tokens.schemes.dark, SCHEME_GROUPS);
  const families = new Map(
    base
      .filter((leaf) => leaf.path[0] === 'font')
      .map((leaf) => [JSON.stringify(leaf.value), nameWithin(leaf, 2)] as const)
  );
  const baseDeclarations = base.filter((leaf) => leaf.path[0] !== 'typography').map(declaration);
  const root = ['color-scheme: light dark;', ...baseDeclarations, ...light.map(declaration)];
  const darkRoot = dark.map(declaration);
  const classes = base.filter((leaf) => leaf.path[0] === 'typography').map((leaf) => typeClass(leaf, families));
  return (
    [
      `:root {\n${indented(root, 1)}\n}`,
      `@media (prefers-color-scheme: dark) {\n  :root {\n${indented(darkRoot, 2)}\n  }\n}`,
      ...classes,
    ].join('\n\n') + '\n'
  );
}
