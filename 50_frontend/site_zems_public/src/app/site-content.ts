import type {PageHead} from '@/app/document';
import type {DocSite} from '@/docs-source/site';
import {rawUrl, SITE_NAME} from '@/docs-source/sources';

export const NOT_FOUND_HEAD: PageHead = {
  title: `Page not found · ${SITE_NAME}`,
  description: 'The page you asked for does not exist on zems.dev.',
  markdownHref: null,
};

export function pageHead(site: DocSite, slug: string): PageHead {
  const page = site.pages.get(slug)!;
  return {
    title: slug === '' ? SITE_NAME : `${page.title} · ${SITE_NAME}`,
    description: page.description,
    markdownHref: rawUrl(slug),
  };
}
