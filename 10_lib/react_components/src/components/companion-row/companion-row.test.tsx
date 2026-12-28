import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {CompanionRow} from './companion-row.tsx';

const LINKS = [
  {label: 'Guide', href: '/value-io/guide'},
  {label: 'Javadoc', href: '/value-io/javadoc'},
];

function row(props: Partial<Parameters<typeof CompanionRow>[0]> = {}) {
  return render(
    <CompanionRow
      name="value_io"
      glyph="vi"
      kind="Companion"
      coordinate="dev.zems:value_io"
      description="Reads and writes values."
      links={LINKS}
      {...props}
    />
  );
}

describe('CompanionRow', () => {
  it('renders a closed details disclosure with a summary first', () => {
    const {container} = row();
    const details = container.firstElementChild;
    expect(details?.tagName).toBe('DETAILS');
    expect(details?.className).toBe('zm-companion');
    expect(details?.hasAttribute('open')).toBe(false);
    expect(details?.firstElementChild?.tagName).toBe('SUMMARY');
    expect(details?.firstElementChild?.className).toBe('zm-type-ui');
  });

  it('opens with the open prop', () => {
    const {container} = row({open: true});
    expect(container.firstElementChild?.hasAttribute('open')).toBe(true);
  });

  it('puts the chip, name, kind and chevron in the summary', () => {
    const {container} = row({colour: 'tree'});
    const summary = container.querySelector('summary');
    const chip = summary?.querySelector(':scope > .zm-chip');
    expect(chip?.className.split(' ')).toEqual(['zm-chip', 'zm-chip--tree', 'zm-type-chip-glyph']);
    expect(chip?.getAttribute('aria-hidden')).toBe('true');
    expect(chip?.textContent).toBe('vi');
    const name = summary?.querySelector(':scope > .zm-companion__name');
    expect(name?.className.split(' ')).toEqual(['zm-companion__name', 'zm-type-ui-strong']);
    expect(name?.textContent).toBe('value_io');
    expect(summary?.querySelector(':scope > .zm-companion__kind')?.textContent).toBe('Companion');
    expect(summary?.querySelector(':scope > svg.zm-chev')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the coordinate and the description in the body', () => {
    const {container} = row();
    const body = container.querySelector('details > .zm-companion__body');
    const coord = body?.querySelector('code.zm-coord');
    expect(coord?.className.split(' ')).toEqual(['zm-coord', 'zm-type-coordinate']);
    expect(coord?.textContent).toBe('dev.zems:value_io');
    const description = body?.querySelector('p');
    expect(description?.className).toBe('zm-type-body-sm');
    expect(description?.textContent).toBe('Reads and writes values.');
  });

  it('renders the links as anchors in a labelled nav', () => {
    const {container} = row();
    const nav = container.querySelector('nav.zm-companion__links');
    expect(nav?.className.split(' ')).toEqual(['zm-companion__links', 'zm-type-button']);
    expect(nav?.getAttribute('aria-label')).toBe('value_io documentation');
    const anchors = Array.from(nav?.querySelectorAll('a') ?? []);
    expect(anchors.map((a) => a.textContent)).toEqual(['Guide', 'Javadoc']);
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual(['/value-io/guide', '/value-io/javadoc']);
  });

  it('renders every link of a soon row as an aria-disabled span without href', () => {
    const {container} = row({soon: true});
    const nav = container.querySelector('nav.zm-companion__links');
    expect(nav?.querySelectorAll('a')).toHaveLength(0);
    const spans = Array.from(nav?.querySelectorAll('span') ?? []);
    expect(spans.map((s) => s.textContent)).toEqual(['Guide', 'Javadoc']);
    for (const s of spans) {
      expect(s.getAttribute('aria-disabled')).toBe('true');
      expect(s.hasAttribute('href')).toBe(false);
    }
  });
});
