import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {FaqItem} from './faq-item.tsx';
import type {FaqItemProps} from './faq-item.tsx';

function faq(props: Partial<FaqItemProps> = {}) {
  return render(
    <FaqItem question="Can I use it at work?" answer="Yes, under the Apache License 2.0." {...props}>
      <p>You may use it.</p>
    </FaqItem>
  );
}

describe('FaqItem', () => {
  it('renders a closed details card with a summary first', () => {
    const {container} = faq();
    const details = container.firstElementChild;
    expect(details?.tagName).toBe('DETAILS');
    expect(details?.className.split(' ')).toEqual(['zm-card', 'zm-faq']);
    expect(details?.hasAttribute('open')).toBe(false);
    expect(details?.hasAttribute('name')).toBe(false);
    expect(details?.firstElementChild?.tagName).toBe('SUMMARY');
  });

  it('passes name and open to the details', () => {
    const {container} = faq({name: 'faq', open: true});
    const details = container.firstElementChild;
    expect(details?.getAttribute('name')).toBe('faq');
    expect(details?.hasAttribute('open')).toBe(true);
  });

  it('renders the question, the short answer and both toggle labels in the summary', () => {
    const {container} = faq();
    const summary = container.querySelector('summary');
    const q = summary?.querySelector(':scope > .zm-faq__q');
    expect(q?.className.split(' ')).toEqual(['zm-faq__q', 'zm-type-ui-strong']);
    expect(q?.textContent).toBe('Can I use it at work?');
    const a = summary?.querySelector(':scope > .zm-faq__a');
    expect(a?.className.split(' ')).toEqual(['zm-faq__a', 'zm-type-caption']);
    expect(a?.textContent).toBe('Yes, under the Apache License 2.0.');
    const more = summary?.querySelector(':scope > .zm-faq__more');
    expect(more?.className.split(' ')).toEqual(['zm-faq__more', 'zm-type-tag']);
  });

  it('keeps when-closed and when-open unprefixed', () => {
    const {container} = faq();
    const closed = container.querySelector('span.when-closed');
    const open = container.querySelector('span.when-open');
    expect(closed?.className).toBe('when-closed');
    expect(closed?.textContent).toBe('Details →');
    expect(open?.className).toBe('when-open');
    expect(open?.textContent).toBe('Close ×');
    expect(container.querySelector('.zm-when-closed, .zm-when-open')).toBeNull();
  });

  it('renders the panel with an h3 repeating the question, the children and no link', () => {
    const {container} = faq();
    const panel = container.querySelector('details > .zm-faq__panel');
    expect(panel?.className.split(' ')).toEqual(['zm-faq__panel', 'zm-type-body-sm']);
    const heading = panel?.querySelector(':scope > h3');
    expect(heading?.className).toBe('zm-type-item-title');
    expect(heading?.textContent).toBe('Can I use it at work?');
    expect(panel?.querySelector(':scope > p')?.textContent).toBe('You may use it.');
    expect(panel?.querySelector('a')).toBeNull();
  });

  it('renders the link as a text link in the panel', () => {
    const {container} = faq({link: {label: 'Read the licence', href: '/licence'}});
    const link = container.querySelector('.zm-faq__panel > a');
    expect(link?.className.split(' ')).toEqual(['zm-link', 'zm-type-button']);
    expect(link?.getAttribute('href')).toBe('/licence');
    expect(link?.textContent).toBe('Read the licence');
  });

  it('adds the flyout class to the panel with flyout', () => {
    const {container} = faq({flyout: true});
    expect(container.querySelector('.zm-faq__panel')?.className.split(' ')).toEqual([
      'zm-faq__panel',
      'zm-type-body-sm',
      'zm-flyout',
    ]);
  });

  it('renders the panel heading at the given level', () => {
    const {container} = faq({headingLevel: 2});
    expect(container.querySelector('.zm-faq__panel > h2')?.textContent).toBe('Can I use it at work?');
    expect(container.querySelector('h3')).toBeNull();
  });
});
