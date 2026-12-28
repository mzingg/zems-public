import type {CSSProperties} from 'react';

export const FREE_LIBRARY_COLOURS = ['fuchsia', 'cyan', 'leaf', 'pink'] as const;

const SUFFIXES = ['', '-muted', '-ink'] as const;

export class MissingLibraryColourError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MissingLibraryColourError';
  }
}

/** Inline custom properties for the rail of a library's pages; they only reference identity tokens. */
export function railColours(library: string): CSSProperties {
  return {
    '--site-nav-ink': `var(--zm-lib-${library}-ink)`,
    '--site-nav-fill': `var(--zm-lib-${library}-tint, var(--zm-lib-${library}-muted))`,
    '--site-nav-rule': `var(--zm-lib-${library})`,
  } as CSSProperties;
}

/** Inline custom properties for a library's stripe, badge and chips. */
export function cardColours(library: string): CSSProperties {
  return {
    '--site-lib': `var(--zm-lib-${library})`,
    '--site-lib-muted': `var(--zm-lib-${library}-muted)`,
    '--site-lib-ink': `var(--zm-lib-${library}-ink)`,
  } as CSSProperties;
}

function hasColours(library: string, colourTokens: ReadonlySet<string>): boolean {
  return SUFFIXES.every((suffix) => colourTokens.has(`lib-${library}${suffix}`));
}

/**
 * Checks that every library owns its colour tokens.
 *
 * @throws MissingLibraryColourError for the first library without lib-<library>, -muted and -ink colour tokens
 */
export function checkLibraryColours(libraries: readonly string[], colourTokens: ReadonlySet<string>): void {
  const library = libraries.find((name) => !hasColours(name, colourTokens));
  if (library === undefined) return;
  const free = FREE_LIBRARY_COLOURS.find((colour) => colourTokens.has(`lib-${colour}`));
  const head = `Library '${library}' has no colour token of its own (color.lib-${library}, -muted, -ink): `;
  throw new MissingLibraryColourError(
    free === undefined
      ? `${head}no free library colour is left in 40_design/zems_identity`
      : `${head}give it the next free colour, lib-${free}, renamed to lib-${library} in 40_design/zems_identity`
  );
}
