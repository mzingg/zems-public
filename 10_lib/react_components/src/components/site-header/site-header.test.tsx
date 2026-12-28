import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import ZEMS_MARK from 'virtual:zems-mark';
import {SiteHeader} from './site-header.tsx';

describe('SiteHeader', () => {
  it('renders a header with a brand link home holding the mark and the name', () => {
    const {container} = render(<SiteHeader />);
    const header = container.firstElementChild;
    expect(header?.tagName).toBe('HEADER');
    expect(header?.className).toBe('zm-header');
    const brand = header?.querySelector(':scope > .zm-header__inner > a.zm-brand');
    expect(brand?.className.split(' ')).toEqual(['zm-brand', 'zm-type-item-title']);
    expect(brand?.getAttribute('href')).toBe('/');
    expect(brand?.textContent).toBe('ZEMS');
    const img = brand?.querySelector('img');
    expect(img?.getAttribute('src')).toBe(ZEMS_MARK);
    expect(img?.getAttribute('width')).toBe('28');
    expect(img?.getAttribute('height')).toBe('28');
    expect(img?.getAttribute('alt')).toBe('');
  });

  it('serves the mark as an SVG data URL', () => {
    expect(ZEMS_MARK.startsWith('data:image/svg+xml,')).toBe(true);
  });

  it('uses homeHref for the brand link', () => {
    const {container} = render(<SiteHeader homeHref="/home" />);
    expect(container.querySelector('a.zm-brand')?.getAttribute('href')).toBe('/home');
  });

  it('renders the search field inside the header search slot', () => {
    const {container} = render(<SiteHeader search={{label: 'Search the docs', placeholder: 'Find'}} />);
    const slot = container.querySelector('.zm-header__search');
    expect(slot?.querySelector('[role=search] label.zm-search')).not.toBeNull();
    expect(slot?.querySelector('.zm-sr')?.textContent).toBe('Search the docs');
    expect(slot?.querySelector('input')?.getAttribute('placeholder')).toBe('Find');
  });

  it('renders no search slot without a search prop', () => {
    const {container} = render(<SiteHeader />);
    expect(container.querySelector('.zm-header__search')).toBeNull();
    expect(container.querySelector('[role=search]')).toBeNull();
  });

  it('renders the links as anchors with the header link classes', () => {
    const {container} = render(<SiteHeader links={[{label: 'GitHub', href: 'https://github.com/x'}]} />);
    const link = container.querySelector('a.zm-header__link');
    expect(link?.className.split(' ')).toEqual(['zm-header__link', 'zm-type-body-sm']);
    expect(link?.getAttribute('href')).toBe('https://github.com/x');
    expect(link?.textContent).toBe('GitHub');
  });
});
