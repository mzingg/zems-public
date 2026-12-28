import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {GuideList} from './guide-list.tsx';

const LINKS = [
  {label: 'Explicit state', href: '/g/state'},
  {label: 'Errors as values', href: '/g/errors'},
];

describe('GuideList', () => {
  it('renders a titled list of anchors under an h3 section label by default', () => {
    const {container} = render(<GuideList title="Model" links={LINKS} />);
    const root = container.firstElementChild;
    expect(root?.tagName).toBe('DIV');
    expect(root?.className).toBe('zm-glist');
    const heading = root?.querySelector(':scope > h3');
    expect(heading?.className.split(' ')).toEqual(['zm-eyebrow', 'zm-type-eyebrow-sm']);
    expect(heading?.textContent).toBe('Model');
    const anchors = Array.from(root?.querySelectorAll(':scope > a') ?? []);
    expect(anchors.map((a) => a.textContent)).toEqual(['Explicit state', 'Errors as values']);
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual(['/g/state', '/g/errors']);
  });

  it('renders the title at the given heading level', () => {
    const {container} = render(<GuideList title="Model" links={LINKS} headingLevel={2} />);
    expect(container.querySelector('.zm-glist > h2.zm-eyebrow')?.textContent).toBe('Model');
    expect(container.querySelector('h3')).toBeNull();
  });
});
