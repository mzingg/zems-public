export type Crumb = {label: string; href: string};
export type BreadcrumbsProps = {trail: readonly Crumb[]; current: string; label?: string};

export function Breadcrumbs({trail, current, label}: BreadcrumbsProps) {
  return (
    <nav className="zm-crumbs zm-type-ui" aria-label={label ?? 'Breadcrumb'}>
      <ol>
        {trail.map((crumb) => (
          <li key={crumb.href}>
            <a href={crumb.href}>{crumb.label}</a>
          </li>
        ))}
        <li>
          <span aria-current="page">{current}</span>
        </li>
      </ol>
    </nav>
  );
}
