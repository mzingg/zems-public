import type {ReactNode} from 'react';

export type EssayItemProps = {
  href: string;
  /** The machine-readable date; `dateLabel` is what the reader sees. */
  date: string;
  dateLabel: string;
  title: ReactNode;
  summary: ReactNode;
  headingLevel?: 2 | 3 | 4;
};

export function EssayItem({href, date, dateLabel, title, summary, headingLevel = 3}: EssayItemProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <a className="zm-essay" href={href}>
      <time className="zm-type-caption" dateTime={date}>
        {dateLabel}
      </time>
      <Heading className="zm-type-item-title">{title}</Heading>
      <p className="zm-type-body-sm">{summary}</p>
    </a>
  );
}
