import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {TableOfContents} from './table-of-contents.tsx';

const LINKS = [
  {label: 'Install', href: '#install'},
  {label: 'Use', href: '#use'},
];

describe('TableOfContents', () => {
  it('renders a small section label and a nav named On this page by default', () => {
    const {container} = render(<TableOfContents links={LINKS} />);
    const label = container.querySelector('.zm-eyebrow');
    expect(label?.className.split(' ')).toEqual(['zm-eyebrow', 'zm-type-eyebrow-sm']);
    expect(label?.textContent).toBe('On this page');
    const nav = container.querySelector('nav.zm-toc');
    expect(nav?.getAttribute('aria-label')).toBe('On this page');
  });

  it('renders the links as anchors with the ui type class', () => {
    const {container} = render(<TableOfContents links={LINKS} />);
    const anchors = Array.from(container.querySelectorAll('nav.zm-toc > a'));
    expect(anchors.map((a) => a.textContent)).toEqual(['Install', 'Use']);
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual(['#install', '#use']);
    for (const a of anchors) expect(a.className).toBe('zm-type-ui');
  });

  it('uses a given label for the section label and the nav name', () => {
    const {container} = render(<TableOfContents links={LINKS} label="Contents" />);
    expect(container.querySelector('.zm-eyebrow')?.textContent).toBe('Contents');
    expect(container.querySelector('nav')?.getAttribute('aria-label')).toBe('Contents');
  });
});
