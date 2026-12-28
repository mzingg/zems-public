import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Tag} from './tag.tsx';

describe('Tag', () => {
  it('renders a neutral span by default', () => {
    const {container} = render(<Tag>Beta</Tag>);
    const tag = container.firstElementChild;
    expect(tag?.tagName).toBe('SPAN');
    expect(tag?.className.split(' ')).toEqual(['zm-label', 'zm-type-tag']);
    expect(tag?.textContent).toBe('Beta');
  });

  it('renders the neutral variant like the default', () => {
    const {container} = render(<Tag variant="neutral">Beta</Tag>);
    expect(container.firstElementChild?.className.split(' ')).toEqual(['zm-label', 'zm-type-tag']);
  });

  it('adds the notice modifier before the type class', () => {
    const {container} = render(<Tag variant="notice">New</Tag>);
    expect(container.firstElementChild?.className.split(' ')).toEqual(['zm-label', 'zm-label--notice', 'zm-type-tag']);
  });
});
