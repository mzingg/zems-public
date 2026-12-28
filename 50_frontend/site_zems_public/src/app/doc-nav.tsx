import {SideNav} from '@zems/react-components';
import type {NavGroup} from '@/docs-source/navigation';
import type {ReactNode} from 'react';
import {railColours} from '@/app/library-colours';

type DocNavProps = {groups: NavGroup[]; current: string; library?: string | null; top?: ReactNode};

export function DocNav({groups, current, library = null, top}: DocNavProps) {
  const isCurrent = (item: NavGroup['items'][number]) => !item.external && item.href === current;
  const holding = groups.findIndex((group) => group.items.some(isCurrent));
  const open = Math.max(holding, 0);
  return (
    <div
      className="site-rail"
      data-testid="doc-nav"
      data-library={library ?? undefined}
      style={library ? railColours(library) : undefined}
    >
      {top}
      <SideNav
        label="Documentation"
        home={library === null}
        groups={[
          {
            label: 'Documentation',
            entries: groups.map((group, index) => ({
              label: group.label,
              open: index === open,
              links: group.items.map((item) => ({label: item.label, href: item.href, current: isCurrent(item)})),
            })),
          },
        ]}
      />
    </div>
  );
}
