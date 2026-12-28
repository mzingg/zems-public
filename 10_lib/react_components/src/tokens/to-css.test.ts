import {describe, expect, it} from 'vitest';
import {readIdentityTokens} from './dtcg.ts';
import type {IdentityTokens} from './dtcg.ts';
import {tokensToCss, UnsupportedTokenError} from './to-css.ts';

type Dimension = {value: number; unit: string};
type TypographyValue = {
  fontFamily: string[];
  fontSize: Dimension;
  fontWeight: number;
  letterSpacing: Dimension;
  lineHeight: number;
};
type Node = {[key: string]: Node} & {$value?: unknown};

const TOKENS = readIdentityTokens();
const CSS = tokensToCss(TOKENS);
const MEDIA_START = CSS.indexOf('@media (prefers-color-scheme: dark)');
const LIGHT_PART = CSS.slice(0, MEDIA_START);
const DARK_PART = CSS.slice(MEDIA_START, CSS.indexOf('.zm-type-'));

function leaves(group: unknown): [string, Node][] {
  return Object.entries(group as Record<string, Node>).filter(
    ([key, node]) => !key.startsWith('$') && '$value' in node
  );
}

function dimension(d: Dimension): string {
  return `${d.value}${d.unit}`;
}

type ShadowLayer = {
  color: {components: number[]; alpha: number; hex: string};
  offsetX: Dimension;
  offsetY: Dimension;
  blur: Dimension;
  spread: Dimension;
};

function displaySize(): Dimension {
  const display = (TOKENS.base['typography'] as Node)['display'];
  return (display.$value as TypographyValue).fontSize;
}

function familyList(names: string[]): string {
  return names.map((n) => (n.includes(' ') ? `"${n}"` : n)).join(', ');
}

function shadowLayer(layer: ShadowLayer): string {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(layer.color.hex.slice(i, i + 2), 16));
  const lengths = [layer.offsetX, layer.offsetY, layer.blur, layer.spread].map(dimension).join(' ');
  return `${lengths} rgb(${r} ${g} ${b} / ${layer.color.alpha})`;
}

function collapse(text: string): string {
  return text.replace(/\s+/g, ' ');
}

function typeClassBody(name: string): string {
  const match = new RegExp(`\\.zm-type-${name}\\s*\\{([^}]*)\\}`).exec(CSS);
  if (!match) throw new Error(`no .zm-type-${name} class`);
  return collapse(match[1]);
}

function tokenError(tokens: IdentityTokens): UnsupportedTokenError {
  try {
    tokensToCss(tokens);
  } catch (e) {
    if (e instanceof UnsupportedTokenError) return e;
    throw e;
  }
  throw new Error('expected UnsupportedTokenError');
}

const BLACK = {$value: {colorSpace: 'srgb', components: [0, 0, 0], hex: '#000000'}};
const SCHEME = {color: {$type: 'color', ink: BLACK}};

function fixture(base: object, scheme: object = SCHEME): IdentityTokens {
  return {base: base as Node, schemes: {light: scheme as Node, dark: scheme as Node}};
}

describe('tokensToCss on the real identity', () => {
  it('declares the light colours inside :root and the dark colours inside the dark media block', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const part = scheme === 'light' ? LIGHT_PART : DARK_PART;
      for (const [name, token] of leaves(TOKENS.schemes[scheme]['color'])) {
        const hex = (token.$value as {hex: string}).hex;
        expect(collapse(part)).toContain(`--zm-${name}: ${hex};`);
      }
    }
  });

  it('puts --zm-accent in the light value in :root and the dark value in the media block', () => {
    const light = (TOKENS.schemes.light['color'] as Node)['accent'].$value as {hex: string};
    const dark = (TOKENS.schemes.dark['color'] as Node)['accent'].$value as {hex: string};
    expect(collapse(LIGHT_PART)).toContain(`--zm-accent: ${light.hex};`);
    expect(collapse(DARK_PART)).toContain(`--zm-accent: ${dark.hex};`);
    expect(light.hex).not.toBe(dark.hex);
  });

  it('declares colour-scheme light dark and the media query', () => {
    expect(collapse(LIGHT_PART)).toContain('color-scheme: light dark;');
    expect(LIGHT_PART).toContain(':root');
    expect(MEDIA_START).toBeGreaterThan(0);
  });

  it('prints every base size, space and radius as value and unit', () => {
    for (const [name, token] of leaves(TOKENS.base['size'])) {
      expect(collapse(LIGHT_PART)).toContain(`--zm-${name}: ${dimension(token.$value as Dimension)};`);
    }
    for (const [name, token] of leaves(TOKENS.base['space'])) {
      expect(collapse(LIGHT_PART)).toContain(`--zm-space-${name}: ${dimension(token.$value as Dimension)};`);
    }
    for (const [name, token] of leaves(TOKENS.base['radius'])) {
      expect(collapse(LIGHT_PART)).toContain(`--zm-radius-${name}: ${dimension(token.$value as Dimension)};`);
    }
  });

  it('prints every font family token as a comma list', () => {
    for (const [name, token] of leaves((TOKENS.base['font'] as Node)['family'])) {
      expect(collapse(LIGHT_PART)).toContain(`--zm-font-${name}: ${familyList(token.$value as string[])};`);
    }
  });

  it('prints every shadow token of each scheme as its layers', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const part = scheme === 'light' ? LIGHT_PART : DARK_PART;
      for (const [name, token] of leaves(TOKENS.schemes[scheme]['shadow'])) {
        const layers = (token.$value as ShadowLayer[]).map(shadowLayer).join(', ');
        expect(collapse(part)).toContain(`--zm-shadow-${name}: ${layers};`);
      }
    }
  });

  it('declares every shadow of both schemes', () => {
    for (const scheme of ['light', 'dark'] as const) {
      const part = scheme === 'light' ? LIGHT_PART : DARK_PART;
      for (const [name] of leaves(TOKENS.schemes[scheme]['shadow'])) {
        expect(part).toContain(`--zm-shadow-${name}:`);
      }
    }
  });

  it('emits one type class per typography token with the five declarations', () => {
    const families = leaves((TOKENS.base['font'] as Node)['family']);
    for (const [name, token] of leaves(TOKENS.base['typography'])) {
      const v = token.$value as TypographyValue;
      const named = families.find(([, f]) => JSON.stringify(f.$value) === JSON.stringify(v.fontFamily));
      const family = named ? `var(--zm-font-${named[0]})` : null;
      const body = typeClassBody(name);
      if (family) expect(body).toContain(`font-family: ${family};`);
      expect(body).toContain(`font-size: ${dimension(v.fontSize)};`);
      expect(body).toContain(`font-weight: ${v.fontWeight};`);
      expect(body).toContain(`letter-spacing: ${dimension(v.letterSpacing)};`);
      expect(body).toContain(`line-height: ${v.lineHeight};`);
    }
  });

  it('gives .zm-type-ui its family as var(--zm-font-sans)', () => {
    expect(typeClassBody('ui')).toContain('font-family: var(--zm-font-sans);');
  });

  it('prints display at its fixed upper bound with no clamp and emits --zm-display-min', () => {
    expect(typeClassBody('display')).toContain(`font-size: ${dimension(displaySize())};`);
    expect(CSS).not.toContain('clamp(');
    expect(collapse(LIGHT_PART)).toContain('--zm-display-min:');
  });
});

describe('tokensToCss on fixture trees', () => {
  it('names the token path and reason for an alias', () => {
    const error = tokenError(fixture({space: {$type: 'dimension', '1': {$value: '{space.2}'}}}));
    expect(error.name).toBe('UnsupportedTokenError');
    expect(error.message).toBe('Unsupported token at space.1: alias');
  });

  it('names an unknown token type', () => {
    const error = tokenError(fixture({size: {$type: 'duration', slow: {$value: {value: 1, unit: 's'}}}}));
    expect(error.message).toBe('Unsupported token at size.slow: unknown type duration');
  });

  it('names a colour without hex', () => {
    const scheme = {color: {$type: 'color', ink: {$value: {colorSpace: 'srgb', components: [0, 0, 0]}}}};
    const error = tokenError(fixture({}, scheme));
    expect(error.message).toBe('Unsupported token at color.ink: no hex');
  });

  it('names an unsupported unit', () => {
    const error = tokenError(fixture({space: {$type: 'dimension', '1': {$value: {value: 4, unit: 'em'}}}}));
    expect(error.message).toBe('Unsupported token at space.1: unit em');
  });

  it('quotes a font name with a space and leaves generic keywords bare', () => {
    const base = {font: {family: {$type: 'fontFamily', code: {$value: ['Fira Code', 'monospace']}}}};
    expect(collapse(tokensToCss(fixture(base)))).toContain('--zm-font-code: "Fira Code", monospace;');
  });

  it('computes the shadow colour from hex and alpha', () => {
    const layer = {
      color: {colorSpace: 'srgb', components: [0.0627, 0.1255, 0.1882], alpha: 0.5, hex: '#102030'},
      offsetX: {value: 1, unit: 'px'},
      offsetY: {value: 2, unit: 'px'},
      blur: {value: 3, unit: 'px'},
      spread: {value: 0, unit: 'px'},
    };
    const scheme = {...SCHEME, shadow: {$type: 'shadow', lift: {$value: [layer]}}};
    expect(collapse(tokensToCss(fixture({}, scheme)))).toContain(
      '--zm-shadow-lift: 1px 2px 3px 0px rgb(16 32 48 / 0.5);'
    );
  });

  it('refuses a group the mapping does not name', () => {
    const error = tokenError(fixture({motion: {$type: 'dimension', slow: {$value: {value: 1, unit: 'px'}}}}));
    expect(error.message).toBe('Unsupported token at motion: unknown group motion');
  });

  it('is an Error subclass', () => {
    expect(tokenError(fixture({space: {$type: 'dimension', '1': {$value: '{x}'}}}))).toBeInstanceOf(Error);
  });
});
