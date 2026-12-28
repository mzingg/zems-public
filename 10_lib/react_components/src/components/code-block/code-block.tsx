import {Fragment, useRef} from 'react';
import type {ReactNode} from 'react';
import {clipboardAvailable, copyCode} from '../../enhance/copy-code.ts';
import {classNames} from '../class-names.ts';
import {useClientValue} from '../use-client-value.ts';
import {tokeniseJava} from './java-syntax.ts';

export type CodeBlockProps = {plain?: boolean; language?: string; copy?: boolean; children: ReactNode};

export type SyntaxKind = 'keyword' | 'type' | 'string' | 'number' | 'comment';

function JavaSource({source}: {source: string}) {
  let offset = 0;
  return tokeniseJava(source).map((token) => {
    const key = offset;
    offset += token.text.length;
    return token.kind ? (
      <Syntax key={key} kind={token.kind}>
        {token.text}
      </Syntax>
    ) : (
      <Fragment key={key}>{token.text}</Fragment>
    );
  });
}

export function CodeBlock({plain, language, copy = true, children}: CodeBlockProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const copyable = useClientValue(clipboardAvailable, false);
  const body = language === 'java' && typeof children === 'string' ? <JavaSource source={children} /> : children;
  return (
    <div className={classNames('zm-code', plain && 'zm-code--plain')} data-code-static={copy ? undefined : ''}>
      <pre ref={preRef} className="zm-type-code-block">
        <code className={language ? `language-${language}` : undefined}>{body}</code>
      </pre>
      {copy && copyable && (
        <button
          className="zm-copy zm-type-tag"
          type="button"
          aria-label="Copy code"
          onClick={() => {
            if (preRef.current) void copyCode(preRef.current);
          }}
        >
          Copy
        </button>
      )}
    </div>
  );
}

export function InlineCode({children}: {children: ReactNode}) {
  return <code className="zm-inline-code zm-type-code-block">{children}</code>;
}

const SYNTAX_CLASS: Readonly<Record<SyntaxKind, string>> = {
  keyword: 'hl-k',
  type: 'hl-t',
  string: 'hl-s',
  number: 'hl-n',
  comment: 'hl-c',
};

export function Syntax({kind, children}: {kind: SyntaxKind; children: ReactNode}) {
  return <span className={SYNTAX_CLASS[kind]}>{children}</span>;
}
