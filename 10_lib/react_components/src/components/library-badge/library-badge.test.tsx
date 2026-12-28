import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {LibraryBadge} from './library-badge.tsx';

describe('LibraryBadge', () => {
  it('renders the default badge as an aria-hidden span with the value colour', () => {
    const {container} = render(<LibraryBadge glyph="V" />);
    const el = container.firstElementChild;
    expect(el?.tagName).toBe('SPAN');
    expect(el?.className.split(' ')).toEqual(['zm-badge', 'zm-type-badge-glyph']);
    expect(el?.getAttribute('aria-hidden')).toBe('true');
    expect(el?.textContent).toBe('V');
  });

  it('adds the colour modifier for a colour other than value', () => {
    const {container} = render(<LibraryBadge glyph="T" colour="tree" />);
    expect(container.firstElementChild?.className.split(' ')).toEqual([
      'zm-badge',
      'zm-badge--tree',
      'zm-type-badge-glyph',
    ]);
  });

  it('renders the chip variant with its own classes and aria-hidden', () => {
    const {container} = render(<LibraryBadge glyph="vi" variant="chip" />);
    const el = container.firstElementChild;
    expect(el?.className.split(' ')).toEqual(['zm-chip', 'zm-type-chip-glyph']);
    expect(el?.getAttribute('aria-hidden')).toBe('true');
    expect(el?.textContent).toBe('vi');
  });

  it.each(['value', 'tree', 'fuchsia', 'cyan', 'leaf', 'pink'] as const)('renders the %s chip colour', (colour) => {
    const {container} = render(<LibraryBadge glyph="x" colour={colour} variant="chip" />);
    const expected =
      colour === 'value' ? ['zm-chip', 'zm-type-chip-glyph'] : ['zm-chip', 'zm-chip--' + colour, 'zm-type-chip-glyph'];
    expect(container.firstElementChild?.className.split(' ')).toEqual(expected);
  });
});
