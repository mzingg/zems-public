import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {PageLinks} from './page-links.tsx';

describe('PageLinks', () => {
  it('renders nothing without a previous or next link', () => {
    const {container} = render(<PageLinks />);
    expect(container.innerHTML).toBe('');
  });

  it('renders both links in a labelled navigation', () => {
    render(<PageLinks previous={{href: '/a', title: 'Alpha'}} next={{href: '/c', title: 'Gamma'}} />);
    const nav = screen.getByRole('navigation', {name: 'Pages'});
    expect(nav.className).toBe('zm-pagelinks');
    const prev = nav.querySelector('a.zm-pagelinks__prev');
    const next = nav.querySelector('a.zm-pagelinks__next');
    expect(prev?.getAttribute('href')).toBe('/a');
    expect(prev?.getAttribute('rel')).toBe('prev');
    expect(next?.getAttribute('href')).toBe('/c');
    expect(next?.getAttribute('rel')).toBe('next');
  });

  it('shows the direction label and the title in their spans', () => {
    const {container} = render(
      <PageLinks previous={{href: '/a', title: 'Alpha'}} next={{href: '/c', title: 'Gamma'}} />
    );
    const prevLabel = container.querySelector('.zm-pagelinks__prev .zm-pagelinks__label');
    expect(prevLabel?.className.split(' ')).toEqual(['zm-pagelinks__label', 'zm-type-eyebrow']);
    expect(prevLabel?.textContent).toContain('Previous');
    expect(container.querySelector('.zm-pagelinks__next .zm-pagelinks__label')?.textContent).toContain('Next');
    const title = container.querySelector('.zm-pagelinks__prev .zm-pagelinks__title');
    expect(title?.className.split(' ')).toEqual(['zm-pagelinks__title', 'zm-type-ui-strong']);
    expect(title?.textContent).toBe('Alpha');
  });

  it('hides the arrow glyph from assistive technology', () => {
    const {container} = render(<PageLinks next={{href: '/c', title: 'Gamma'}} />);
    expect(container.querySelector('.zm-pagelinks__label [aria-hidden="true"]')).not.toBeNull();
  });

  it('renders a single next link when only next is given', () => {
    const {container} = render(<PageLinks next={{href: '/c', title: 'Gamma'}} />);
    expect(container.querySelectorAll('a')).toHaveLength(1);
    expect(container.querySelector('a.zm-pagelinks__next')).not.toBeNull();
    expect(container.querySelector('a.zm-pagelinks__prev')).toBeNull();
  });

  it('accepts a custom label', () => {
    render(<PageLinks previous={{href: '/a', title: 'Alpha'}} label="Seiten" />);
    expect(screen.getByRole('navigation', {name: 'Seiten'})).not.toBeNull();
  });
});
