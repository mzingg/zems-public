import type {CSSProperties, ReactNode} from 'react';
import {DocNav} from '@/app/doc-nav';
import type {NavGroup} from '@/docs-source/navigation';

export type Hero = {
  breadcrumbs?: ReactNode;
  badge?: ReactNode;
  eyebrow?: string;
  coordinate?: string;
  lead?: ReactNode;
  extra?: ReactNode;
  style?: CSSProperties;
};

export type DocLayoutProps = {
  groups: NavGroup[];
  current: string;
  library: string | null;
  title: string;
  hero?: Hero;
  railTop?: ReactNode;
  children: ReactNode;
};

export function DocLayout({groups, current, library, title, hero = {}, railTop, children}: DocLayoutProps) {
  const {breadcrumbs, badge, eyebrow, coordinate, lead, extra, style} = hero;
  const heading = <h1 className="zm-type-display">{title}</h1>;
  return (
    <div className="site-shell">
      <DocNav groups={groups} current={current} library={library} top={railTop} />
      <main data-testid="main" className="site-main">
        <div className={style ? 'site-hero site-library' : 'site-hero'} style={style}>
          {breadcrumbs}
          {eyebrow && <p className="zm-eyebrow zm-type-eyebrow">{eyebrow}</p>}
          {badge || coordinate ? (
            <div className="site-title">
              {badge}
              <div>
                {heading}
                {coordinate && <code className="zm-coord zm-type-coordinate">{coordinate}</code>}
              </div>
            </div>
          ) : (
            heading
          )}
          {lead}
          {extra}
        </div>
        <article className="site-content">{children}</article>
      </main>
    </div>
  );
}
