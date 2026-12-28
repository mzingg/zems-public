import {fireEvent, render, screen} from '@testing-library/react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {Tabs} from './tabs.tsx';

const PANELS = [
  {id: 'dep-maven', label: 'Maven', content: <p>mvn</p>},
  {id: 'dep-gradle', label: 'Gradle', content: <p>gradle</p>},
  {id: 'dep-jbang', label: 'JBang', content: <p>jbang</p>},
];

function staticDom(markup: string): HTMLElement {
  const host = document.createElement('div');
  host.innerHTML = markup;
  return host;
}

describe('Tabs static markup', () => {
  it('renders every panel under its own heading with no tab list', () => {
    const root = staticDom(renderToStaticMarkup(<Tabs label="Add the dependency" panels={PANELS} />));
    const tabs = root.querySelector('div.zm-tabs');
    expect(tabs?.getAttribute('data-tabs-label')).toBe('Add the dependency');
    expect(tabs?.hasAttribute('data-tabs-static')).toBe(false);
    expect(tabs?.classList.contains('zm-tabs--enhanced')).toBe(false);
    expect(root.querySelector('[role=tablist]')).toBeNull();
    const panels = root.querySelectorAll('section.zm-tabs__panel');
    expect(Array.from(panels).map((p) => p.id)).toEqual(['dep-maven', 'dep-gradle', 'dep-jbang']);
    for (const p of panels) expect(p.hasAttribute('hidden')).toBe(false);
  });

  it('renders h3 headings with the strong type class by default', () => {
    const root = staticDom(renderToStaticMarkup(<Tabs label="x" panels={PANELS} />));
    const headings = root.querySelectorAll('h3.zm-tabs__heading.zm-type-ui-strong');
    expect(Array.from(headings).map((h) => h.textContent)).toEqual(['Maven', 'Gradle', 'JBang']);
  });

  it.each([2, 4] as const)('renders h%i headings for that headingLevel', (level) => {
    const root = staticDom(renderToStaticMarkup(<Tabs label="x" panels={PANELS} headingLevel={level} />));
    expect(root.querySelectorAll(`h${level}.zm-tabs__heading`)).toHaveLength(3);
  });

  it('renders the panel content inside its section', () => {
    const root = staticDom(renderToStaticMarkup(<Tabs label="x" panels={PANELS} />));
    expect(root.querySelector('#dep-gradle')?.textContent).toContain('gradle');
  });

  it('marks enhance={false} as static', () => {
    const root = staticDom(renderToStaticMarkup(<Tabs label="x" panels={PANELS} enhance={false} />));
    expect(root.querySelector('.zm-tabs')?.hasAttribute('data-tabs-static')).toBe(true);
  });
});

describe('Tabs in a client-rendered tree', () => {
  it('enhances to the full tab contract', () => {
    const {container} = render(<Tabs label="Add the dependency" panels={PANELS} />);
    const root = container.querySelector('.zm-tabs');
    expect(root?.classList.contains('zm-tabs--enhanced')).toBe(true);
    const list = root?.firstElementChild;
    expect(list?.getAttribute('role')).toBe('tablist');
    expect(list?.getAttribute('aria-label')).toBe('Add the dependency');
    expect(list?.className).toBe('zm-tabs__list');

    const tabs = screen.getAllByRole('tab');
    expect(tabs.map((t) => t.id)).toEqual(['dep-maven-tab', 'dep-gradle-tab', 'dep-jbang-tab']);
    expect(tabs.map((t) => t.getAttribute('aria-controls'))).toEqual(['dep-maven', 'dep-gradle', 'dep-jbang']);
    expect(tabs.map((t) => t.getAttribute('aria-selected'))).toEqual(['true', 'false', 'false']);
    expect(tabs.map((t) => t.getAttribute('tabindex'))).toEqual(['0', '-1', '-1']);
    expect(tabs.map((t) => t.textContent)).toEqual(['Maven', 'Gradle', 'JBang']);
    for (const t of tabs) {
      expect(t.getAttribute('type')).toBe('button');
      expect(t.className.split(' ')).toEqual(['zm-tabs__tab', 'zm-type-ui']);
    }
  });

  it('gives the panels the tabpanel contract and hides all but the first', () => {
    const {container} = render(<Tabs label="x" panels={PANELS} />);
    const panels = Array.from(container.querySelectorAll('section.zm-tabs__panel'));
    expect(panels.map((p) => p.getAttribute('role'))).toEqual(['tabpanel', 'tabpanel', 'tabpanel']);
    expect(panels.map((p) => p.getAttribute('aria-labelledby'))).toEqual([
      'dep-maven-tab',
      'dep-gradle-tab',
      'dep-jbang-tab',
    ]);
    expect(panels.map((p) => p.getAttribute('tabindex'))).toEqual(['0', '0', '0']);
    expect(panels.map((p) => p.hasAttribute('hidden'))).toEqual([false, true, true]);
    expect(screen.getByRole('tabpanel', {name: 'Maven'})).not.toBeNull();
  });

  it('hides the headings visually but keeps them', () => {
    const {container} = render(<Tabs label="x" panels={PANELS} />);
    for (const h of container.querySelectorAll('.zm-tabs__heading')) expect(h.classList.contains('zm-sr')).toBe(true);
  });

  it('selects a clicked tab and shows only its panel', () => {
    render(<Tabs label="x" panels={PANELS} />);
    fireEvent.click(screen.getByRole('tab', {name: 'Gradle'}));
    expect(screen.getByRole('tab', {name: 'Gradle'}).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tab', {name: 'Maven'}).getAttribute('aria-selected')).toBe('false');
    expect(screen.getByRole('tab', {name: 'Gradle'}).getAttribute('tabindex')).toBe('0');
    expect(document.getElementById('dep-gradle')?.hasAttribute('hidden')).toBe(false);
    expect(document.getElementById('dep-maven')?.hasAttribute('hidden')).toBe(true);
  });

  it('moves with ArrowRight, wraps past the end and moves focus', () => {
    render(<Tabs label="x" panels={PANELS} />);
    fireEvent.keyDown(screen.getByRole('tab', {name: 'Maven'}), {key: 'ArrowRight'});
    expect(document.activeElement).toBe(screen.getByRole('tab', {name: 'Gradle'}));
    fireEvent.keyDown(screen.getByRole('tab', {name: 'Gradle'}), {key: 'ArrowRight'});
    fireEvent.keyDown(screen.getByRole('tab', {name: 'JBang'}), {key: 'ArrowRight'});
    expect(document.activeElement).toBe(screen.getByRole('tab', {name: 'Maven'}));
    expect(screen.getByRole('tab', {name: 'Maven'}).getAttribute('aria-selected')).toBe('true');
  });

  it('moves with ArrowLeft and wraps before the start', () => {
    render(<Tabs label="x" panels={PANELS} />);
    fireEvent.keyDown(screen.getByRole('tab', {name: 'Maven'}), {key: 'ArrowLeft'});
    expect(document.activeElement).toBe(screen.getByRole('tab', {name: 'JBang'}));
    expect(screen.getByRole('tab', {name: 'JBang'}).getAttribute('aria-selected')).toBe('true');
    expect(document.getElementById('dep-jbang')?.hasAttribute('hidden')).toBe(false);
  });

  it('jumps to the ends with End and Home', () => {
    render(<Tabs label="x" panels={PANELS} />);
    fireEvent.keyDown(screen.getByRole('tab', {name: 'Maven'}), {key: 'End'});
    expect(document.activeElement).toBe(screen.getByRole('tab', {name: 'JBang'}));
    fireEvent.keyDown(screen.getByRole('tab', {name: 'JBang'}), {key: 'Home'});
    expect(document.activeElement).toBe(screen.getByRole('tab', {name: 'Maven'}));
    expect(screen.getByRole('tab', {name: 'Maven'}).getAttribute('aria-selected')).toBe('true');
  });

  it('enhances a single panel into a one-tab list', () => {
    render(<Tabs label="x" panels={[PANELS[0]]} />);
    expect(screen.getAllByRole('tab')).toHaveLength(1);
    expect(screen.getByRole('tab', {name: 'Maven'}).getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel', {name: 'Maven'})).not.toBeNull();
  });

  it('never enhances with enhance={false}', () => {
    const {container} = render(<Tabs label="x" panels={PANELS} enhance={false} />);
    const root = container.querySelector('.zm-tabs');
    expect(root?.hasAttribute('data-tabs-static')).toBe(true);
    expect(root?.classList.contains('zm-tabs--enhanced')).toBe(false);
    expect(screen.queryByRole('tablist')).toBeNull();
    expect(container.querySelectorAll('section[hidden]')).toHaveLength(0);
  });
});
