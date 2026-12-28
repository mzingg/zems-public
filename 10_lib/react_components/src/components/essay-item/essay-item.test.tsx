import {render} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {EssayItem} from './essay-item.tsx';

function essay(headingLevel?: 2 | 3 | 4) {
  return render(
    <EssayItem
      href="/essays/one"
      date="2026-12-01"
      dateLabel="1 December 2026"
      title="Values as data"
      summary="Why values carry their type."
      headingLevel={headingLevel}
    />
  );
}

describe('EssayItem', () => {
  it('renders one anchor holding the time, the heading and the summary', () => {
    const {container} = essay();
    const a = container.firstElementChild;
    expect(a?.tagName).toBe('A');
    expect(a?.className).toBe('zm-essay');
    expect(a?.getAttribute('href')).toBe('/essays/one');
    const time = a?.querySelector(':scope > time');
    expect(time?.className).toBe('zm-type-caption');
    expect(time?.getAttribute('datetime')).toBe('2026-12-01');
    expect(time?.textContent).toBe('1 December 2026');
    const heading = a?.querySelector(':scope > h3');
    expect(heading?.className).toBe('zm-type-item-title');
    expect(heading?.textContent).toBe('Values as data');
    const summary = a?.querySelector(':scope > p');
    expect(summary?.className).toBe('zm-type-body-sm');
    expect(summary?.textContent).toBe('Why values carry their type.');
  });

  it('renders the heading at the given level', () => {
    const {container} = essay(2);
    expect(container.querySelector('a > h2')?.textContent).toBe('Values as data');
    expect(container.querySelector('h3')).toBeNull();
  });
});
