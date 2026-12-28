import type {LinkItem} from '../link-item.ts';
import {SectionLabel} from '../section-label/section-label.tsx';

/** Link labels are the keys: keep them unique within the list. */
export type GuideListProps = {title: string; links: readonly LinkItem[]; headingLevel?: 2 | 3 | 4};

export function GuideList({title, links, headingLevel = 3}: GuideListProps) {
  const heading = `h${headingLevel}` as const;
  return (
    <div className="zm-glist">
      <SectionLabel as={heading} size="small">
        {title}
      </SectionLabel>
      {links.map((link) => (
        <a key={link.label} href={link.href}>
          {link.label}
        </a>
      ))}
    </div>
  );
}
