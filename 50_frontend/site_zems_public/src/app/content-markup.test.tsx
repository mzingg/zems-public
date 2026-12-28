import {afterEach, beforeEach, describe, expect, it} from 'vitest';
import {contentMarkup} from '@/app/content-markup';
import {headingIndex, type HeadingIndex} from '@/docs-source/links';
import {renderPage, type RenderedPage} from '@/docs-source/render';
import {collectSources, type DocSource} from '@/docs-source/sources';
import {createFixtureRepo, type FixtureRepo} from '@/docs-source/test-support/fixture-repo';

function parse(html: string): Document {
  return new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, 'text/html');
}

describe('contentMarkup', () => {
  let repo: FixtureRepo;
  let sources: DocSource[];
  let headings: HeadingIndex;

  beforeEach(() => {
    repo = createFixtureRepo();
    sources = collectSources(repo.root);
    headings = headingIndex(repo.root, sources);
  });

  afterEach(() => {
    repo.remove();
  });

  function pageOf(markdown: string): RenderedPage {
    const from = sources.find((s) => s.sourcePath === 'README.md')!;
    return renderPage(`# Title\n\n${markdown}`, from, sources, headings);
  }

  function contentOf(markdown: string): Document {
    return parse(contentMarkup(pageOf(markdown).body));
  }

  it('renders a fenced code block with a language as a CodeBlock whose code carries language-<lang>', () => {
    const doc = contentOf('```xml\n<a>1</a>\n```\n');

    const code = doc.querySelector('.zm-code > pre > code.language-xml');
    expect(code?.textContent).toBe('<a>1</a>\n');
  });

  it('renders a fenced code block without a language as a CodeBlock whose code has no class', () => {
    const doc = contentOf('```\nplain text\n```\n');

    const code = doc.querySelector('.zm-code > pre > code');
    expect(code?.textContent).toBe('plain text\n');
    expect(code?.hasAttribute('class')).toBe(false);
  });

  it('colours a java fence with syntax spans and keeps its text', () => {
    const source = 'int x = 1;\n';

    const doc = contentOf(`\`\`\`java\n${source}\`\`\`\n`);

    const code = doc.querySelector('.zm-code > pre > code.language-java');
    expect(code?.querySelector('span.hl-k')?.textContent).toBe('int');
    expect(code?.textContent).toBe(source);
  });

  it('keeps the text of a fence with angle brackets and ampersands', () => {
    const source = '<a href="x">1 & 2</a>\n';

    const doc = contentOf(`\`\`\`xml\n${source}\`\`\`\n`);

    expect(doc.querySelector('pre code')?.textContent).toBe(source);
  });

  it('renders inline code as InlineCode and leaves fence code alone', () => {
    const doc = contentOf('Use `Value.of` here.\n\n```xml\n<a/>\n```\n');

    const inline = doc.querySelector('p code');
    expect(inline?.className.split(' ')).toContain('zm-inline-code');
    expect(inline?.textContent).toBe('Value.of');
    expect(doc.querySelector('pre code')?.classList.contains('zm-inline-code')).toBe(false);
  });

  it('keeps a mermaid block exactly as the page html has it', () => {
    const page = pageOf('```mermaid\nflowchart LR\n  A --> B\n```\n');

    const doc = parse(contentMarkup(page.body));

    const expected = parse(page.html).querySelector('pre.mermaid')!.outerHTML;
    expect(doc.querySelector('pre.mermaid')?.outerHTML).toBe(expected);
    expect(doc.querySelector('.zm-code')).toBeNull();
  });

  it('gives h2 the section-title class and keeps its id', () => {
    const doc = contentOf('## A heading\n');

    const h2 = doc.querySelector('h2');
    expect(h2?.id).toBe('a-heading');
    expect(h2?.className.split(' ')).toContain('zm-type-section-title');
  });

  it.each(['h3', 'h4', 'h5', 'h6'])('gives %s the item-title class and keeps its id', (tag) => {
    const level = Number(tag.slice(1));

    const doc = contentOf(`${'#'.repeat(level)} Deep heading\n`);

    const heading = doc.querySelector(tag);
    expect(heading?.id).toBe('deep-heading');
    expect(heading?.className.split(' ')).toContain('zm-type-item-title');
  });

  it('gives paragraphs, list items and block quotes the prose class', () => {
    const doc = contentOf('A paragraph.\n\n- one\n- two\n\n> quoted\n');

    expect(doc.querySelector('p')?.className.split(' ')).toContain('zm-type-prose');
    const items = [...doc.querySelectorAll('li')];
    expect(items).toHaveLength(2);
    items.forEach((li) => expect(li.className.split(' ')).toContain('zm-type-prose'));
    expect(doc.querySelector('blockquote')?.className.split(' ')).toContain('zm-type-prose');
  });

  it('wraps a table in zm-table-wrap and styles it and its header cells with the table classes', () => {
    const doc = contentOf('| Name | Value |\n| ---- | ----- |\n| a    | 1     |\n');

    const table = doc.querySelector('div.zm-table-wrap > table');
    expect(table?.className.split(' ')).toEqual(expect.arrayContaining(['zm-table', 'zm-type-ui']));
    const headers = [...doc.querySelectorAll('th')];
    expect(headers.map((th) => th.textContent)).toEqual(['Name', 'Value']);
    headers.forEach((th) => expect(th.className.split(' ')).toContain('zm-type-ui-strong'));
    expect([...doc.querySelectorAll('td')].map((td) => td.textContent)).toEqual(['a', '1']);
  });

  it('gives the dt of a stage block the small eyebrow class', () => {
    const doc = contentOf('```stage\nPurpose: show a stage card\n```\n');

    const terms = [...doc.querySelectorAll('dl.stage dt')];
    expect(terms.length).toBeGreaterThan(0);
    terms.forEach((dt) => expect(dt.className.split(' ')).toContain('zm-type-eyebrow-sm'));
  });

  it('does not change the tree it is given and returns the same markup on a second call', () => {
    const page = pageOf('## A heading\n\nText with `code`.\n\n```java\nint x;\n```\n');
    const before = JSON.stringify(page.body);

    const first = contentMarkup(page.body);
    const second = contentMarkup(page.body);

    expect(JSON.stringify(page.body)).toBe(before);
    expect(second).toBe(first);
  });
});
