import type {AnchorHTMLAttributes, MouseEventHandler, ReactNode} from 'react';
import {classNames} from '../class-names.ts';

export type ButtonVariant = 'primary' | 'secondary';
type ButtonBase = {variant?: ButtonVariant; disabled?: boolean; children: ReactNode};
export type ButtonProps = ButtonBase &
  (
    | {href: string; rel?: string; target?: string}
    | {href?: undefined; type?: 'button' | 'submit' | 'reset'; onClick?: MouseEventHandler<HTMLButtonElement>}
  );

export function Button(props: ButtonProps) {
  const {variant, disabled, children} = props;
  const className = classNames('zm-btn', variant === 'primary' && 'zm-btn--primary', 'zm-type-button');
  if (props.href !== undefined) {
    if (disabled) {
      return (
        <span className={className} aria-disabled="true">
          {children}
        </span>
      );
    }
    return (
      <a className={className} href={props.href} rel={props.rel} target={props.target}>
        {children}
      </a>
    );
  }
  return (
    <button
      type={props.type ?? 'button'}
      className={className}
      disabled={disabled}
      aria-disabled={disabled ? 'true' : undefined}
      onClick={props.onClick}
    >
      {children}
    </button>
  );
}

export type TextLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'className'> & {
  href: string;
  children: ReactNode;
};

export function TextLink(props: TextLinkProps) {
  return <a {...props} className="zm-link zm-type-button" />;
}
