import ZEMS_MARK from 'virtual:zems-mark';
import type {LinkItem} from '../link-item.ts';
import {SearchField} from '../search-field/search-field.tsx';
import type {SearchFieldProps} from '../search-field/search-field.tsx';

const MARK_SIZE = '28';

/** Link labels are the keys: keep them unique within the list. */
export type SiteHeaderProps = {homeHref?: string; search?: SearchFieldProps; links?: readonly LinkItem[]};

export function SiteHeader({homeHref = '/', search, links = []}: SiteHeaderProps) {
  return (
    <header className="zm-header">
      <div className="zm-header__inner">
        <a className="zm-brand zm-type-item-title" href={homeHref}>
          <img src={ZEMS_MARK} width={MARK_SIZE} height={MARK_SIZE} alt="" />
          ZEMS
        </a>
        {search && (
          <div className="zm-header__search">
            <SearchField {...search} />
          </div>
        )}
        {links.map((link) => (
          <a key={link.label} className="zm-header__link zm-type-body-sm" href={link.href}>
            {link.label}
          </a>
        ))}
      </div>
    </header>
  );
}
