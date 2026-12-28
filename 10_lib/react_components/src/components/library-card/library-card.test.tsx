import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {CodeBlock} from '../code-block/code-block.tsx';
import {LibraryCard} from './library-card.tsx';
import type {LibraryCardProps} from './library-card.tsx';

const ACTIONS = [
  {label: 'Get started', href: '/value/start', variant: 'primary' as const},
  {label: 'Javadoc', href: '/value/javadoc'},
];

function card(props: Partial<LibraryCardProps> = {}) {
  return render(
    <LibraryCard
      name="value"
      glyph="V"
      coordinate="dev.zems:value"
      description="Values as data."
      actions={ACTIONS}
      {...props}
    />
  );
}

describe('LibraryCard', () => {
  it('renders an article carrying the card, raised and own classes', () => {
    const {container} = card();
    const el = container.firstElementChild;
    expect(el?.tagName).toBe('ARTICLE');
    expect(el?.className.split(' ')).toEqual(['zm-card', 'zm-card--raised', 'zm-libcard']);
  });

  it('adds the tree and blue modifiers', () => {
    const {container} = card({colour: 'tree', blue: true});
    const classes = container.firstElementChild?.className.split(' ') ?? [];
    expect(classes).toContain('zm-libcard--tree');
    expect(classes).toContain('zm-libcard--blue');
  });

  it('renders the library badge with the colour in the head', () => {
    const {container} = card({colour: 'tree', glyph: 'T'});
    const badge = container.querySelector('.zm-libcard__head > .zm-badge');
    expect(badge?.className.split(' ')).toEqual(['zm-badge', 'zm-badge--tree', 'zm-type-badge-glyph']);
    expect(badge?.getAttribute('aria-hidden')).toBe('true');
    expect(badge?.textContent).toBe('T');
  });

  it('renders an h3 title with a link and an aria-hidden arrow when href is given', () => {
    const {container} = card({href: '/value'});
    const title = container.querySelector('h3');
    expect(title?.className.split(' ')).toEqual(['zm-libcard__title', 'zm-type-card-title']);
    const anchor = title?.querySelector(':scope > a');
    expect(anchor?.getAttribute('href')).toBe('/value');
    expect(anchor?.firstChild?.textContent).toBe('value');
    const arrow = anchor?.querySelector('.zm-libcard__arrow');
    expect(arrow?.className.split(' ')).toEqual(['zm-libcard__arrow', 'zm-type-item-title']);
    expect(arrow?.getAttribute('aria-hidden')).toBe('true');
    expect(arrow?.textContent).toBe('→');
  });

  it('renders the title as plain text with the card title class when there is no href', () => {
    const {container} = card();
    const title = container.querySelector('h3');
    expect(title?.querySelector('a')).toBeNull();
    expect(title?.textContent).toBe('value');
    expect(title?.className.split(' ')).toEqual(expect.arrayContaining(['zm-libcard__title', 'zm-card__title']));
  });

  it('honours the heading level', () => {
    const {container} = card({headingLevel: 2});
    expect(container.querySelector('h2.zm-libcard__title')).not.toBeNull();
    expect(container.querySelector('h3')).toBeNull();
  });

  it('renders the coordinate and the description', () => {
    const {container} = card();
    const coord = container.querySelector('code.zm-coord');
    expect(coord?.className.split(' ')).toEqual(['zm-coord', 'zm-type-coordinate']);
    expect(coord?.textContent).toBe('dev.zems:value');
    const desc = container.querySelector('p.zm-libcard__desc');
    expect(desc?.className.split(' ')).toEqual(['zm-libcard__desc', 'zm-type-body']);
    expect(desc?.textContent).toBe('Values as data.');
  });

  it('renders the actions as Button elements in a labelled nav', () => {
    const {container} = card();
    const nav = container.querySelector('nav.zm-libcard__actions');
    expect(nav?.getAttribute('aria-label')).toBe('value documentation');
    const buttons = Array.from(nav?.querySelectorAll('a') ?? []);
    expect(buttons.map((b) => b.textContent)).toEqual(['Get started', 'Javadoc']);
    expect(buttons.map((b) => b.getAttribute('href'))).toEqual(['/value/start', '/value/javadoc']);
    expect(buttons[0].className.split(' ')).toEqual(['zm-btn', 'zm-btn--primary', 'zm-type-button']);
    expect(buttons[1].className.split(' ')).toEqual(['zm-btn', 'zm-type-button']);
  });

  it('renders the code slot as given, a zm-code frame from CodeBlock', () => {
    const {container} = card({code: <CodeBlock plain>int x;</CodeBlock>});
    expect(container.querySelector('article > .zm-code')?.textContent).toBe('int x;');
  });

  it('renders a Companions section label and one CompanionRow per companion', () => {
    const {container} = card({
      companions: [
        {
          name: 'value_io',
          glyph: 'vi',
          kind: 'Companion',
          coordinate: 'a:b',
          description: 'd',
          links: [{label: 'G', href: '/g'}],
        },
        {
          name: 'value_test',
          glyph: 'vt',
          kind: 'Companion',
          coordinate: 'a:c',
          description: 'd',
          links: [{label: 'G', href: '/h'}],
        },
      ],
    });
    const label = container.querySelector('p.zm-eyebrow');
    expect(label?.className.split(' ')).toEqual(['zm-eyebrow', 'zm-type-eyebrow-sm', 'zm-libcard__companions']);
    expect(label?.textContent).toBe('Companions');
    const rows = container.querySelectorAll('details.zm-companion');
    expect(Array.from(rows).map((r) => r.querySelector('.zm-companion__name')?.textContent)).toEqual([
      'value_io',
      'value_test',
    ]);
  });

  it('renders no Companions label without companions', () => {
    const {container} = card();
    expect(container.querySelector('.zm-libcard__companions')).toBeNull();
  });

  it('renders the soon corner and label and disables every action', () => {
    const {container} = card({soon: true, href: '/value'});
    const corners = container.querySelectorAll('article > .zm-soon');
    expect(corners).toHaveLength(2);
    expect(corners[0].getAttribute('aria-hidden')).toBe('true');
    expect(corners[1].className.split(' ')).toEqual(['zm-soon', 'zm-soon--label']);
    expect(corners[1].querySelector('span.zm-type-eyebrow-sm')?.textContent).toBe('Soon');
    const actions = Array.from(container.querySelectorAll('nav.zm-libcard__actions > *'));
    expect(actions.map((a) => a.tagName)).toEqual(['SPAN', 'SPAN']);
    for (const a of actions) {
      expect(a.getAttribute('aria-disabled')).toBe('true');
      expect(a.hasAttribute('href')).toBe(false);
      expect(a.classList.contains('zm-btn')).toBe(true);
    }
    expect(container.querySelector('h3 a')).toBeNull();
  });

  it('renders no soon corner when available', () => {
    const {container} = card();
    expect(container.querySelector('.zm-soon')).toBeNull();
  });
});
