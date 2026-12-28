import {Breadcrumbs, JumpCard, PageLinks} from '@zems/react-components';
import type {Element, Root, RootContent} from 'hast';
import {contentMarkup, inlineMarkup} from '@/app/content-markup';
import {DocLayout} from '@/app/doc-layout';
import {cardColours} from '@/app/library-colours';
import {Markup} from '@/app/markup';
import {type Jump, jumpPage, type JumpPage} from '@/docs-source/jumps';
import type {LibraryContent} from '@/docs-source/library';
import type {NavGroup} from '@/docs-source/navigation';
import type {DocSite} from '@/docs-source/site';
import {pageUrl} from '@/docs-source/sources';

type Section = JumpPage['sections'][number];

const OVERVIEW_ID = 'overview';
const HEADING = /^h[2-6]$/;

function root(children: RootContent[]): Root {
  return {type: 'root', children};
}

function isElement(node: RootContent | undefined, tag: string): node is Element {
  return node?.type === 'element' && node.tagName === tag;
}

function startsBold(node: RootContent | undefined): node is Element {
  return isElement(node, 'p') && isElement(node.children[0], 'strong');
}

/** Prose, with the first two paragraphs of every run that starts with bold text set as two cards side by side. */
function Prose({body, paragraph}: {body: Root; paragraph?: string}) {
  const segments: {cards: boolean; nodes: RootContent[]}[] = [];
  const nodes = body.children as RootContent[];
  let at = 0;
  while (at < nodes.length) {
    let end = at;
    while (startsBold(nodes[end])) end++;
    if (end - at >= 2) {
      segments.push({cards: true, nodes: nodes.slice(at, at + 2)});
      segments.push({cards: false, nodes: nodes.slice(at + 2, end)});
    } else {
      end = Math.max(end, at + 1);
      segments.push({cards: false, nodes: nodes.slice(at, end)});
    }
    at = end;
  }
  const merged = segments.reduce<typeof segments>((all, segment) => {
    const last = all.at(-1);
    if (last && !last.cards && !segment.cards) last.nodes.push(...segment.nodes);
    else if (segment.nodes.length) all.push(segment);
    return all;
  }, []);
  return merged.map((segment, index) =>
    segment.cards ? (
      <div key={index} className="site-cards">
        {segment.nodes.map((node, card) => (
          <div key={card} className="zm-card">
            <Markup html={contentMarkup(root([node]), {paragraph: 'zm-type-body-sm'})} />
          </div>
        ))}
      </div>
    ) : (
      <Markup key={index} html={contentMarkup(root(segment.nodes), {paragraph})} />
    )
  );
}

function Heading({anchor, title, type}: {anchor: string; title: string; type: string}) {
  return (
    <h2 id={anchor} className={type}>
      {title}
    </h2>
  );
}

function BackLink({to}: {to: string}) {
  return (
    <a className="site-back zm-type-caption" href={`#${to}`}>
      ↑ Back to overview
    </a>
  );
}

function asChecks(node: RootContent): RootContent {
  return isElement(node, 'ul') ? {...node, properties: {...node.properties, className: ['site-checks']}} : node;
}

function SplitSection({section, back}: {section: Section; back: string}) {
  const nodes = section.body.children as RootContent[];
  const [first, ...further] = nodes.filter((node) => isElement(node, 'pre'));
  const text = nodes.filter((node) => !isElement(node, 'pre')).map(asChecks);
  return (
    <section className="site-capability">
      <div className="site-split">
        <div>
          <Heading anchor={section.anchor} title={section.title} type="zm-type-item-title" />
          <Markup html={contentMarkup(root(text))} />
        </div>
        {first && <Markup className="site-split-code" html={contentMarkup(root([first]))} />}
      </div>
      {further.length > 0 && <Markup html={contentMarkup(root(further))} />}
      <BackLink to={back} />
    </section>
  );
}

function card(jump: Jump) {
  return (
    <JumpCard
      key={jump.anchor}
      href={`#${jump.anchor}`}
      title={jump.title}
      description={jump.description}
      variant={jump.caution ? 'caution' : 'default'}
    />
  );
}

function neighbours(groups: NavGroup[], current: string) {
  const items = groups.find((group) => group.items.some((item) => item.href === current))?.items ?? [];
  const pages = items.filter((item) => !item.external);
  const at = pages.findIndex((item) => item.href === current);
  const link = (item: (typeof pages)[number] | undefined) => item && {href: item.href, title: item.label};
  return {previous: link(pages[at - 1]), next: link(pages[at + 1])};
}

export function MotivationPage({site, content, slug}: {site: DocSite; content: LibraryContent; slug: string}) {
  const page = site.pages.get(slug)!;
  const source = site.sources.find((candidate) => candidate.slug === slug)!;
  const {lead, overview, jumps, afterJumps, sections} = jumpPage(page, source.sourcePath);
  const heading = (overview.children as RootContent[]).find(
    (node): node is Element => node.type === 'element' && HEADING.test(node.tagName)
  );
  const back = heading ? String(heading.properties.id) : OVERVIEW_ID;
  const splits = slug === `${content.library}/docs/unique-capabilities`;
  const targets = new Map(splits ? jumps.map((jump) => [jump.anchor, jump.caution]) : []);
  return (
    <DocLayout
      groups={site.groups}
      current={pageUrl(slug)}
      library={content.library}
      title={page.title}
      hero={{
        style: cardColours(content.library),
        breadcrumbs: (
          <Breadcrumbs
            trail={[
              {label: 'Home', href: pageUrl('')},
              {label: content.name, href: pageUrl(content.library)},
            ]}
            current="Motivation"
          />
        ),
        lead: <Markup as="p" className="site-lead zm-type-lead" html={inlineMarkup(lead)} />,
      }}
    >
      <div className="site-library" style={cardColours(content.library)}>
        <section id={heading ? undefined : OVERVIEW_ID} className={splits ? 'site-overview' : 'site-strip'}>
          {overview.children.length > 0 && <Markup html={contentMarkup(overview)} />}
          <div className="site-jumps">{jumps.filter((jump) => !jump.caution).map(card)}</div>
          <div className="site-rows">{jumps.filter((jump) => jump.caution).map(card)}</div>
          <div className="site-after">
            <Prose body={afterJumps} paragraph={splits ? 'zm-type-body-sm' : 'zm-type-caption'} />
          </div>
        </section>
        {sections.map((section) =>
          targets.get(section.anchor) === false ? (
            <SplitSection key={section.anchor} section={section} back={back} />
          ) : (
            <section key={section.anchor}>
              <Heading anchor={section.anchor} title={section.title} type="zm-type-section-title" />
              <Prose body={section.body} />
              {targets.has(section.anchor) && <BackLink to={back} />}
            </section>
          )
        )}
        <PageLinks {...neighbours(site.groups, pageUrl(slug))} />
      </div>
    </DocLayout>
  );
}
