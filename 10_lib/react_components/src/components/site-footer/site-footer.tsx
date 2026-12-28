import {Fragment} from 'react';
import type {ReactNode} from 'react';
import type {LinkItem} from '../link-item.ts';

/** Link labels are the keys: keep them unique within the list. */
export type SiteFooterProps = {children: ReactNode; links?: readonly LinkItem[]};

export function SiteFooter({children, links = []}: SiteFooterProps) {
  return (
    <footer className="zm-footer">
      <div className="zm-footer__inner zm-type-ui">
        <span>{children}</span>
        {links.length > 0 && (
          <span>
            {links.map((link, index) => (
              <Fragment key={link.label}>
                {index > 0 && ' · '}
                <a href={link.href}>{link.label}</a>
              </Fragment>
            ))}
          </span>
        )}
      </div>
    </footer>
  );
}
