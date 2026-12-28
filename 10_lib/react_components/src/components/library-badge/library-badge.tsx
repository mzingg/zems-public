import {classNames} from '../class-names.ts';

export type LibraryColour = 'value' | 'tree' | 'fuchsia' | 'cyan' | 'leaf' | 'pink';
export type LibraryBadgeProps = {glyph: string; colour?: LibraryColour; variant?: 'badge' | 'chip'};

export function LibraryBadge({glyph, colour = 'value', variant = 'badge'}: LibraryBadgeProps) {
  const base = variant === 'chip' ? 'zm-chip' : 'zm-badge';
  const type = variant === 'chip' ? 'zm-type-chip-glyph' : 'zm-type-badge-glyph';
  return (
    <span className={classNames(base, colour !== 'value' && `${base}--${colour}`, type)} aria-hidden="true">
      {glyph}
    </span>
  );
}
