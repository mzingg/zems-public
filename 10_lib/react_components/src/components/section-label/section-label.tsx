import type {ReactNode} from 'react';
import {classNames} from '../class-names.ts';

export type SectionLabelProps = {
  as?: 'h2' | 'h3' | 'h4' | 'p';
  size?: 'default' | 'small';
  className?: string;
  children: ReactNode;
};

export function SectionLabel({as: Element = 'p', size = 'default', className, children}: SectionLabelProps) {
  const type = size === 'small' ? 'zm-type-eyebrow-sm' : 'zm-type-eyebrow';
  return <Element className={classNames('zm-eyebrow', type, className)}>{children}</Element>;
}
