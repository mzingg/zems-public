type MarkupProps = {html: string; as?: 'div' | 'p' | 'span'; className?: string};

export function Markup({html, as: Element = 'div', className}: MarkupProps) {
  return <Element className={className} dangerouslySetInnerHTML={{__html: html}} />;
}
