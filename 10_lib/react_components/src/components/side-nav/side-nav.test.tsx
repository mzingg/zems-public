import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SideNav} from './side-nav.tsx';
import type {NavGroup} from './side-nav.tsx';

const GROUPS: NavGroup[] = [
  {label: 'value', entries: [{label: 'Overview', href: '/value'}]},
  {
    label: 'Guides',
    entries: [
      {label: 'Motivation', href: '/m', current: true},
      {
        label: 'Model',
        open: true,
        links: [
          {label: 'Explicit state', href: '/g/state'},
          {label: 'Transform', href: '/g/transform', current: true},
        ],
      },
      {label: 'Data types', links: [{label: 'Collections', href: '/g/collections'}]},
    ],
  },
];

describe('SideNav', () => {
  it('renders a labelled nav with one div per group and a small section label', () => {
    const {container} = render(<SideNav label="value documentation" groups={GROUPS} />);
    const nav = container.firstElementChild;
    expect(nav?.tagName).toBe('NAV');
    expect(nav?.className).toBe('zm-nav');
    expect(nav?.getAttribute('aria-label')).toBe('value documentation');
    const groups = nav?.querySelectorAll(':scope > div') ?? [];
    expect(groups).toHaveLength(2);
    const label = groups[0].firstElementChild;
    expect(label?.className.split(' ')).toEqual(['zm-eyebrow', 'zm-type-eyebrow-sm', 'zm-nav__label']);
    expect(label?.textContent).toBe('value');
  });

  it('adds the home modifier', () => {
    const {container} = render(<SideNav label="x" groups={GROUPS} home />);
    expect(container.firstElementChild?.className.split(' ')).toEqual(['zm-nav', 'zm-nav--home']);
  });

  it('renders a plain link with the ui class and no aria-current', () => {
    const {container} = render(<SideNav label="x" groups={GROUPS} />);
    const link = container.querySelector('a[href="/value"]');
    expect(link?.className).toBe('zm-type-ui');
    expect(link?.hasAttribute('aria-current')).toBe(false);
    expect(link?.textContent).toBe('Overview');
  });

  it('marks the current link with aria-current page and the strong class', () => {
    const {container} = render(<SideNav label="x" groups={GROUPS} />);
    const link = container.querySelector('a[href="/m"]');
    expect(link?.getAttribute('aria-current')).toBe('page');
    expect(link?.className).toBe('zm-type-ui-strong');
  });

  it('renders a subgroup as a details with a summary first, a chevron and its links', () => {
    const {container} = render(<SideNav label="x" groups={GROUPS} />);
    const subgroups = container.querySelectorAll('details.zm-navgroup');
    expect(subgroups).toHaveLength(2);
    const model = subgroups[0];
    expect(model.hasAttribute('open')).toBe(true);
    expect(model.firstElementChild?.tagName).toBe('SUMMARY');
    expect(model.firstElementChild?.className).toBe('zm-type-tag');
    expect(model.firstElementChild?.textContent).toBe('Model');
    expect(model.querySelector('summary > svg.zm-chev')?.getAttribute('aria-hidden')).toBe('true');
    expect(Array.from(model.querySelectorAll(':scope > a')).map((a) => a.textContent)).toEqual([
      'Explicit state',
      'Transform',
    ]);
    expect(model.querySelector('a[href="/g/transform"]')?.getAttribute('aria-current')).toBe('page');
  });

  it('leaves a subgroup closed unless open is set', () => {
    const {container} = render(<SideNav label="x" groups={GROUPS} />);
    expect(container.querySelectorAll('details.zm-navgroup')[1].hasAttribute('open')).toBe(false);
  });
});
