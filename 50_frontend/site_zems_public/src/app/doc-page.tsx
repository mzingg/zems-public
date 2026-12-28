import {contentMarkup} from '@/app/content-markup';
import {DocLayout} from '@/app/doc-layout';
import {HomePage} from '@/app/home-page';
import {LibraryPage} from '@/app/library-page';
import {MotivationPage} from '@/app/motivation-page';
import type {DocSite} from '@/docs-source/site';
import {pageUrl} from '@/docs-source/sources';

export function DocPage({site, slug}: {site: DocSite; slug: string}) {
  const page = site.pages.get(slug)!;
  const library = site.sources.find((source) => source.slug === slug)?.library ?? null;
  if (slug === '') return <HomePage site={site} />;
  const content = library === null ? undefined : site.libraries.get(library);
  if (content && slug === library) return <LibraryPage site={site} content={content} />;
  if (content?.motivationSlugs.includes(slug)) return <MotivationPage site={site} content={content} slug={slug} />;
  return (
    <DocLayout groups={site.groups} current={pageUrl(slug)} library={library} title={page.title}>
      <div dangerouslySetInnerHTML={{__html: contentMarkup(page.body)}} />
    </DocLayout>
  );
}
