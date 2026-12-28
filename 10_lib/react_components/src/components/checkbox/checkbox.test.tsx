import {fireEvent, render, screen} from '@testing-library/react';
import {describe, expect, it, vi} from 'vitest';
import {Checkbox} from './checkbox.tsx';

describe('Checkbox', () => {
  it('renders a native checkbox named by its wrapping visible label', () => {
    const {container} = render(<Checkbox label="Agree" />);
    const box = screen.getByRole('checkbox', {name: 'Agree'}) as HTMLInputElement;
    expect(box.type).toBe('checkbox');
    expect(screen.getByLabelText('Agree')).toBe(box);
    const label = container.firstElementChild;
    expect(label?.tagName).toBe('LABEL');
    expect(label?.className.split(' ')).toEqual(['zm-check', 'zm-type-ui']);
    expect(label?.contains(box)).toBe(true);
    expect(label?.classList.contains('zm-sr')).toBe(false);
  });

  it('draws a decorative check mark next to the input', () => {
    const {container} = render(<Checkbox label="Agree" />);
    const mark = container.querySelector('svg.zm-check__mark');
    expect(mark?.getAttribute('aria-hidden')).toBe('true');
  });

  it('passes checked and disabled state through', () => {
    render(
      <>
        <Checkbox label="On" defaultChecked />
        <Checkbox label="Locked" disabled />
      </>
    );
    expect((screen.getByLabelText('On') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('Locked') as HTMLInputElement).disabled).toBe(true);
  });

  it('toggles and reports through onChange', () => {
    const onChange = vi.fn();
    render(<Checkbox label="Agree" onChange={onChange} />);
    fireEvent.click(screen.getByRole('checkbox', {name: 'Agree'}));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect((screen.getByRole('checkbox') as HTMLInputElement).checked).toBe(true);
  });
});
