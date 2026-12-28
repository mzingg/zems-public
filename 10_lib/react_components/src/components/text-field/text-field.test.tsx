import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {TextField} from './text-field.tsx';

describe('TextField', () => {
  it('renders a native text input found through its visible label', () => {
    const {container} = render(<TextField id="name" label="Name" />);
    const input = screen.getByLabelText('Name') as HTMLInputElement;
    expect(input.tagName).toBe('INPUT');
    expect(input.id).toBe('name');
    expect(input.type).toBe('text');
    expect(input.className.split(' ')).toEqual(['zm-input', 'zm-type-ui']);
    const label = container.querySelector('label');
    expect(label?.getAttribute('for')).toBe('name');
    expect(label?.className.split(' ')).toEqual(['zm-field__label', 'zm-type-ui-strong']);
    expect(label?.classList.contains('zm-sr')).toBe(false);
    expect(container.firstElementChild?.className).toBe('zm-field');
  });

  it('applies the requested input type', () => {
    render(<TextField id="mail" label="Mail" type="email" />);
    expect((screen.getByLabelText('Mail') as HTMLInputElement).type).toBe('email');
  });

  it('passes native attributes through', () => {
    render(<TextField id="n" label="N" placeholder="Your name" disabled required />);
    const input = screen.getByLabelText('N') as HTMLInputElement;
    expect(input.placeholder).toBe('Your name');
    expect(input.disabled).toBe(true);
    expect(input.required).toBe(true);
  });

  it('sets neither aria-describedby nor aria-invalid without hint and error', () => {
    const {container} = render(<TextField id="n" label="N" />);
    const input = screen.getByLabelText('N');
    expect(input.hasAttribute('aria-describedby')).toBe(false);
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    expect(container.querySelector('.zm-field__hint')).toBeNull();
    expect(container.querySelector('.zm-field__error')).toBeNull();
  });

  it('describes the input by a hint alone', () => {
    const {container} = render(<TextField id="n" label="N" hint="Full name" />);
    const input = screen.getByLabelText('N');
    expect(input.getAttribute('aria-describedby')).toBe('n-hint');
    expect(input.hasAttribute('aria-invalid')).toBe(false);
    const hint = container.querySelector('p.zm-field__hint');
    expect(hint?.id).toBe('n-hint');
    expect(hint?.className.split(' ')).toEqual(['zm-field__hint', 'zm-type-caption']);
    expect(hint?.textContent).toBe('Full name');
  });

  it('marks the input invalid and describes it by hint and error, the error with its icon', () => {
    const {container} = render(<TextField id="n" label="N" hint="Full name" error="Required" />);
    const input = screen.getByLabelText('N');
    expect(input.getAttribute('aria-describedby')).toBe('n-hint n-error');
    expect(input.getAttribute('aria-invalid')).toBe('true');
    const error = container.querySelector('p.zm-field__error');
    expect(error?.id).toBe('n-error');
    expect(error?.className.split(' ')).toEqual(['zm-field__error', 'zm-type-caption']);
    expect(error?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(error?.querySelector('span')?.textContent).toBe('Required');
  });

  it('describes the input by an error alone', () => {
    render(<TextField id="n" label="N" error="Required" />);
    const input = screen.getByLabelText('N');
    expect(input.getAttribute('aria-describedby')).toBe('n-error');
    expect(input.getAttribute('aria-invalid')).toBe('true');
  });
});
