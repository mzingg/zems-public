import {render, screen} from '@testing-library/react';
import {describe, expect, it} from 'vitest';
import {Select} from './select.tsx';

const OPTIONS = [
  {value: 'mvn', label: 'Maven'},
  {value: 'gradle', label: 'Gradle'},
  {value: 'ant', label: 'Ant', disabled: true},
];

describe('Select', () => {
  it('renders a native select found through its visible label', () => {
    const {container} = render(<Select id="build" label="Build tool" options={OPTIONS} />);
    const select = screen.getByLabelText('Build tool') as HTMLSelectElement;
    expect(select.tagName).toBe('SELECT');
    expect(select.id).toBe('build');
    expect(select.className).toBe('zm-type-ui');
    const label = container.querySelector('label');
    expect(label?.getAttribute('for')).toBe('build');
    expect(label?.className.split(' ')).toEqual(['zm-field__label', 'zm-type-ui-strong']);
    expect(label?.classList.contains('zm-sr')).toBe(false);
    expect(container.firstElementChild?.className).toBe('zm-field');
  });

  it('wraps the select with a decorative chevron in zm-select', () => {
    const {container} = render(<Select id="b" label="B" options={OPTIONS} />);
    const wrap = container.querySelector('span.zm-select');
    expect(wrap?.querySelector('select')).not.toBeNull();
    expect(wrap?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('renders the options with value, label and disabled state', () => {
    render(<Select id="b" label="B" options={OPTIONS} />);
    const options = screen.getAllByRole('option') as HTMLOptionElement[];
    expect(options.map((o) => [o.value, o.textContent, o.disabled])).toEqual([
      ['mvn', 'Maven', false],
      ['gradle', 'Gradle', false],
      ['ant', 'Ant', true],
    ]);
  });

  it('passes native attributes through', () => {
    render(<Select id="b" label="B" options={OPTIONS} defaultValue="gradle" disabled />);
    const select = screen.getByLabelText('B') as HTMLSelectElement;
    expect(select.value).toBe('gradle');
    expect(select.disabled).toBe(true);
  });

  it('sets neither aria-describedby nor aria-invalid without hint and error', () => {
    render(<Select id="b" label="B" options={OPTIONS} />);
    const select = screen.getByLabelText('B');
    expect(select.hasAttribute('aria-describedby')).toBe(false);
    expect(select.hasAttribute('aria-invalid')).toBe(false);
  });

  it('marks the select invalid and describes it by hint and error, the error with its icon', () => {
    const {container} = render(<Select id="b" label="B" options={OPTIONS} hint="Pick one" error="Required" />);
    const select = screen.getByLabelText('B');
    expect(select.getAttribute('aria-describedby')).toBe('b-hint b-error');
    expect(select.getAttribute('aria-invalid')).toBe('true');
    expect(container.querySelector('p.zm-field__hint')?.id).toBe('b-hint');
    const error = container.querySelector('p.zm-field__error');
    expect(error?.id).toBe('b-error');
    expect(error?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
