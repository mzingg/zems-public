import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Card} from './card.tsx';

describe('Card', () => {
  it('renders a div with an h3 title and a body paragraph by default', () => {
    const {container} = render(<Card title="Plain">Body text</Card>);
    const card = container.firstElementChild;
    expect(card?.tagName).toBe('DIV');
    expect(card?.className).toBe('zm-card');
    const title = screen.getByRole('heading', {level: 3, name: 'Plain'});
    expect(title.className.split(' ')).toEqual(['zm-card__title', 'zm-type-item-title']);
    const body = container.querySelector('p.zm-card__body');
    expect(body?.className.split(' ')).toEqual(['zm-card__body', 'zm-type-body-sm']);
    expect(body?.textContent).toBe('Body text');
  });

  it.each([2, 4] as const)('renders the title as h%i for that headingLevel', (level) => {
    render(
      <Card title="T" headingLevel={level}>
        B
      </Card>
    );
    expect(screen.getByRole('heading', {level, name: 'T'})).not.toBeNull();
  });

  it('adds the raised modifier', () => {
    const {container} = render(
      <Card title="T" raised>
        B
      </Card>
    );
    expect(container.firstElementChild?.className.split(' ')).toEqual(['zm-card', 'zm-card--raised']);
  });

  it('renders an anchor with the href when linked', () => {
    const {container} = render(
      <Card title="T" href="/x">
        B
      </Card>
    );
    const card = container.firstElementChild;
    expect(card?.tagName).toBe('A');
    expect(card?.getAttribute('href')).toBe('/x');
    expect(card?.classList.contains('zm-card')).toBe(true);
    expect(screen.getByRole('link')).not.toBeNull();
  });

  it('renders no href on a plain card', () => {
    const {container} = render(<Card title="T">B</Card>);
    expect(container.querySelector('a')).toBeNull();
  });
});
