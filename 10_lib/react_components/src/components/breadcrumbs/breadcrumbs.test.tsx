import {render, screen, within} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Breadcrumbs} from './breadcrumbs.tsx';

const TRAIL = [
  {label: 'Home', href: '/'},
  {label: 'Docs', href: '/docs'},
];

describe('Breadcrumbs', () => {
  it('renders a labelled navigation holding an ordered list', () => {
    render(<Breadcrumbs trail={TRAIL} current="Tabs" />);
    const nav = screen.getByRole('navigation', {name: 'Breadcrumb'});
    expect(nav.className.split(' ')).toEqual(['zm-crumbs', 'zm-type-ui']);
    expect(nav.querySelector('ol')).not.toBeNull();
  });

  it('accepts a custom label', () => {
    render(<Breadcrumbs trail={TRAIL} current="Tabs" label="Pfad" />);
    expect(screen.getByRole('navigation', {name: 'Pfad'})).not.toBeNull();
  });

  it('links every trail entry and marks the current page without a link', () => {
    render(<Breadcrumbs trail={TRAIL} current="Tabs" />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(within(items[0]).getByRole('link', {name: 'Home'}).getAttribute('href')).toBe('/');
    expect(within(items[1]).getByRole('link', {name: 'Docs'}).getAttribute('href')).toBe('/docs');
    expect(within(items[2]).queryByRole('link')).toBeNull();
    const current = within(items[2]).getByText('Tabs');
    expect(current.tagName).toBe('SPAN');
    expect(current.getAttribute('aria-current')).toBe('page');
  });

  it('renders only the current page for an empty trail', () => {
    render(<Breadcrumbs trail={[]} current="Home" />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(1);
    expect(items[0].textContent).toBe('Home');
    expect(screen.queryByRole('link')).toBeNull();
  });
});
