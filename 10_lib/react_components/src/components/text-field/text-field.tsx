import type {InputHTMLAttributes} from 'react';
import {FieldLabel, FieldMessages, fieldAria} from '../field/field.tsx';
import type {FieldProps} from '../field/field.tsx';

export type TextFieldProps = FieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className' | 'aria-invalid' | 'aria-describedby'> & {
    type?: 'text' | 'email' | 'url' | 'search' | 'tel' | 'password' | 'number';
  };

export function TextField({id, label, hint, error, type, ...input}: TextFieldProps) {
  return (
    <div className="zm-field">
      <FieldLabel id={id} label={label} />
      <input
        {...input}
        className="zm-input zm-type-ui"
        id={id}
        type={type ?? 'text'}
        {...fieldAria({id, hint, error})}
      />
      <FieldMessages id={id} hint={hint} error={error} />
    </div>
  );
}
