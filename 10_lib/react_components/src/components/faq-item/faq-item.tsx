import type {ReactNode} from 'react';
import {TextLink} from '../button/button.tsx';
import {classNames} from '../class-names.ts';
import type {LinkItem} from '../link-item.ts';

export type FaqItemProps = {
  question: string;
  answer: ReactNode;
  /** The paragraphs of the panel. */
  children: ReactNode;
  link?: LinkItem;
  /** Items with the same name close each other. */
  name?: string;
  open?: boolean;
  flyout?: boolean;
  headingLevel?: 2 | 3 | 4;
};

export function FaqItem({question, answer, children, link, name, open, flyout, headingLevel = 3}: FaqItemProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <details className="zm-card zm-faq" name={name} open={open}>
      <summary>
        <span className="zm-faq__q zm-type-ui-strong">{question}</span>
        <span className="zm-faq__a zm-type-caption">{answer}</span>
        <span className="zm-faq__more zm-type-tag">
          <span className="when-closed">Details →</span>
          <span className="when-open">Close ×</span>
        </span>
      </summary>
      <div className={classNames('zm-faq__panel', 'zm-type-body-sm', flyout && 'zm-flyout')}>
        <Heading className="zm-type-item-title">{question}</Heading>
        {children}
        {link && <TextLink href={link.href}>{link.label}</TextLink>}
      </div>
    </details>
  );
}
