import type {ReactNode} from 'react';
import {ChevronIcon} from '../../icons/icons.tsx';
import type {LibraryColour} from '../library-badge/library-badge.tsx';
import {LibraryBadge} from '../library-badge/library-badge.tsx';
import type {LinkItem} from '../link-item.ts';

export type CompanionRowProps = {
  name: string;
  glyph: string;
  colour?: LibraryColour;
  kind: string;
  coordinate: string;
  description: ReactNode;
  /** Link labels are the keys: keep them unique within the row. */
  links: readonly LinkItem[];
  soon?: boolean;
  open?: boolean;
};

export function CompanionRow({
  name,
  glyph,
  colour,
  kind,
  coordinate,
  description,
  links,
  soon,
  open,
}: CompanionRowProps) {
  return (
    <details className="zm-companion" open={open}>
      <summary className="zm-type-ui">
        <LibraryBadge variant="chip" glyph={glyph} colour={colour} />
        <span className="zm-companion__name zm-type-ui-strong">{name}</span>
        <span className="zm-companion__kind">{kind}</span>
        <ChevronIcon className="zm-chev" />
      </summary>
      <div className="zm-companion__body">
        <code className="zm-coord zm-type-coordinate">{coordinate}</code>
        <p className="zm-type-body-sm">{description}</p>
        <nav className="zm-companion__links zm-type-button" aria-label={`${name} documentation`}>
          {links.map((link) =>
            soon ? (
              <span key={link.label} aria-disabled="true">
                {link.label}
              </span>
            ) : (
              <a key={link.label} href={link.href}>
                {link.label}
              </a>
            )
          )}
        </nav>
      </div>
    </details>
  );
}
