import type {Element, ElementContent, Root, RootContent} from 'hast';
import {toString} from 'mdast-util-to-string';
import {renderToStaticMarkup} from 'react-dom/server';
import rehypeStringify from 'rehype-stringify';
import {unified} from 'unified';
import {CodeBlock, InlineCode} from '@zems/react-components';

type Child = RootContent | ElementContent;

const LANGUAGE_PREFIX = 'language-';
const TYPE_CLASSES: Readonly<Record<string, string>> = {
  h2: 'zm-type-section-title',
  h3: 'zm-type-item-title',
  h4: 'zm-type-item-title',
  h5: 'zm-type-item-title',
  h6: 'zm-type-item-title',
  p: 'zm-type-prose',
  li: 'zm-type-prose',
  blockquote: 'zm-type-prose',
  th: 'zm-type-ui-strong',
  summary: 'zm-type-ui',
};

function isElement(node: Child): node is Element {
  return node.type === 'element';
}

function classesOf(element: Element): string[] {
  const value = element.properties.className;
  return Array.isArray(value) ? value.map(String) : [];
}

function addClasses(element: Element, ...names: string[]): void {
  element.properties.className = [...classesOf(element), ...names];
}

function raw(html: string): Child {
  return {type: 'raw', value: html} as unknown as Child;
}

function fence(pre: Element): Child | undefined {
  const code = pre.children.find((child): child is Element => isElement(child) && child.tagName === 'code');
  if (!code) return undefined;
  const language = classesOf(code)
    .find((name) => name.startsWith(LANGUAGE_PREFIX))
    ?.slice(LANGUAGE_PREFIX.length);
  return raw(renderToStaticMarkup(<CodeBlock language={language}>{toString(code)}</CodeBlock>));
}

function isBlank(cell: ElementContent): boolean {
  if (!isElement(cell)) return cell.type !== 'text' || cell.value.trim() === '';
  return (cell.tagName === 'tr' || cell.tagName === 'th') && cell.children.every(isBlank);
}

function isEmptyHead(child: ElementContent): boolean {
  return isElement(child) && child.tagName === 'thead' && child.children.every(isBlank);
}

function wrapTable(table: Element): Element {
  table.children = table.children.filter((child) => !isEmptyHead(child));
  addClasses(table, 'zm-table', 'zm-type-ui');
  return {type: 'element', tagName: 'div', properties: {className: ['zm-table-wrap']}, children: [table]};
}

type Options = {paragraph?: string};

function transformChild(child: Child, inPre: boolean, inStage: boolean, options: Options): Child {
  if (!isElement(child)) return child;
  if (child.tagName === 'pre') {
    const block = fence(child);
    if (block) return block;
  }
  if (child.tagName === 'code' && !inPre) return raw(renderToStaticMarkup(<InlineCode>{toString(child)}</InlineCode>));
  const stage = inStage || (child.tagName === 'dl' && classesOf(child).includes('stage'));
  const ownClass = child.tagName === 'p' ? options.paragraph : undefined;
  const typeClass =
    ownClass ?? TYPE_CLASSES[child.tagName] ?? (stage && child.tagName === 'dt' ? 'zm-type-eyebrow-sm' : undefined);
  if (typeClass) addClasses(child, typeClass);
  child.children = child.children.map((grandchild) =>
    transformChild(grandchild, inPre || child.tagName === 'pre', stage, options)
  ) as ElementContent[];
  return child.tagName === 'table' ? wrapTable(child) : child;
}

/** Serialises a page body with its code, tables and text styled by the component library; the body is not changed. */
export function contentMarkup(body: Root, options: Options = {}): string {
  const copy = structuredClone(body);
  copy.children = copy.children.map((child) => transformChild(child, false, false, options)) as RootContent[];
  return stringify(copy);
}

function stringify(tree: Root): string {
  return unified().use(rehypeStringify, {allowDangerousHtml: true}).stringify(tree);
}

function withoutLinks(children: ElementContent[]): ElementContent[] {
  return children.flatMap((child) => {
    if (!isElement(child)) return [child];
    const inner = withoutLinks(child.children);
    return child.tagName === 'a' ? inner : [{...child, children: inner}];
  });
}

/**
 * The content of the body's paragraph without the `<p>`, for a slot that already is one. `links: false` keeps the text
 * of a link and drops the link, for a slot inside an `<a>`.
 */
export function inlineMarkup(body: Root, {links = true}: {links?: boolean} = {}): string {
  const paragraph = body.children.find((child): child is Element => isElement(child) && child.tagName === 'p');
  if (!paragraph) return '';
  const children = links ? paragraph.children : withoutLinks(paragraph.children);
  const copy: Root = {type: 'root', children: structuredClone(children)};
  copy.children = copy.children.map((child) => transformChild(child, false, false, {})) as RootContent[];
  return stringify(copy);
}
