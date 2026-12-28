import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {JumpCard} from './jump-card.tsx';

describe('JumpCard', () => {
  it('renders the default variant as a card anchor with an aria-hidden down arrow', () => {
    const {container} = render(<JumpCard href="#install" title="Install" description="Add the dependency." />);
    const a = container.firstElementChild;
    expect(a?.tagName).toBe('A');
    expect(a?.className.split(' ')).toEqual(['zm-card', 'zm-jump']);
    expect(a?.getAttribute('href')).toBe('#install');
    const title = a?.querySelector('.zm-jump__title');
    expect(title?.className.split(' ')).toEqual(['zm-card__title', 'zm-type-item-title', 'zm-jump__title']);
    expect(title?.firstChild?.textContent).toBe('Install');
    const arrow = title?.querySelector('.zm-jump__arrow');
    expect(arrow?.getAttribute('aria-hidden')).toBe('true');
    expect(arrow?.textContent).toBe('↓');
    const desc = a?.querySelector('.zm-jump__desc');
    expect(desc?.className.split(' ')).toEqual(['zm-card__body', 'zm-type-body-sm', 'zm-jump__desc']);
    expect(desc?.textContent).toBe('Add the dependency.');
  });

  it('renders the caution variant as a callout anchor with the warning icon', () => {
    const {container} = render(
      <JumpCard href="#limits" title="Known limits" description="Read before use." variant="caution" />
    );
    const a = container.firstElementChild;
    expect(a?.tagName).toBe('A');
    expect(a?.className.split(' ')).toEqual(['zm-callout', 'zm-callout--caution', 'zm-jump', 'zm-jump--caution']);
    expect(a?.getAttribute('href')).toBe('#limits');
    expect(a?.classList.contains('zm-card')).toBe(false);
    const lead = a?.querySelector(':scope > .zm-jump__lead');
    const icon = lead?.querySelector('svg.zm-callout__icon');
    expect(icon?.getAttribute('aria-hidden')).toBe('true');
    const title = lead?.querySelector('.zm-callout__title');
    expect(title?.className.split(' ')).toEqual(['zm-callout__title', 'zm-type-ui-strong']);
    expect(title?.textContent).toBe('Known limits');
    const desc = lead?.querySelector('.zm-callout__body');
    expect(desc?.className.split(' ')).toEqual(['zm-callout__body', 'zm-type-body-sm', 'zm-jump__desc']);
    expect(desc?.textContent).toBe('Read before use.');
    const arrow = a?.querySelector(':scope > .zm-jump__arrow');
    expect(arrow?.getAttribute('aria-hidden')).toBe('true');
    expect(arrow?.textContent).toBe('↓');
  });
});
