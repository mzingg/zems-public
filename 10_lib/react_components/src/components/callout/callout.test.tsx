import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Callout} from './callout.tsx';

describe('Callout', () => {
  it('renders an aside with the note role and the note modifier', () => {
    render(
      <Callout variant="note" title="Heads up">
        Body text
      </Callout>
    );
    const note = screen.getByRole('note');
    expect(note.tagName).toBe('ASIDE');
    expect(note.className.split(' ')).toEqual(['zm-callout', 'zm-callout--note']);
  });

  it('renders the caution modifier', () => {
    render(
      <Callout variant="caution" title="Careful">
        Body
      </Callout>
    );
    expect(screen.getByRole('note').className.split(' ')).toEqual(['zm-callout', 'zm-callout--caution']);
  });

  it('renders the title and body paragraphs with their type classes', () => {
    const {container} = render(
      <Callout variant="note" title="Heads up">
        Body text
      </Callout>
    );
    const title = container.querySelector('p.zm-callout__title');
    const body = container.querySelector('p.zm-callout__body');
    expect(title?.className.split(' ')).toEqual(['zm-callout__title', 'zm-type-ui-strong']);
    expect(title?.textContent).toBe('Heads up');
    expect(body?.className.split(' ')).toEqual(['zm-callout__body', 'zm-type-body-sm']);
    expect(body?.textContent).toBe('Body text');
  });

  it('shows a decorative icon that differs between the variants', () => {
    const note = render(
      <Callout variant="note" title="t">
        b
      </Callout>
    ).container.querySelector('svg.zm-callout__icon');
    const caution = render(
      <Callout variant="caution" title="t">
        b
      </Callout>
    ).container.querySelector('svg.zm-callout__icon');
    expect(note?.getAttribute('aria-hidden')).toBe('true');
    expect(caution?.getAttribute('aria-hidden')).toBe('true');
    expect(note?.innerHTML).not.toBe(caution?.innerHTML);
  });
});
