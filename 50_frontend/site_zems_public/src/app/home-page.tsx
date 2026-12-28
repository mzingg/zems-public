import {CodeBlock, EssayItem, FaqItem, LibraryCard, SectionLabel} from '@zems/react-components';
import {inlineMarkup, contentMarkup} from '@/app/content-markup';
import {DocLayout} from '@/app/doc-layout';
import {glyph} from '@/app/library-badge';
import {cardColours} from '@/app/library-colours';
import {Markup} from '@/app/markup';
import type {HomeContent, KeyFact} from '@/docs-source/home';
import type {LibraryContent} from '@/docs-source/library';
import type {DocSite} from '@/docs-source/site';
import {pageUrl} from '@/docs-source/sources';

const DATE = new Intl.DateTimeFormat('en-GB', {dateStyle: 'long', timeZone: 'UTC'});

function KeyFacts({label, keyFacts}: {label: string; keyFacts: KeyFact[]}) {
  return (
    <section className="site-key-facts">
      <SectionLabel as="h2" size="small">
        {label}
      </SectionLabel>
      {keyFacts.map(({title, answer, details, link}) => (
        <FaqItem
          key={title}
          name="key-facts"
          flyout
          question={title}
          answer={<Markup as="span" html={inlineMarkup(answer.body)} />}
          link={link ? {label: link.label, href: link.pageHref} : undefined}
        >
          <Markup html={contentMarkup(details.body, {paragraph: 'zm-type-body-sm'})} />
        </FaqItem>
      ))}
    </section>
  );
}

function Card({content}: {content: LibraryContent}) {
  const {library, name, coordinate, pitch, sample, actions, companions} = content;
  return (
    <div className="site-library" style={cardColours(library)}>
      <LibraryCard
        name={name}
        glyph={glyph(library)}
        href={pageUrl(library)}
        coordinate={coordinate}
        description={<Markup as="span" html={inlineMarkup(pitch.body)} />}
        code={<CodeBlock language="java">{sample}</CodeBlock>}
        actions={actions.map((action, index) => ({
          label: action.label,
          href: action.pageHref,
          variant: index === 0 ? 'primary' : 'secondary',
        }))}
        companions={companions.map((companion) => ({
          name: companion.name,
          glyph: glyph(companion.name),
          kind: companion.kind,
          coordinate: companion.coordinate,
          description: companion.description,
          links: [{label: companion.link.label, href: companion.link.pageHref}],
        }))}
      />
    </div>
  );
}

function Content({home}: {home: HomeContent}) {
  return (
    <div>
      <section id="libraries" className="site-stack">
        <SectionLabel as="h2">{home.librariesLabel}</SectionLabel>
        {home.libraries.map((library) => (
          <Card key={library.library} content={library} />
        ))}
      </section>
      <section id="essays">
        <SectionLabel as="h2">{home.essaysLabel}</SectionLabel>
        {home.essays.map(({date, slug, title, summary}) => (
          <EssayItem
            key={slug}
            href={pageUrl(slug)}
            date={date}
            dateLabel={DATE.format(new Date(date))}
            title={title}
            summary={summary}
          />
        ))}
      </section>
    </div>
  );
}

export function HomePage({site}: {site: DocSite}) {
  const {home} = site;
  return (
    <DocLayout
      groups={site.groups}
      current={pageUrl('')}
      library={null}
      title={home.title}
      hero={{
        eyebrow: home.eyebrow,
        lead: <Markup as="p" className="site-lead zm-type-lead" html={inlineMarkup(home.lead.body)} />,
      }}
      railTop={<KeyFacts label={home.keyFactsLabel} keyFacts={home.keyFacts} />}
    >
      <Content home={home} />
    </DocLayout>
  );
}
