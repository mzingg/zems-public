import {describe, expect, it} from 'vitest';
import {checkLibraryColours, FREE_LIBRARY_COLOURS, MissingLibraryColourError, railColours} from '@/app/library-colours';

function tokens(...libraries: string[]): ReadonlySet<string> {
  return new Set(libraries.flatMap((lib) => [`lib-${lib}`, `lib-${lib}-muted`, `lib-${lib}-ink`]));
}

const NOT_FREE_VALUE = (lib: string, free: string) =>
  `Library '${lib}' has no colour token of its own (color.lib-${lib}, -muted, -ink): give it the next free colour, ` +
  `lib-${free}, renamed to lib-${lib} in 40_design/zems_identity`;

const NO_FREE_LEFT = (lib: string) =>
  `Library '${lib}' has no colour token of its own (color.lib-${lib}, -muted, -ink): ` +
  'no free library colour is left in 40_design/zems_identity';

describe('FREE_LIBRARY_COLOURS', () => {
  it('lists the four free colours in order', () => {
    expect([...FREE_LIBRARY_COLOURS]).toEqual(['fuchsia', 'cyan', 'leaf', 'pink']);
  });
});

describe('checkLibraryColours', () => {
  it('passes a library whose colour, muted and ink tokens exist, with or without a tint', () => {
    const all = new Set([...tokens('value', 'tree'), 'lib-value-tint']);

    expect(() => checkLibraryColours(['value', 'tree'], all)).not.toThrow();
  });

  it('passes with no libraries', () => {
    expect(() => checkLibraryColours([], new Set())).not.toThrow();
  });

  it('throws naming the library and the first free colour', () => {
    const all = new Set([...tokens('value', 'tree', 'fuchsia', 'cyan', 'leaf', 'pink')]);

    expect(() => checkLibraryColours(['value', 'alpha'], all)).toThrow(MissingLibraryColourError);
    expect(() => checkLibraryColours(['value', 'alpha'], all)).toThrow(NOT_FREE_VALUE('alpha', 'fuchsia'));
  });

  it('offers the next free colour whose token still exists', () => {
    const all = new Set([...tokens('value', 'cyan', 'leaf', 'pink')]);

    expect(() => checkLibraryColours(['alpha'], all)).toThrow(NOT_FREE_VALUE('alpha', 'cyan'));
  });

  it('names the no-free-colour message when every free colour is taken', () => {
    expect(() => checkLibraryColours(['alpha'], tokens('value'))).toThrow(MissingLibraryColourError);
    expect(() => checkLibraryColours(['alpha'], tokens('value'))).toThrow(NO_FREE_LEFT('alpha'));
  });

  it('throws for a library that lacks its ink token', () => {
    const all = new Set(['lib-beta', 'lib-beta-muted', 'lib-fuchsia', 'lib-fuchsia-muted', 'lib-fuchsia-ink']);

    expect(() => checkLibraryColours(['beta'], all)).toThrow(NOT_FREE_VALUE('beta', 'fuchsia'));
  });

  it('throws for a library that lacks its muted token', () => {
    const all = new Set(['lib-beta', 'lib-beta-ink', 'lib-fuchsia']);

    expect(() => checkLibraryColours(['beta'], all)).toThrow(NOT_FREE_VALUE('beta', 'fuchsia'));
  });

  it('reports the first library without colours', () => {
    const all = new Set([...tokens('value', 'fuchsia')]);

    expect(() => checkLibraryColours(['value', 'alpha', 'beta'], all)).toThrow(NOT_FREE_VALUE('alpha', 'fuchsia'));
  });
});

describe('railColours', () => {
  it('references the identity tokens of the library, with the muted colour as the fill fallback', () => {
    expect(railColours('value')).toEqual({
      '--site-nav-ink': 'var(--zm-lib-value-ink)',
      '--site-nav-fill': 'var(--zm-lib-value-tint, var(--zm-lib-value-muted))',
      '--site-nav-rule': 'var(--zm-lib-value)',
    });
  });
});
