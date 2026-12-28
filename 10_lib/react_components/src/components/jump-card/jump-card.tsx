import type {ReactNode} from 'react';
import {WarningIcon} from '../../icons/icons.tsx';

export type JumpCardProps = {
  href: string;
  title: ReactNode;
  description: ReactNode;
  variant?: 'default' | 'caution';
};

export function JumpCard({href, title, description, variant = 'default'}: JumpCardProps) {
  if (variant === 'caution') {
    return (
      <a className="zm-callout zm-callout--caution zm-jump zm-jump--caution" href={href}>
        <span className="zm-jump__lead">
          <WarningIcon className="zm-callout__icon" />
          <span>
            <span className="zm-callout__title zm-type-ui-strong">{title}</span>{' '}
            <span className="zm-callout__body zm-type-body-sm zm-jump__desc">{description}</span>
          </span>
        </span>
        <span className="zm-jump__arrow" aria-hidden="true">
          ↓
        </span>
      </a>
    );
  }
  return (
    <a className="zm-card zm-jump" href={href}>
      <span className="zm-card__title zm-type-item-title zm-jump__title">
        {title}
        <span className="zm-jump__arrow" aria-hidden="true">
          ↓
        </span>
      </span>
      <span className="zm-card__body zm-type-body-sm zm-jump__desc">{description}</span>
    </a>
  );
}
