import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SectionLabel} from './section-label.tsx';

describe('SectionLabel', () => {
  it('renders a paragraph with the eyebrow classes by default', () => {
    const {container} = render(<SectionLabel>Libraries</SectionLabel>);
    const el = container.firstElementChild;
    expect(el?.tagName).toBe('P');
    expect(el?.className.split(' ')).toEqual(['zm-eyebrow', 'zm-type-eyebrow']);
    expect(el?.textContent).toBe('Libraries');
  });

  it.each(['h2', 'h3', 'h4', 'p'] as const)('renders as %s', (as) => {
    const {container} = render(<SectionLabel as={as}>X</SectionLabel>);
    expect(container.firstElementChild?.tagName).toBe(as.toUpperCase());
  });

  it('appends className after the type class', () => {
    const {container} = render(<SectionLabel className="extra">X</SectionLabel>);
    expect(container.firstElementChild?.className.split(' ')).toEqual(['zm-eyebrow', 'zm-type-eyebrow', 'extra']);
  });

  it('uses the small type class for the small size', () => {
    const {container} = render(<SectionLabel size="small">X</SectionLabel>);
    expect(container.firstElementChild?.className.split(' ')).toEqual(['zm-eyebrow', 'zm-type-eyebrow-sm']);
  });
});
