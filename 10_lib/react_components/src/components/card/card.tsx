import type {ReactNode} from 'react';
import {classNames} from '../class-names.ts';

export type CardProps = {
  title: ReactNode;
  headingLevel?: 2 | 3 | 4;
  raised?: boolean;
  href?: string;
  children: ReactNode;
};

export function Card({title, headingLevel = 3, raised, href, children}: CardProps) {
  const Heading = `h${headingLevel}` as const;
  const className = classNames('zm-card', raised && 'zm-card--raised');
  const content = (
    <>
      <Heading className="zm-card__title zm-type-item-title">{title}</Heading>
      <p className="zm-card__body zm-type-body-sm">{children}</p>
    </>
  );
  return href === undefined ? (
    <div className={className}>{content}</div>
  ) : (
    <a className={className} href={href}>
      {content}
    </a>
  );
}
