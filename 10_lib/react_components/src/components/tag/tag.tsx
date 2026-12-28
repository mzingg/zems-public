import type {ReactNode} from 'react';
import {classNames} from '../class-names.ts';

export type TagProps = {variant?: 'neutral' | 'notice'; children: ReactNode};

export function Tag({variant = 'neutral', children}: TagProps) {
  return (
    <span className={classNames('zm-label', variant === 'notice' && 'zm-label--notice', 'zm-type-tag')}>
      {children}
    </span>
  );
}
