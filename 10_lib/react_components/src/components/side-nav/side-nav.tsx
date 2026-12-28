import {ChevronIcon} from '../../icons/icons.tsx';
import {classNames} from '../class-names.ts';
import type {LinkItem} from '../link-item.ts';
import {SectionLabel} from '../section-label/section-label.tsx';

export type NavLink = LinkItem & {current?: boolean};
export type NavSubgroup = {label: string; links: readonly NavLink[]; open?: boolean};
export type NavGroup = {label: string; entries: readonly (NavLink | NavSubgroup)[]};
/** Group, entry and link labels are the keys: keep them unique within their list. */
export type SideNavProps = {label: string; groups: readonly NavGroup[]; home?: boolean};

function NavAnchor({label, href, current}: NavLink) {
  return (
    <a className={current ? 'zm-type-ui-strong' : 'zm-type-ui'} href={href} aria-current={current ? 'page' : undefined}>
      {label}
    </a>
  );
}

function NavEntry({entry}: {entry: NavLink | NavSubgroup}) {
  if (!('links' in entry)) return <NavAnchor {...entry} />;
  return (
    <details className="zm-navgroup" open={entry.open}>
      <summary className="zm-type-tag">
        {entry.label}
        <ChevronIcon className="zm-chev" />
      </summary>
      {entry.links.map((link) => (
        <NavAnchor key={link.label} {...link} />
      ))}
    </details>
  );
}

export function SideNav({label, groups, home}: SideNavProps) {
  return (
    <nav className={classNames('zm-nav', home && 'zm-nav--home')} aria-label={label}>
      {groups.map((group) => (
        <div key={group.label}>
          <SectionLabel size="small" className="zm-nav__label">
            {group.label}
          </SectionLabel>
          {group.entries.map((entry) => (
            <NavEntry key={entry.label} entry={entry} />
          ))}
        </div>
      ))}
    </nav>
  );
}
