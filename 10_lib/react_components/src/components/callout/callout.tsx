import type {ReactNode} from 'react';
import {InfoIcon, WarningIcon} from '../../icons/icons.tsx';

export type CalloutVariant = 'note' | 'caution';
export type CalloutProps = {variant: CalloutVariant; title: ReactNode; children: ReactNode};

export function Callout({variant, title, children}: CalloutProps) {
  const Icon = variant === 'caution' ? WarningIcon : InfoIcon;
  return (
    <aside className={`zm-callout zm-callout--${variant}`} role="note">
      <Icon className="zm-callout__icon" />
      <div>
        <p className="zm-callout__title zm-type-ui-strong">{title}</p>
        <p className="zm-callout__body zm-type-body-sm">{children}</p>
      </div>
    </aside>
  );
}
