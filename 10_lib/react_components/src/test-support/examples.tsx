import type {ReactElement} from 'react';
import {Breadcrumbs} from '../components/breadcrumbs/breadcrumbs.tsx';
import {Button, TextLink} from '../components/button/button.tsx';
import {Callout} from '../components/callout/callout.tsx';
import {Card} from '../components/card/card.tsx';
import {Checkbox} from '../components/checkbox/checkbox.tsx';
import {CodeBlock, InlineCode, Syntax} from '../components/code-block/code-block.tsx';
import {CompanionRow} from '../components/companion-row/companion-row.tsx';
import {EssayItem} from '../components/essay-item/essay-item.tsx';
import {FaqItem} from '../components/faq-item/faq-item.tsx';
import {GuideList} from '../components/guide-list/guide-list.tsx';
import {JumpCard} from '../components/jump-card/jump-card.tsx';
import {LibraryBadge} from '../components/library-badge/library-badge.tsx';
import {LibraryCard} from '../components/library-card/library-card.tsx';
import {PageLinks} from '../components/page-links/page-links.tsx';
import {RowCard} from '../components/row-card/row-card.tsx';
import {SearchField} from '../components/search-field/search-field.tsx';
import {SectionLabel} from '../components/section-label/section-label.tsx';
import {Select} from '../components/select/select.tsx';
import {SideNav} from '../components/side-nav/side-nav.tsx';
import {SiteFooter} from '../components/site-footer/site-footer.tsx';
import {SiteHeader} from '../components/site-header/site-header.tsx';
import {Table} from '../components/table/table.tsx';
import {TableOfContents} from '../components/table-of-contents/table-of-contents.tsx';
import {Tabs} from '../components/tabs/tabs.tsx';
import {Tag} from '../components/tag/tag.tsx';
import {TextField} from '../components/text-field/text-field.tsx';

type Row = {name: string; size: number};

const ROWS: readonly Row[] = [
  {name: 'value', size: 12},
  {name: 'tree', size: 7},
];

/** One representative element per component, keyed by the component's kebab-case name. */
export const EXAMPLES: Readonly<Record<string, () => ReactElement>> = {
  button: () => (
    <div>
      <Button variant="primary" href="/start">
        Start
      </Button>
      <Button>Plain</Button>
      <Button disabled>Off</Button>
      <TextLink href="/more">More</TextLink>
    </div>
  ),
  'search-field': () => <SearchField label="Search the docs" placeholder="Find" name="q" defaultValue="tree" />,
  'code-block': () => (
    <div>
      <CodeBlock>
        <Syntax kind="keyword">var</Syntax> x = <Syntax kind="number">1</Syntax>;
      </CodeBlock>
      <CodeBlock plain>plain text</CodeBlock>
      <InlineCode>x</InlineCode>
    </div>
  ),
  'section-label': () => (
    <div>
      <SectionLabel as="h2">Libraries</SectionLabel>
      <SectionLabel size="small">Small</SectionLabel>
    </div>
  ),
  callout: () => (
    <div>
      <Callout variant="note" title="Note">
        Body
      </Callout>
      <Callout variant="caution" title="Careful">
        Body
      </Callout>
    </div>
  ),
  table: () => (
    <Table
      label="Modules"
      caption="Module sizes"
      columns={[
        {key: 'name', header: 'Name', cell: (r: Row) => r.name},
        {key: 'size', header: 'Size', numeric: true, cell: (r: Row) => r.size},
      ]}
      rows={ROWS}
      rowKey={(r) => r.name}
    />
  ),
  tabs: () => (
    <Tabs
      label="Add the dependency"
      panels={[
        {id: 'dep-maven', label: 'Maven', content: <p>mvn</p>},
        {id: 'dep-gradle', label: 'Gradle', content: <p>gradle</p>},
      ]}
    />
  ),
  breadcrumbs: () => (
    <Breadcrumbs
      trail={[
        {label: 'Home', href: '/'},
        {label: 'Docs', href: '/docs'},
      ]}
      current="Tabs"
    />
  ),
  'page-links': () => <PageLinks previous={{href: '/a', title: 'Alpha'}} next={{href: '/c', title: 'Gamma'}} />,
  card: () => (
    <div>
      <Card title="Plain">Body</Card>
      <Card title="Raised" raised>
        Body
      </Card>
      <Card title="Link" href="/x">
        Body
      </Card>
    </div>
  ),
  tag: () => (
    <div>
      <Tag>Neutral</Tag>
      <Tag variant="notice">Notice</Tag>
    </div>
  ),
  'text-field': () => (
    <div>
      <TextField id="name" label="Name" hint="Your name" />
      <TextField id="mail" label="Mail" type="email" error="Not an address" />
    </div>
  ),
  checkbox: () => (
    <div>
      <Checkbox label="Agree" />
      <Checkbox label="Agreed" defaultChecked />
      <Checkbox label="Locked" disabled />
    </div>
  ),
  select: () => (
    <Select
      id="build"
      label="Build tool"
      hint="Pick one"
      options={[
        {value: 'mvn', label: 'Maven'},
        {value: 'gradle', label: 'Gradle'},
        {value: 'ant', label: 'Ant', disabled: true},
      ]}
    />
  ),
  'site-header': () => (
    <SiteHeader
      search={{label: 'Search the docs'}}
      links={[{label: 'GitHub', href: 'https://github.com/mzingg/zems-public'}]}
    />
  ),
  'site-footer': () => (
    <SiteFooter
      links={[
        {label: 'Contributing', href: '/contributing'},
        {label: 'llms.txt', href: '/llms.txt'},
      ]}
    >
      Apache License 2.0
    </SiteFooter>
  ),
  'side-nav': () => (
    <SideNav
      label="value documentation"
      groups={[
        {label: 'value', entries: [{label: 'Overview', href: '/value'}]},
        {
          label: 'Guides',
          entries: [
            {label: 'Motivation', href: '/m', current: true},
            {label: 'Model', open: true, links: [{label: 'Explicit state', href: '/g/state'}]},
            {label: 'Data types', links: [{label: 'Collections', href: '/g/collections'}]},
          ],
        },
      ]}
    />
  ),
  'row-card': () => <RowCard href="/guides/start" title="Get started" description="The first steps." />,
  'jump-card': () => (
    <div>
      <JumpCard href="#install" title="Install" description="Add the dependency." />
      <JumpCard href="#limits" title="Known limits" description="Read before use." variant="caution" />
    </div>
  ),
  'guide-list': () => (
    <GuideList
      title="Model"
      links={[
        {label: 'Explicit state', href: '/g/state'},
        {label: 'Errors as values', href: '/g/errors'},
      ]}
    />
  ),
  'table-of-contents': () => (
    <TableOfContents
      links={[
        {label: 'Install', href: '#install'},
        {label: 'Use', href: '#use'},
      ]}
    />
  ),
  'library-card': () => (
    <LibraryCard
      name="value"
      glyph="V"
      href="/value"
      coordinate="dev.zems:value"
      description="Values as data."
      code={<CodeBlock language="java">{'Value<String> v = Value.of("a"); // one'}</CodeBlock>}
      actions={[
        {label: 'Get started', href: '/value/start', variant: 'primary'},
        {label: 'Javadoc', href: '/value/javadoc'},
      ]}
      companions={[
        {
          name: 'value_io',
          glyph: 'vi',
          kind: 'Companion',
          coordinate: 'dev.zems:value_io',
          description: 'Reads and writes values.',
          links: [{label: 'Guide', href: '/value-io/guide'}],
        },
      ]}
    />
  ),
  'companion-row': () => (
    <CompanionRow
      name="value_io"
      glyph="vi"
      kind="Companion"
      coordinate="dev.zems:value_io"
      description="Reads and writes values."
      links={[{label: 'Guide', href: '/value-io/guide'}]}
      open
    />
  ),
  'faq-item': () => (
    <FaqItem
      question="Can I use it at work?"
      answer="Yes, under the Apache License 2.0."
      name="faq"
      link={{label: 'Read the licence', href: '/licence'}}
    >
      <p>You may use it.</p>
    </FaqItem>
  ),
  'essay-item': () => (
    <EssayItem
      href="/essays/one"
      date="2026-12-01"
      dateLabel="1 December 2026"
      title="Values as data"
      summary="Why values carry their type."
    />
  ),
  'library-badge': () => (
    <div>
      <LibraryBadge glyph="V" />
      <LibraryBadge glyph="vt" colour="tree" variant="chip" />
    </div>
  ),
};
