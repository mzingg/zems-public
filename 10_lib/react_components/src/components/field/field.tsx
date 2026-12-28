import type {ReactNode} from 'react';
import {WarningIcon} from '../../icons/icons.tsx';

export type FieldProps = {id: string; label: string; hint?: ReactNode; error?: ReactNode};

function present(node: ReactNode): boolean {
  return node !== undefined && node !== null && node !== false && node !== '';
}

export function fieldAria({id, hint, error}: Pick<FieldProps, 'id' | 'hint' | 'error'>) {
  const described = [present(hint) && `${id}-hint`, present(error) && `${id}-error`].filter(Boolean).join(' ');
  return {
    'aria-describedby': described === '' ? undefined : described,
    'aria-invalid': present(error) ? ('true' as const) : undefined,
  };
}

export function FieldLabel({id, label}: Pick<FieldProps, 'id' | 'label'>) {
  return (
    <label className="zm-field__label zm-type-ui-strong" htmlFor={id}>
      {label}
    </label>
  );
}

export function FieldMessages({id, hint, error}: Pick<FieldProps, 'id' | 'hint' | 'error'>) {
  return (
    <>
      {present(hint) && (
        <p className="zm-field__hint zm-type-caption" id={`${id}-hint`}>
          {hint}
        </p>
      )}
      {present(error) && (
        <p className="zm-field__error zm-type-caption" id={`${id}-error`}>
          <WarningIcon />
          <span>{error}</span>
        </p>
      )}
    </>
  );
}
