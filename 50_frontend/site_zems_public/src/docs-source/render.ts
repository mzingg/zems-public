import type {Root} from 'hast';
import type {Definition, Link, Paragraph, Root as MdRoot} from 'mdast';
import {toString} from 'mdast-util-to-string';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import {unified} from 'unified';
import {visit} from 'unist-util-visit';
import {expandBlocks, expandDetails} from '@/docs-source/blocks';
import {type HeadingIndex, publishedUrl, resolveLink, titleHeading} from '@/docs-source/links';
import {rehypeMermaid} from '@/docs-source/rehype-mermaid';
import type {DocSource} from '@/docs-source/sources';

export type RenderedPage = {title: string; description: string; html: string; body: Root};

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeSlug)
  .use(rehypeMermaid)
  .use(rehypeStringify);

export function toHast(tree: MdRoot): Root {
  return processor.runSync(tree);
}

function plainText(node: Paragraph | undefined): string {
  return node ? toString(node).replace(/\s+/g, ' ').trim() : '';
}

/**
 * Renders a source to HTML without its title heading, with every link pointed at its page URL and the `stage`
 * and `gates` fences and the `<details>` blocks expanded.
 *
 * @throws Error when the source has no first-level heading or a block does not follow its form
 * @throws BrokenDocLinkError when a link points at nothing published
 */
export function renderPage(
  markdown: string,
  from: DocSource,
  sources: DocSource[],
  headings: HeadingIndex
): RenderedPage {
  const tree = processor.parse(markdown);
  const title = titleHeading(tree);
  if (!title) throw new Error(`Missing '# ' title in ${from.sourcePath}`);
  tree.children.splice(tree.children.indexOf(title), 1);
  expandBlocks(tree, from.sourcePath);
  expandDetails(tree, from.sourcePath);

  visit(tree, ['link', 'definition'], (node) => {
    const linkOrDefinition = node as Link | Definition;
    linkOrDefinition.url = publishedUrl(resolveLink(linkOrDefinition.url, from, sources, headings), 'page');
  });

  const firstParagraph = tree.children.find((node): node is Paragraph => node.type === 'paragraph');
  const body = processor.runSync(tree);
  return {title: toString(title), description: plainText(firstParagraph), html: processor.stringify(body), body};
}
