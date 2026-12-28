import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {RowCard} from './row-card.tsx';

describe('RowCard', () => {
  it('renders one card anchor with the title, the description and an aria-hidden arrow', () => {
    const {container} = render(<RowCard href="/guides/start" title="Get started" description="The first steps." />);
    const a = container.firstElementChild;
    expect(a?.tagName).toBe('A');
    expect(a?.className.split(' ')).toEqual(['zm-card', 'zm-rowcard']);
    expect(a?.getAttribute('href')).toBe('/guides/start');
    const title = a?.querySelector('.zm-rowcard__title');
    expect(title?.className.split(' ')).toEqual(['zm-card__title', 'zm-type-item-title', 'zm-rowcard__title']);
    expect(title?.textContent).toBe('Get started');
    const desc = a?.querySelector('.zm-rowcard__desc');
    expect(desc?.className.split(' ')).toEqual(['zm-card__body', 'zm-type-body-sm', 'zm-rowcard__desc']);
    expect(desc?.textContent).toBe('The first steps.');
    const arrow = a?.querySelector(':scope > .zm-rowcard__arrow');
    expect(arrow?.getAttribute('aria-hidden')).toBe('true');
    expect(arrow?.textContent).toBe('→');
  });
});
