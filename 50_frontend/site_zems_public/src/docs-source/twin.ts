import type {HomeContent} from '@/docs-source/home';
import type {LibraryContent, LibrarySection} from '@/docs-source/library';
import type {PageRef} from '@/docs-source/fragments';
import {rawUrl} from '@/docs-source/sources';

function fence(language: string, code: string): string {
  return `\`\`\`${language}\n${code}\n\`\`\``;
}

function listItem(ref: PageRef): string {
  const link = `- [${ref.label}](${ref.twinHref})`;
  return ref.description ? `${link} — ${ref.description.markdown}` : link;
}

function card(library: LibraryContent): string[] {
  return [
    `#### [${library.name}](${rawUrl(library.library)})`,
    `\`${library.coordinate}\``,
    library.pitch.markdown,
    fence('java', library.sample),
    library.actions.map((action) => `- [${action.label}](${action.twinHref})`).join('\n'),
    library.companions.length ? '**Companions**' : '',
    library.companions
      .map(
        ({name, kind, coordinate, description, link}) =>
          `- ${name} (${kind}), \`${coordinate}\`: ${description} [${link.label}](${link.twinHref})`
      )
      .join('\n'),
  ];
}

function section({title, intro, pages, groups}: LibrarySection): string[] {
  return [
    `## ${title}`,
    intro?.markdown ?? '',
    pages.map(listItem).join('\n'),
    ...groups.flatMap((group) => [`### ${group.title}`, group.pages.map(listItem).join('\n')]),
  ];
}

function compose(readmeTwin: string, blocks: string[]): string {
  return `${readmeTwin}\n${blocks.filter(Boolean).join('\n\n')}\n`;
}

/** The landing twin: the root README's twin, then the home content with its headings one level deeper. */
export function homeTwin(readmeTwin: string, home: HomeContent): string {
  return compose(readmeTwin, [
    `**${home.eyebrow}**`,
    `## ${home.title}`,
    home.lead.markdown,
    `### ${home.keyFactsLabel}`,
    ...home.keyFacts.flatMap(({title, answer, details, link}) => [
      `#### ${title}`,
      answer.markdown,
      details.markdown,
      link ? `[${link.label}](${link.twinHref})` : '',
    ]),
    `### ${home.librariesLabel}`,
    ...home.libraries.flatMap(card),
    `### ${home.essaysLabel}`,
    home.essays
      .map(({date, title, slug, summary}) => `- ${date} — [${title}](${rawUrl(slug)}) — ${summary}`)
      .join('\n'),
  ]);
}

/** The twin of a library page: the library README's twin, then coordinate, dependency and documentation sections. */
export function libraryTwin(readmeTwin: string, library: LibraryContent): string {
  return compose(readmeTwin, [
    `\`${library.coordinate}\``,
    fence('xml', library.dependency),
    ...library.sections.flatMap(section),
  ]);
}
