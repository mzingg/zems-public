import type {SelectHTMLAttributes} from 'react';
import {ChevronIcon} from '../../icons/icons.tsx';
import {FieldLabel, FieldMessages, fieldAria} from '../field/field.tsx';
import type {FieldProps} from '../field/field.tsx';

export type SelectOption = {value: string; label: string; disabled?: boolean};
export type SelectProps = FieldProps & {options: readonly SelectOption[]} & Omit<
    SelectHTMLAttributes<HTMLSelectElement>,
    'id' | 'className' | 'children' | 'aria-invalid' | 'aria-describedby' | 'multiple'
  >;

export function Select({id, label, hint, error, options, ...select}: SelectProps) {
  return (
    <div className="zm-field">
      <FieldLabel id={id} label={label} />
      <span className="zm-select">
        <select {...select} className="zm-type-ui" id={id} {...fieldAria({id, hint, error})}>
          {options.map((option) => (
            <option key={option.value} value={option.value} disabled={option.disabled}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronIcon />
      </span>
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
