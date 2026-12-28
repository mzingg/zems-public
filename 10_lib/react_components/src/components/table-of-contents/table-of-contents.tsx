import type {LinkItem} from '../link-item.ts';
import {SectionLabel} from '../section-label/section-label.tsx';

/** Link labels are the keys: keep them unique within the list. */
export type TableOfContentsProps = {links: readonly LinkItem[]; label?: string};

export function TableOfContents({links, label = 'On this page'}: TableOfContentsProps) {
  return (
    <div>
      <SectionLabel size="small">{label}</SectionLabel>
      <nav className="zm-toc" aria-label={label}>
        {links.map((link) => (
          <a key={link.label} className="zm-type-ui" href={link.href}>
            {link.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
