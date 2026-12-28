import type {ReactNode} from 'react';
import {
  Breadcrumbs,
  Button,
  Callout,
  Card,
  Checkbox,
  CodeBlock,
  CompanionRow,
  EssayItem,
  FaqItem,
  GuideList,
  InlineCode,
  JumpCard,
  LibraryBadge,
  LibraryCard,
  PageLinks,
  RowCard,
  SearchField,
  SectionLabel,
  Select,
  SideNav,
  SiteFooter,
  SiteHeader,
  Syntax,
  Table,
  TableOfContents,
  Tabs,
  Tag,
  TextField,
  TextLink,
} from '../src/index.ts';
import type {CompanionRowProps} from '../src/index.ts';

type Library = {name: string; purpose: string; classes: string};

const LIBRARIES: readonly Library[] = [
  {name: 'value', purpose: 'Typed values instead of null and Optional', classes: '412'},
  {name: 'tree', purpose: 'Concurrent in-memory tree', classes: '1,038'},
  {name: 'value_io', purpose: 'Read and write values as JSON', classes: '96'},
];

const LIBRARY_OPTIONS = [
  {value: 'value', label: 'value'},
  {value: 'tree', label: 'tree'},
  {value: 'value_io', label: 'value_io'},
];

const JDK_OPTIONS = [
  {value: '', label: 'Choose a JDK'},
  {value: '25', label: '25'},
  {value: '26', label: '26'},
];

const MAVEN = '<dependency>\n  <groupId>dev.zems.lib</groupId>\n  <artifactId>value</artifactId>\n</dependency>';
const JAVA_SAMPLE =
  '// no exception\nValue<LocalDate> when = Value.localDateOf("2026-13-99");\n// handled here\n' +
  'LocalDate date = when.asLocalDate().orElse(LocalDate.of(2026, 1, 1));';
const GRADLE = 'implementation("dev.zems.lib:value")';
const JBANG = '//DEPS dev.zems.lib:value';

const VALUE_COMPANIONS: readonly CompanionRowProps[] = [
  {
    name: 'value_io',
    glyph: 'vi',
    kind: 'I/O',
    coordinate: 'dev.zems.lib:value_io',
    description: 'Records to JSON or binary CBOR and back, with a wire shape for free.',
    links: [
      {label: 'Getting started', href: '#value-io-start'},
      {label: 'Javadoc', href: '#value-io-javadoc'},
    ],
  },
  {
    name: 'value_test_support',
    glyph: 'vt',
    kind: 'Test support',
    coordinate: 'dev.zems.lib:value_test_support',
    description: 'AssertJ assertions for values and a round-trip harness, for your test scope.',
    links: [
      {label: 'Getting started', href: '#value-test-start'},
      {label: 'Javadoc', href: '#value-test-javadoc'},
    ],
  },
];

const MODEL_GUIDES = [
  {label: 'Explicit state', href: '#state'},
  {label: 'Errors as values', href: '#errors'},
  {label: 'Transform and recover', href: '#transform'},
];

const DATA_TYPE_GUIDES = [
  {label: 'Collections', href: '#collections'},
  {label: 'Type names as data', href: '#type-names'},
];

function dependencyPanels(prefix: string) {
  return [
    {id: `${prefix}maven`, label: 'Maven', content: <CodeBlock plain>{MAVEN}</CodeBlock>},
    {id: `${prefix}gradle`, label: 'Gradle', content: <CodeBlock plain>{GRADLE}</CodeBlock>},
    {id: `${prefix}jbang`, label: 'JBang', content: <CodeBlock plain>{JBANG}</CodeBlock>},
  ];
}

function Section({name, width, children}: {name: string; width?: string; children: ReactNode}) {
  return (
    <section data-testid={`preview-${name}`}>
      <div className="zm-demo" style={width ? {maxWidth: width} : undefined}>
        {children}
      </div>
    </section>
  );
}

export function Preview() {
  return (
    <>
      <nav className="zm-demo" aria-label="Preview pages">
        <div className="zm-row">
          <TextLink href="/">Hydrated page</TextLink>
          <TextLink href="/static.html">Static page</TextLink>
        </div>
      </nav>
      <Section name="button">
        <div className="zm-row">
          <Button variant="primary" href="#">
            Getting started
          </Button>
          <Button href="#">Javadoc</Button>
          <Button href="#">Unique capabilities</Button>
        </div>
        <div className="zm-row">
          <Button variant="primary" href="#" disabled>
            Getting started
          </Button>
          <Button href="#" disabled>
            Javadoc
          </Button>
          <Button variant="primary" disabled>
            Submit
          </Button>
          <TextLink href="#">Text link</TextLink>
        </div>
      </Section>
      <Section name="search-field" width="300px">
        <SearchField />
      </Section>
      <Section name="code-block" width="720px">
        <CodeBlock language="java">{JAVA_SAMPLE}</CodeBlock>
        <CodeBlock plain>
          <Syntax kind="keyword">var</Syntax> plain = <Syntax kind="string">"plain variant"</Syntax>;
        </CodeBlock>
        <p className="zm-type-prose" style={{margin: 0}}>
          Call <InlineCode>asLocalDate()</InlineCode> to read the value back.
        </p>
      </Section>
      <Section name="section-label">
        <SectionLabel as="h2">Libraries</SectionLabel>
        <SectionLabel size="small">Companions</SectionLabel>
      </Section>
      <Section name="callout" width="640px">
        <Callout variant="note" title="Zero third-party dependencies">
          Every ZEMS library runs on the JDK alone. Nothing else reaches your classpath.
        </Callout>
        <Callout variant="caution" title="Preview feature in JDK 28">
          The API may change before it is final. Pin the JDK version in your build.
        </Callout>
      </Section>
      <Section name="table" width="720px">
        <Table
          label="Library facts"
          caption="Libraries and their size"
          columns={[
            {key: 'name', header: 'Library', cell: (row: Library) => row.name},
            {key: 'purpose', header: 'Purpose', cell: (row: Library) => row.purpose},
            {key: 'classes', header: 'Classes', numeric: true, cell: (row: Library) => row.classes},
          ]}
          rows={LIBRARIES}
          rowKey={(row) => row.name}
        />
      </Section>
      <Section name="tabs" width="640px">
        <SectionLabel>Enhanced</SectionLabel>
        <Tabs label="Add the dependency" panels={dependencyPanels('dep-')} />
        <SectionLabel>Without script</SectionLabel>
        <Tabs label="Add the dependency (static)" panels={dependencyPanels('dep-static-')} enhance={false} />
      </Section>
      <Section name="breadcrumbs">
        <Breadcrumbs
          trail={[
            {label: 'Home', href: '#home'},
            {label: 'Libraries', href: '#libraries'},
            {label: 'value', href: '#value'},
          ]}
          current="Getting started"
        />
        <Breadcrumbs trail={[{label: 'Home', href: '#home'}]} current="Motivation" label="Breadcrumb (two levels)" />
      </Section>
      <Section name="page-links" width="720px">
        <PageLinks
          previous={{href: '#previous', title: 'Getting started'}}
          next={{href: '#next', title: 'Unique capabilities'}}
        />
        <PageLinks next={{href: '#start', title: 'Getting started'}} label="Pages (next only)" />
      </Section>
      <Section name="card" width="720px">
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 'var(--zm-space-5)'}}>
          <Card title="Plain card">A grey card with a hairline. No shadow, no link.</Card>
          <Card title="Raised card" raised>
            Adds the card shadow to lift it off the ground.
          </Card>
          <Card title="Link card" raised href="#card">
            The whole card is one link. Hover for the next step.
          </Card>
        </div>
      </Section>
      <Section name="tag">
        <div className="zm-row">
          <Tag>Stable</Tag>
          <Tag>No JEP yet</Tag>
          <Tag variant="notice">Preview in JDK 28</Tag>
          <Tag variant="notice">Incubator</Tag>
        </div>
      </Section>
      <Section name="text-field" width="360px">
        <TextField
          id="tf-name"
          label="Library name"
          placeholder="value"
          hint="Lowercase, as in the Maven coordinate."
        />
        <TextField id="tf-ver" label="Version" defaultValue="1.0" error="Enter a version such as 1.0.0." />
        <TextField id="tf-off" label="Group" defaultValue="dev.zems.lib" disabled />
      </Section>
      <Section name="checkbox">
        <Checkbox label="Include the tree library" />
        <Checkbox label="Include the value library" defaultChecked />
        <Checkbox label="Include a retired library" disabled />
        <Checkbox label="Required by the build" defaultChecked disabled />
      </Section>
      <Section name="select" width="360px">
        <Select id="sel-lib" label="Library" options={LIBRARY_OPTIONS} />
        <Select id="sel-jdk" label="JDK" options={JDK_OPTIONS} error="Choose a JDK to continue." />
        <Select id="sel-off" label="Build tool" options={[{value: 'maven', label: 'Maven'}]} disabled />
      </Section>
      <Section name="site-header">
        <SiteHeader homeHref="#" links={[{label: 'GitHub', href: '#github'}]} />
      </Section>
      <Section name="site-footer">
        <SiteFooter
          links={[
            {label: 'Contributing', href: '#contributing'},
            {label: 'llms.txt', href: '#llms'},
          ]}
        >
          Apache License 2.0. Released versions are listed on the <a href="#releases">GitHub releases</a> page.
        </SiteFooter>
      </Section>
      <Section name="side-nav" width="260px">
        <SideNav
          label="value documentation"
          groups={[
            {label: 'value', entries: [{label: 'Overview', href: '#overview'}]},
            {
              label: 'Motivation',
              entries: [
                {label: 'Unique capabilities', href: '#capabilities'},
                {label: 'Where the JDK is heading', href: '#heading', current: true},
              ],
            },
            {
              label: 'Guides',
              entries: [
                {
                  label: 'Model',
                  open: true,
                  links: [
                    {label: 'Explicit state', href: '#state'},
                    {label: 'Errors as values', href: '#errors'},
                    {label: 'Transform and recover', href: '#transform', current: true},
                  ],
                },
                {label: 'Data types', links: DATA_TYPE_GUIDES},
              ],
            },
          ]}
        />
        <SideNav
          label="documentation home"
          home
          groups={[{label: 'Libraries', entries: [{label: 'value', href: '#value', current: true}]}]}
        />
      </Section>
      <Section name="row-card" width="720px">
        <div style={{display: 'flex', flexDirection: 'column', gap: 'var(--zm-space-2)'}}>
          <RowCard
            href="#capabilities"
            title="Unique capabilities"
            description="Six capabilities, and where it asks more of you."
          />
          <RowCard
            href="#heading"
            title="Where the JDK is heading, and where this library stands"
            description="Valhalla, declared serialisation, the JDK's JSON API."
          />
        </div>
      </Section>
      <Section name="jump-card" width="720px">
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--zm-space-2)'}}>
          <JumpCard href="#optional" title="Multi-state Optional" description="Seven states instead of empty" />
          <JumpCard href="#json" title="JSON as data" description="Read documents without exceptions" />
        </div>
        <JumpCard
          variant="caution"
          href="#limits"
          title="Where it asks more of you"
          description="· the trade-offs, before you choose"
        />
      </Section>
      <Section name="guide-list">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, var(--zm-rail-min)), 1fr))',
            gap: 'var(--zm-space-7) calc(var(--zm-space-5) * 2)',
          }}
        >
          <GuideList title="Model" links={MODEL_GUIDES} />
          <GuideList title="Data types" links={DATA_TYPE_GUIDES} />
        </div>
      </Section>
      <Section name="table-of-contents" width="260px">
        <TableOfContents
          links={[
            {label: 'Map a present value', href: '#map'},
            {label: 'Recover from an error', href: '#recover'},
            {label: 'Chain transformations', href: '#chain'},
            {label: 'When to stop', href: '#stop'},
          ]}
        />
      </Section>
      <Section name="library-card" width="760px">
        <LibraryCard
          name="value"
          glyph="v"
          href="#value"
          coordinate="dev.zems.lib:value"
          description="Immutable value types for Java. They are built to become value classes when Project Valhalla is released. Each value holds its own state, such as null or an error, so bad input does not throw an exception where it is parsed. Instead, the error stays with the data, and you handle it where you use the data."
          code={<CodeBlock language="java">{JAVA_SAMPLE}</CodeBlock>}
          actions={[
            {label: 'Getting started', href: '#start', variant: 'primary'},
            {label: 'Javadoc', href: '#javadoc'},
            {label: 'Unique capabilities', href: '#capabilities'},
          ]}
          companions={VALUE_COMPANIONS}
        />
        <LibraryCard
          name="tree"
          glyph="t"
          colour="tree"
          coordinate="dev.zems.lib:tree"
          description="A hierarchical tree of typed values for Java with subtree inheritance, lazy resolution and a built-in persistence engine inspired by the Java Content Repository (JCR)."
          actions={[
            {label: 'Getting started', href: '#tree-start', variant: 'primary'},
            {label: 'Javadoc', href: '#tree-javadoc'},
          ]}
          soon
        />
        <LibraryCard
          name="value"
          glyph="v"
          blue
          coordinate="dev.zems.lib:value"
          description="The same card on the blue tint."
          actions={[{label: 'Getting started', href: '#start', variant: 'primary'}]}
        />
      </Section>
      <Section name="companion-row" width="640px">
        <div>
          <CompanionRow {...VALUE_COMPANIONS[0]} open />
          <CompanionRow
            name="tree_benchmark"
            glyph="tb"
            colour="tree"
            kind="Benchmark"
            coordinate="dev.zems.quality:tree_benchmark"
            description="A command-line benchmark harness: predefined trees × usage profiles × standard operations, written as snapshots you can diff across runs."
            links={[{label: 'Getting started', href: '#tree-benchmark'}]}
            soon
          />
        </div>
      </Section>
      <Section name="faq-item" width="320px">
        <FaqItem
          name="faq"
          question="Can I use it at work?"
          answer="Yes, under the Apache License 2.0."
          link={{label: 'Read the licence', href: '#licence'}}
        >
          <p>
            You may use, change and redistribute the libraries, also commercially. Keep the licence and the notices, and
            mark the files you changed.
          </p>
        </FaqItem>
        <FaqItem
          name="faq"
          open
          question="Can my coding agent use it?"
          answer="Yes. Every page is also plain markdown."
          link={{label: 'Open llms.txt', href: '#llms'}}
        >
          <p>
            Each page is served as raw markdown at its address plus <InlineCode>.md</InlineCode>, and{' '}
            <InlineCode>llms.txt</InlineCode> lists all of them.
          </p>
        </FaqItem>
        <FaqItem
          flyout
          question="Where does the flyout open?"
          answer="Beside the item on a wide page."
          link={{label: 'Read more', href: '#more'}}
        >
          <p>On a narrow page the panel falls back to the inline look.</p>
        </FaqItem>
      </Section>
      <Section name="essay-item" width="720px">
        <EssayItem
          href="#essay"
          date="2026-11-09"
          dateLabel="9 November 2026"
          title="Self-Reinforcing Agentic Delivery"
          summary="How a delivery process run by coding agents could improve itself: humans steer, agents deliver, checks verify the facts, every delivery ends in a retrospective."
        />
      </Section>
      <Section name="library-badge">
        <div className="zm-row" style={{gap: 'var(--zm-space-3)'}}>
          <LibraryBadge glyph="v" />
          <LibraryBadge glyph="t" colour="tree" />
          <LibraryBadge glyph="f" colour="fuchsia" />
          <LibraryBadge glyph="c" colour="cyan" />
          <LibraryBadge glyph="l" colour="leaf" />
          <LibraryBadge glyph="p" colour="pink" />
        </div>
        <div className="zm-row" style={{gap: 'var(--zm-space-3)'}}>
          <LibraryBadge variant="chip" glyph="vi" />
          <LibraryBadge variant="chip" glyph="vt" />
          <LibraryBadge variant="chip" glyph="tt" colour="tree" />
          <LibraryBadge variant="chip" glyph="tb" colour="tree" />
          <LibraryBadge variant="chip" glyph="··" colour="fuchsia" />
          <LibraryBadge variant="chip" glyph="··" colour="cyan" />
          <LibraryBadge variant="chip" glyph="··" colour="leaf" />
          <LibraryBadge variant="chip" glyph="··" colour="pink" />
        </div>
      </Section>
    </>
  );
}
