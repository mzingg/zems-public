import {Breadcrumbs, CodeBlock, GuideList, LibraryBadge, RowCard} from '@zems/react-components';
import {contentMarkup, inlineMarkup} from '@/app/content-markup';
import {DocLayout} from '@/app/doc-layout';
import {glyph} from '@/app/library-badge';
import {cardColours} from '@/app/library-colours';
import {Markup} from '@/app/markup';
import type {LibraryContent, LibrarySection} from '@/docs-source/library';
import type {DocSite} from '@/docs-source/site';
import {pageUrl} from '@/docs-source/sources';

function Section({id, title, intro, pages, groups}: LibrarySection) {
  return (
    <section>
      <h2 id={id} className="zm-type-section-title">
        {title}
      </h2>
      {intro && <Markup html={contentMarkup(intro.body)} />}
      {pages.length > 0 && (
        <div className="site-rows">
          {pages.map((page) => (
            <RowCard
              key={page.pageHref}
              href={page.pageHref}
              title={page.label}
              description={
                page.description && <Markup as="span" html={inlineMarkup(page.description.body, {links: false})} />
              }
            />
          ))}
        </div>
      )}
      {groups.length > 0 && (
        <div className="site-guides">
          {groups.map((group) => (
            <GuideList
              key={group.title}
              title={group.title}
              links={group.pages.map((page) => ({label: page.label, href: page.pageHref}))}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function LibraryPage({site, content}: {site: DocSite; content: LibraryContent}) {
  const {library, name, coordinate, title, pitch, dependency, sections} = content;
  return (
    <DocLayout
      groups={site.groups}
      current={pageUrl(library)}
      library={library}
      title={title}
      hero={{
        style: cardColours(library),
        breadcrumbs: <Breadcrumbs trail={[{label: 'Home', href: pageUrl('')}]} current={name} />,
        badge: <LibraryBadge glyph={glyph(library)} />,
        coordinate,
        lead: <Markup as="p" className="site-lead zm-type-lead" html={inlineMarkup(pitch.body)} />,
        extra: <CodeBlock language="xml">{dependency}</CodeBlock>,
      }}
    >
      <div className="site-sections">
        {sections.map((section) => (
          <Section key={section.id} {...section} />
        ))}
      </div>
    </DocLayout>
  );
}
