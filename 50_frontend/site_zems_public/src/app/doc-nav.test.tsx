import {render, screen, within} from '@testing-library/react';
import {beforeEach, describe, expect, it} from 'vitest';
import {DocNav} from '@/app/doc-nav';
import type {NavGroup} from '@/docs-source/navigation';

const GROUPS: NavGroup[] = [
  {
    label: 'ZEMS',
    items: [
      {label: 'Overview', href: '/'},
      {label: 'Setup', href: '/setup'},
    ],
  },
  {
    label: 'ZEMS Alpha',
    items: [
      {label: 'Overview', href: '/alpha'},
      {label: 'Setup', href: '/alpha/docs/setup'},
      {label: 'Source', href: 'https://github.com/mzingg/zems-public/tree/main/10_lib/alpha', external: true},
    ],
  },
];

describe('DocNav', () => {
  beforeEach(() => {
    render(<DocNav groups={GROUPS} current="/alpha/docs/setup" />);
  });

  it('shows every group label', () => {
    const nav = screen.getByTestId('doc-nav');

    expect(within(nav).queryByText('ZEMS')).not.toBeNull();
    expect(within(nav).queryByText('ZEMS Alpha')).not.toBeNull();
  });

  it('links every item to its page', () => {
    const links = within(screen.getByTestId('doc-nav')).getAllByRole('link');

    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Overview', '/'],
      ['Setup', '/setup'],
      ['Overview', '/alpha'],
      ['Setup', '/alpha/docs/setup'],
      ['Source', 'https://github.com/mzingg/zems-public/tree/main/10_lib/alpha'],
    ]);
  });

  it('marks the current page and only that one', () => {
    const current = within(screen.getByTestId('doc-nav'))
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page');

    expect(current).toHaveLength(1);
    expect(current[0].getAttribute('href')).toBe('/alpha/docs/setup');
  });

  it('links the library source on GitHub', () => {
    expect(screen.getByRole('link', {name: 'Source'}).getAttribute('href')).toBe(
      'https://github.com/mzingg/zems-public/tree/main/10_lib/alpha'
    );
  });
});

describe('DocNav groups', () => {
  const groups = (): HTMLDetailsElement[] => [
    ...screen.getByTestId('doc-nav').querySelectorAll<HTMLDetailsElement>('details.zm-navgroup'),
  ];

  it('holds each navigation group as a collapsible group with its label and links', () => {
    render(<DocNav groups={GROUPS} current="/alpha/docs/setup" />);

    expect(
      groups().map((group) => [
        group.querySelector('summary')!.textContent,
        [...group.querySelectorAll('a')].map((link) => link.getAttribute('href')),
      ])
    ).toEqual(GROUPS.map((group) => [group.label, group.items.map((item) => item.href)]));
  });

  it('labels the whole rail Documentation', () => {
    render(<DocNav groups={GROUPS} current="/alpha/docs/setup" />);

    const labels = [...screen.getByTestId('doc-nav').querySelectorAll('.zm-nav__label')];

    expect(labels.map((label) => label.textContent)).toEqual(['Documentation']);
  });

  it.each([
    ['/alpha/docs/setup', [false, true]],
    ['/setup', [true, false]],
    ['', [true, false]],
  ])('opens for the current page %j only the groups %j', (current, open) => {
    render(<DocNav groups={GROUPS} current={current} />);

    expect(groups().map((group) => group.open)).toEqual(open);
  });
});
