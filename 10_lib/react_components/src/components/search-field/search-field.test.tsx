import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SearchField} from './search-field.tsx';

describe('SearchField', () => {
  it('renders a search landmark holding a labelled search input', () => {
    render(<SearchField />);
    const landmark = screen.getByRole('search');
    const input = screen.getByRole('searchbox', {name: 'Search'}) as HTMLInputElement;
    expect(landmark.contains(input)).toBe(true);
    expect(input.getAttribute('placeholder')).toBe('Search');
    expect(input.className).toBe('zm-type-ui');
  });

  it('hides the label text visually in a zm-sr span inside the zm-search label', () => {
    const {container} = render(<SearchField label="Find docs" />);
    const label = container.querySelector('label.zm-search');
    expect(label).not.toBeNull();
    const text = label?.querySelector('span.zm-sr');
    expect(text?.textContent).toBe('Find docs');
    expect(screen.getByRole('searchbox', {name: 'Find docs'})).not.toBeNull();
  });

  it('marks the magnifier icon decorative', () => {
    const {container} = render(<SearchField />);
    expect(container.querySelector('label.zm-search svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('passes placeholder, name and default value to the input', () => {
    render(<SearchField placeholder="Look" name="q" defaultValue="tree" />);
    const input = screen.getByRole('searchbox') as HTMLInputElement;
    expect(input.getAttribute('placeholder')).toBe('Look');
    expect(input.name).toBe('q');
    expect(input.value).toBe('tree');
  });
});
