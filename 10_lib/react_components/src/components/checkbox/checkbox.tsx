import type {InputHTMLAttributes, ReactNode} from 'react';
import {CheckIcon} from '../../icons/icons.tsx';

export type CheckboxProps = {label: ReactNode} & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'>;

export function Checkbox({label, ...input}: CheckboxProps) {
  return (
    <label className="zm-check zm-type-ui">
      <input {...input} type="checkbox" />
      <CheckIcon className="zm-check__mark" />
      {label}
    </label>
  );
}
