import {act, render} from '@testing-library/react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {CodeBlock, InlineCode, Syntax} from './code-block.tsx';
import type {SyntaxKind} from './code-block.tsx';

describe('CodeBlock', () => {
  it('renders a frame div holding a pre with the type class and a code element', () => {
    const {container} = render(<CodeBlock>int x = 1;</CodeBlock>);
    const frame = container.firstElementChild;
    expect(frame?.tagName).toBe('DIV');
    expect(frame?.className).toBe('zm-code');
    const pre = frame?.querySelector(':scope > pre');
    expect(pre?.className).toBe('zm-type-code-block');
    expect(pre?.querySelector(':scope > code')?.textContent).toBe('int x = 1;');
  });

  it('puts language-<lang> on the code element for a language', () => {
    const {container} = render(<CodeBlock language="xml">{'<a/>'}</CodeBlock>);
    expect(container.querySelector('pre > code')?.className).toBe('language-xml');
  });

  it('leaves the code element without a class when no language is given', () => {
    const {container} = render(<CodeBlock>x</CodeBlock>);
    expect(container.querySelector('pre > code')?.hasAttribute('class')).toBe(false);
  });

  it('adds the plain modifier for the plain variant', () => {
    const {container} = render(<CodeBlock plain>text</CodeBlock>);
    expect(container.firstElementChild?.className.split(' ')).toEqual(['zm-code', 'zm-code--plain']);
  });

  it('renders no copy button in the static markup', () => {
    const host = document.createElement('div');
    host.innerHTML = renderToStaticMarkup(<CodeBlock>x</CodeBlock>);
    expect(host.querySelector('button')).toBeNull();
    expect(host.querySelector('.zm-copy')).toBeNull();
    expect(host.querySelector('[data-code-static]')).toBeNull();
  });

  it('renders no copy button on a client render without navigator.clipboard', () => {
    const {container} = render(<CodeBlock>x</CodeBlock>);
    expect(container.querySelector('.zm-copy')).toBeNull();
  });
});

describe('CodeBlock Copy', () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'clipboard');
    vi.restoreAllMocks();
  });

  function stubClipboard(writeText: (text: string) => Promise<void>): void {
    Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true});
  }

  it('adds one labelled Copy button after the pre, attributes in the order class, type, aria-label', () => {
    stubClipboard(() => Promise.resolve());
    const {container} = render(<CodeBlock>int x = 1;</CodeBlock>);
    const buttons = container.querySelectorAll('.zm-code > button.zm-copy');
    expect(buttons).toHaveLength(1);
    const button = buttons[0];
    expect(button.previousElementSibling?.tagName).toBe('PRE');
    expect(button.textContent).toBe('Copy');
    expect(button.className.split(' ')).toEqual(['zm-copy', 'zm-type-tag']);
    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-label')).toBe('Copy code');
    expect(button.getAttributeNames()).toEqual(['class', 'type', 'aria-label']);
  });

  it('writes the text of the pre to the clipboard on click', async () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    const {container} = render(<CodeBlock language="java">{'int x = 1;'}</CodeBlock>);
    const pre = container.querySelector('pre');
    await act(async () => {
      container.querySelector<HTMLButtonElement>('.zm-copy')?.click();
    });
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(pre?.textContent);
    expect(pre?.textContent).toBe('int x = 1;');
  });

  it('adds no button and marks the frame static with copy={false}', () => {
    stubClipboard(() => Promise.resolve());
    const {container} = render(<CodeBlock copy={false}>x</CodeBlock>);
    expect(container.querySelector('.zm-copy')).toBeNull();
    expect(container.firstElementChild?.getAttribute('data-code-static')).toBe('');
  });

  it('survives a refused write: no unhandled rejection and no DOM change', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')));
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    try {
      const {container} = render(<CodeBlock>x</CodeBlock>);
      const before = container.innerHTML;
      await act(async () => {
        container.querySelector<HTMLButtonElement>('.zm-copy')?.click();
      });
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(unhandled).not.toHaveBeenCalled();
      expect(container.innerHTML).toBe(before);
    } finally {
      process.off('unhandledRejection', unhandled);
    }
  });
});

describe('CodeBlock languages', () => {
  const SAMPLE =
    '// no exception\nValue<LocalDate> when = Value.localDateOf("2026-13-99");\n// handled here\n' +
    'LocalDate date = when.asLocalDate().orElse(LocalDate.of(2026, 1, 1));';
  const EXPECTED =
    '<span class="hl-c">// no exception</span>\n<span class="hl-t">Value</span>&lt;<span class="hl-t">LocalDate</span>&gt; when = ' +
    '<span class="hl-t">Value</span>.localDateOf(<span class="hl-s">"2026-13-99"</span>);\n<span class="hl-c">// handled here</span>\n' +
    '<span class="hl-t">LocalDate</span> date = when.asLocalDate().orElse(<span class="hl-t">LocalDate</span>.of(' +
    '<span class="hl-n">2026</span>, <span class="hl-n">1</span>, <span class="hl-n">1</span>));';

  it('colours the design sample exactly as the design library does', () => {
    const {container} = render(<CodeBlock language="java">{SAMPLE}</CodeBlock>);
    expect(container.querySelector('pre > code')?.innerHTML).toBe(EXPECTED);
  });

  it('does not colour a string in another language', () => {
    const {container} = render(<CodeBlock language="xml">{'<a>int</a>'}</CodeBlock>);
    expect(container.querySelector('span')).toBeNull();
    expect(container.querySelector('code')?.textContent).toBe('<a>int</a>');
  });

  it('does not colour without a language', () => {
    const {container} = render(<CodeBlock>{'int x;'}</CodeBlock>);
    expect(container.querySelector('span')).toBeNull();
  });

  it('renders non-string children unchanged even for java', () => {
    const {container} = render(
      <CodeBlock language="java">
        <Syntax kind="keyword">int</Syntax> x;
      </CodeBlock>
    );
    expect(container.querySelectorAll('code span')).toHaveLength(1);
    expect(container.querySelector('code')?.textContent).toBe('int x;');
  });
});

describe('InlineCode', () => {
  it('renders a code element carrying the inline and type classes', () => {
    const {container} = render(<InlineCode>x</InlineCode>);
    const code = container.firstElementChild;
    expect(code?.tagName).toBe('CODE');
    expect(code?.className.split(' ')).toEqual(['zm-inline-code', 'zm-type-code-block']);
    expect(code?.textContent).toBe('x');
  });
});

describe('Syntax', () => {
  const CLASSES: [SyntaxKind, string][] = [
    ['keyword', 'hl-k'],
    ['type', 'hl-t'],
    ['string', 'hl-s'],
    ['number', 'hl-n'],
    ['comment', 'hl-c'],
  ];

  it.each(CLASSES)('renders kind %s as a span with class %s', (kind, className) => {
    const {container} = render(<Syntax kind={kind}>tok</Syntax>);
    const span = container.firstElementChild;
    expect(span?.tagName).toBe('SPAN');
    expect(span?.className).toBe(className);
    expect(span?.textContent).toBe('tok');
  });
});
