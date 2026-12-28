export type PageLink = {href: string; title: string};
export type PageLinksProps = {previous?: PageLink; next?: PageLink; label?: string};

export function PageLinks({previous, next, label}: PageLinksProps) {
  if (!previous && !next) return null;
  return (
    <nav className="zm-pagelinks" aria-label={label ?? 'Pages'}>
      {previous && (
        <a className="zm-pagelinks__prev" rel="prev" href={previous.href}>
          <span className="zm-pagelinks__label zm-type-eyebrow">
            <span aria-hidden="true">←</span> Previous
          </span>
          <span className="zm-pagelinks__title zm-type-ui-strong">{previous.title}</span>
        </a>
      )}
      {next && (
        <a className="zm-pagelinks__next" rel="next" href={next.href}>
          <span className="zm-pagelinks__label zm-type-eyebrow">
            Next <span aria-hidden="true">→</span>
          </span>
          <span className="zm-pagelinks__title zm-type-ui-strong">{next.title}</span>
        </a>
      )}
    </nav>
  );
}
