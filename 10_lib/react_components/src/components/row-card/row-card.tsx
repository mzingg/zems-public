import type {ReactNode} from 'react';

export type RowCardProps = {href: string; title: ReactNode; description: ReactNode};

export function RowCard({href, title, description}: RowCardProps) {
  return (
    <a className="zm-card zm-rowcard" href={href}>
      <span>
        <span className="zm-card__title zm-type-item-title zm-rowcard__title">{title}</span>
        <span className="zm-card__body zm-type-body-sm zm-rowcard__desc">{description}</span>
      </span>
      <span className="zm-rowcard__arrow" aria-hidden="true">
        →
      </span>
    </a>
  );
}
