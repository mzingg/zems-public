import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {SiteFooter} from './site-footer.tsx';

describe('SiteFooter', () => {
  it('renders a footer with the children and the links joined by a middle dot', () => {
    const {container} = render(
      <SiteFooter
        links={[
          {label: 'Contributing', href: '/contributing'},
          {label: 'llms.txt', href: '/llms.txt'},
        ]}
      >
        Apache License 2.0
      </SiteFooter>
    );
    const footer = container.firstElementChild;
    expect(footer?.tagName).toBe('FOOTER');
    expect(footer?.className).toBe('zm-footer');
    const inner = footer?.querySelector(':scope > .zm-footer__inner');
    expect(inner?.className.split(' ')).toEqual(['zm-footer__inner', 'zm-type-ui']);
    const spans = inner?.querySelectorAll(':scope > span') ?? [];
    expect(spans[0].textContent).toBe('Apache License 2.0');
    expect(spans[1].textContent).toBe('Contributing · llms.txt');
    const anchors = Array.from(spans[1].querySelectorAll('a'));
    expect(anchors.map((a) => a.getAttribute('href'))).toEqual(['/contributing', '/llms.txt']);
  });

  it('renders no anchors without links', () => {
    const {container} = render(<SiteFooter>Text</SiteFooter>);
    expect(container.querySelector('a')).toBeNull();
    expect(container.textContent).toBe('Text');
  });
});
