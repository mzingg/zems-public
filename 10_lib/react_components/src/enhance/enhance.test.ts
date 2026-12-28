import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach, describe, expect, it, vi} from 'vitest';
import {CodeBlock} from '../components/code-block/code-block.tsx';
import {Tabs} from '../components/tabs/tabs.tsx';
import {enhance} from './enhance.ts';

const PANELS = [
  {id: 'dep-maven', label: 'Maven', content: createElement('p', null, 'mvn')},
  {id: 'dep-gradle', label: 'Gradle', content: createElement('p', null, 'gradle')},
  {id: 'dep-jbang', label: 'JBang', content: createElement('p', null, 'jbang')},
];

function mount(panels = PANELS, enhanceProp = true): void {
  document.body.innerHTML = renderToStaticMarkup(
    createElement(Tabs, {label: 'Add the dependency', panels, enhance: enhanceProp})
  );
}

function tabs(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[role=tab]'));
}

function key(target: HTMLElement, name: string): void {
  target.dispatchEvent(new KeyboardEvent('keydown', {key: name, bubbles: true}));
}

afterEach(() => {
  document.body.innerHTML = '';
  Reflect.deleteProperty(navigator, 'clipboard');
  vi.restoreAllMocks();
});

describe('enhance', () => {
  it('adds the whole enhanced contract to a static Tabs', () => {
    mount();
    enhance();
    const root = document.querySelector('.zm-tabs');
    expect(root?.classList.contains('zm-tabs--enhanced')).toBe(true);
    const list = root?.firstElementChild;
    expect(list?.className).toBe('zm-tabs__list');
    expect(list?.getAttribute('role')).toBe('tablist');
    expect(list?.getAttribute('aria-label')).toBe('Add the dependency');
    expect(tabs().map((t) => t.id)).toEqual(['dep-maven-tab', 'dep-gradle-tab', 'dep-jbang-tab']);
    expect(tabs().map((t) => t.textContent)).toEqual(['Maven', 'Gradle', 'JBang']);
    expect(tabs().map((t) => t.getAttribute('aria-controls'))).toEqual(['dep-maven', 'dep-gradle', 'dep-jbang']);
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    expect(tabs().map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
    for (const t of tabs()) {
      expect(t.getAttribute('type')).toBe('button');
      expect(t.className.split(' ')).toEqual(['zm-tabs__tab', 'zm-type-ui']);
    }
  });

  it('turns the panels into tab panels, hides the unselected ones and hides the headings visually', () => {
    mount();
    enhance();
    const panels = Array.from(document.querySelectorAll('section.zm-tabs__panel'));
    expect(panels.map((p) => p.getAttribute('role'))).toEqual(['tabpanel', 'tabpanel', 'tabpanel']);
    expect(panels.map((p) => p.getAttribute('aria-labelledby'))).toEqual([
      'dep-maven-tab',
      'dep-gradle-tab',
      'dep-jbang-tab',
    ]);
    expect(panels.map((p) => p.getAttribute('tabindex'))).toEqual(['0', '0', '0']);
    expect(panels.map((p) => p.hasAttribute('hidden'))).toEqual([false, true, true]);
    for (const h of document.querySelectorAll('.zm-tabs__heading')) expect(h.classList.contains('zm-sr')).toBe(true);
  });

  it('selects a clicked tab', () => {
    mount();
    enhance();
    tabs()[1].click();
    expect(tabs().map((t) => t.getAttribute('aria-selected'))).toEqual(['false', 'true', 'false']);
    expect(tabs().map((t) => t.getAttribute('tabindex'))).toEqual(['-1', '0', '-1']);
    expect(document.getElementById('dep-gradle')?.hasAttribute('hidden')).toBe(false);
    expect(document.getElementById('dep-maven')?.hasAttribute('hidden')).toBe(true);
  });

  it('moves with the arrow keys, wraps at both ends and moves focus', () => {
    mount();
    enhance();
    key(tabs()[0], 'ArrowRight');
    expect(document.activeElement).toBe(tabs()[1]);
    expect(tabs()[1].getAttribute('aria-selected')).toBe('true');
    key(tabs()[1], 'ArrowRight');
    key(tabs()[2], 'ArrowRight');
    expect(document.activeElement).toBe(tabs()[0]);
    key(tabs()[0], 'ArrowLeft');
    expect(document.activeElement).toBe(tabs()[2]);
    expect(document.getElementById('dep-jbang')?.hasAttribute('hidden')).toBe(false);
  });

  it('jumps to the ends with Home and End', () => {
    mount();
    enhance();
    key(tabs()[0], 'End');
    expect(document.activeElement).toBe(tabs()[2]);
    key(tabs()[2], 'Home');
    expect(document.activeElement).toBe(tabs()[0]);
    expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
  });

  it('leaves a data-tabs-static root untouched', () => {
    mount(PANELS, false);
    const before = document.body.innerHTML;
    enhance();
    expect(document.body.innerHTML).toBe(before);
    expect(document.querySelector('[role=tablist]')).toBeNull();
  });

  it('is idempotent: a second call adds no second tab list', () => {
    mount();
    enhance();
    const once = document.body.innerHTML;
    enhance();
    expect(document.querySelectorAll('[role=tablist]')).toHaveLength(1);
    expect(document.body.innerHTML).toBe(once);
  });

  it('enhances a Tabs with one panel into a one-tab list', () => {
    mount([PANELS[0]]);
    enhance();
    expect(tabs()).toHaveLength(1);
    expect(tabs()[0].getAttribute('aria-selected')).toBe('true');
  });

  it('enhances only the roots under the given root', () => {
    document.body.innerHTML =
      '<div id="a">' +
      renderToStaticMarkup(createElement(Tabs, {label: 'A', panels: [PANELS[0], PANELS[1]]})) +
      '</div><div id="b">' +
      renderToStaticMarkup(createElement(Tabs, {label: 'B', panels: [{...PANELS[2], id: 'other'}]})) +
      '</div>';
    enhance(document.getElementById('a') as HTMLElement);
    expect(document.querySelectorAll('#a [role=tablist]')).toHaveLength(1);
    expect(document.querySelectorAll('#b [role=tablist]')).toHaveLength(0);
  });
});

describe('enhance Copy', () => {
  function stubClipboard(writeText: (text: string) => Promise<void>): void {
    Object.defineProperty(navigator, 'clipboard', {value: {writeText}, configurable: true});
  }

  function mountBlocks(): void {
    document.body.innerHTML =
      renderToStaticMarkup(createElement(CodeBlock, null, 'int x = 1;')) +
      renderToStaticMarkup(createElement(CodeBlock, {plain: true, children: 'text'}));
  }

  function copyButtons(): HTMLElement[] {
    return Array.from(document.querySelectorAll<HTMLElement>('.zm-code > .zm-copy'));
  }

  it('adds one labelled Copy button per code frame, after the pre', () => {
    stubClipboard(() => Promise.resolve());
    mountBlocks();
    enhance();
    expect(copyButtons()).toHaveLength(2);
    for (const button of copyButtons()) {
      expect(button.tagName).toBe('BUTTON');
      expect(button.previousElementSibling?.tagName).toBe('PRE');
      expect(button.textContent).toBe('Copy');
      expect(button.getAttributeNames()).toEqual(['class', 'type', 'aria-label']);
      expect(button.className.split(' ')).toEqual(['zm-copy', 'zm-type-tag']);
      expect(button.getAttribute('type')).toBe('button');
      expect(button.getAttribute('aria-label')).toBe('Copy code');
    }
  });

  it('is idempotent: a second call adds no second button', () => {
    stubClipboard(() => Promise.resolve());
    mountBlocks();
    enhance();
    const once = document.body.innerHTML;
    enhance();
    expect(copyButtons()).toHaveLength(2);
    expect(document.body.innerHTML).toBe(once);
  });

  it('skips a data-code-static frame', () => {
    stubClipboard(() => Promise.resolve());
    document.body.innerHTML = renderToStaticMarkup(createElement(CodeBlock, {copy: false, children: 'x'}));
    const before = document.body.innerHTML;
    enhance();
    expect(document.body.innerHTML).toBe(before);
    expect(copyButtons()).toHaveLength(0);
  });

  it('adds nothing without navigator.clipboard', () => {
    mountBlocks();
    const before = document.body.innerHTML;
    enhance();
    expect(document.body.innerHTML).toBe(before);
  });

  it('writes the text of the pre on click', () => {
    const writeText = vi.fn(() => Promise.resolve());
    stubClipboard(writeText);
    mountBlocks();
    enhance();
    copyButtons()[0].click();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith('int x = 1;');
  });

  it('survives a refused write: no unhandled rejection and no DOM change', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')));
    mountBlocks();
    enhance();
    const unhandled = vi.fn();
    process.on('unhandledRejection', unhandled);
    try {
      const before = document.body.innerHTML;
      copyButtons()[0].click();
      await new Promise((resolve) => setTimeout(resolve, 10));
      expect(unhandled).not.toHaveBeenCalled();
      expect(document.body.innerHTML).toBe(before);
    } finally {
      process.off('unhandledRejection', unhandled);
    }
  });

  it('enhances only the frames under the given root', () => {
    stubClipboard(() => Promise.resolve());
    document.body.innerHTML =
      '<div id="a">' +
      renderToStaticMarkup(createElement(CodeBlock, null, 'a')) +
      '</div><div id="b">' +
      renderToStaticMarkup(createElement(CodeBlock, null, 'b')) +
      '</div>';
    enhance(document.getElementById('a') as HTMLElement);
    expect(document.querySelectorAll('#a .zm-copy')).toHaveLength(1);
    expect(document.querySelectorAll('#b .zm-copy')).toHaveLength(0);
  });
});
