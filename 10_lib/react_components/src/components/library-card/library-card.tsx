import type {ReactNode} from 'react';
import {Button} from '../button/button.tsx';
import type {ButtonVariant} from '../button/button.tsx';
import {classNames} from '../class-names.ts';
import {CompanionRow} from '../companion-row/companion-row.tsx';
import type {CompanionRowProps} from '../companion-row/companion-row.tsx';
import {LibraryBadge} from '../library-badge/library-badge.tsx';
import {SectionLabel} from '../section-label/section-label.tsx';

export type LibraryAction = {label: string; href: string; variant?: ButtonVariant};
export type LibraryCardProps = {
  name: string;
  glyph: string;
  colour?: 'value' | 'tree';
  blue?: boolean;
  href?: string;
  coordinate: string;
  description: ReactNode;
  code?: ReactNode;
  /** Action labels are the keys: keep them unique within the card. */
  actions: readonly LibraryAction[];
  /** Companion names are the keys: keep them unique within the card. */
  companions?: readonly CompanionRowProps[];
  soon?: boolean;
  headingLevel?: 2 | 3 | 4;
};

export function LibraryCard({
  name,
  glyph,
  colour = 'value',
  blue,
  href,
  coordinate,
  description,
  code,
  actions,
  companions,
  soon,
  headingLevel = 3,
}: LibraryCardProps) {
  const Heading = `h${headingLevel}` as const;
  const linked = href !== undefined && !soon;
  return (
    <article
      className={classNames(
        'zm-card',
        'zm-card--raised',
        'zm-libcard',
        colour === 'tree' && 'zm-libcard--tree',
        blue && 'zm-libcard--blue'
      )}
    >
      {soon && (
        <>
          <span className="zm-soon" aria-hidden="true" />
          <span className="zm-soon zm-soon--label">
            <span className="zm-type-eyebrow-sm">Soon</span>
          </span>
        </>
      )}
      <div className="zm-libcard__head">
        <LibraryBadge glyph={glyph} colour={colour} />
        <div style={{minWidth: 0}}>
          <Heading className={classNames('zm-libcard__title', !linked && 'zm-card__title', 'zm-type-card-title')}>
            {linked ? (
              <a href={href}>
                {name}
                <span className="zm-libcard__arrow zm-type-item-title" aria-hidden="true">
                  →
                </span>
              </a>
            ) : (
              name
            )}
          </Heading>
          <code className="zm-coord zm-type-coordinate">{coordinate}</code>
        </div>
      </div>
      <p className="zm-libcard__desc zm-type-body">{description}</p>
      {code}
      <nav className="zm-libcard__actions" aria-label={`${name} documentation`}>
        {actions.map((action) => (
          <Button key={action.label} variant={action.variant} href={action.href} disabled={soon}>
            {action.label}
          </Button>
        ))}
      </nav>
      {companions && companions.length > 0 && (
        <>
          <SectionLabel size="small" className="zm-libcard__companions">
            Companions
          </SectionLabel>
          {companions.map((companion) => (
            <CompanionRow key={companion.name} {...companion} />
          ))}
        </>
      )}
    </article>
  );
}
