import {clipboardAvailable, copyCode} from './copy-code.ts';
import {nextTabIndex} from './tab-keys.ts';

const SELECTOR = '.zm-tabs:not([data-tabs-static]):not(.zm-tabs--enhanced)';
const COPY_SELECTOR = '.zm-code:not([data-code-static])';

function createTab(panel: HTMLElement, label: string): HTMLButtonElement {
  const tab = document.createElement('button');
  tab.setAttribute('type', 'button');
  tab.setAttribute('role', 'tab');
  tab.setAttribute('class', 'zm-tabs__tab zm-type-ui');
  tab.setAttribute('id', `${panel.id}-tab`);
  tab.setAttribute('aria-controls', panel.id);
  tab.textContent = label;
  return tab;
}

function enhanceRoot(root: HTMLElement): void {
  const panels = Array.from(root.children).filter((child): child is HTMLElement =>
    child.classList.contains('zm-tabs__panel')
  );
  if (panels.length === 0) return;

  const list = document.createElement('div');
  list.setAttribute('class', 'zm-tabs__list');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', root.getAttribute('data-tabs-label') ?? '');

  const tabs = panels.map((panel, index) => {
    const heading = panel.querySelector('.zm-tabs__heading');
    const tab = createTab(panel, heading?.textContent ?? `Tab ${index + 1}`);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.setAttribute('tabindex', '0');
    heading?.classList.add('zm-sr');
    list.appendChild(tab);
    return tab;
  });

  function select(selected: number, focus: boolean): void {
    tabs.forEach((tab, index) => {
      tab.setAttribute('aria-selected', index === selected ? 'true' : 'false');
      tab.setAttribute('tabindex', index === selected ? '0' : '-1');
      panels[index].toggleAttribute('hidden', index !== selected);
    });
    if (focus) tabs[selected].focus();
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => select(index, false));
    tab.addEventListener('keydown', (event) => {
      const target = nextTabIndex(event.key, index, tabs.length);
      if (target === undefined) return;
      event.preventDefault();
      select(target, true);
    });
  });

  root.insertBefore(list, root.firstChild);
  root.classList.add('zm-tabs--enhanced');
  select(0, false);
}

function createCopyButton(pre: Element): HTMLButtonElement {
  const button = document.createElement('button');
  button.setAttribute('class', 'zm-copy zm-type-tag');
  button.setAttribute('type', 'button');
  button.setAttribute('aria-label', 'Copy code');
  button.textContent = 'Copy';
  button.addEventListener('click', () => void copyCode(pre));
  return button;
}

function enhanceCopy(root: ParentNode): void {
  if (!clipboardAvailable()) return;
  root.querySelectorAll<HTMLElement>(COPY_SELECTOR).forEach((frame) => {
    const pre = frame.querySelector(':scope > pre');
    if (pre && !frame.querySelector(':scope > .zm-copy')) frame.appendChild(createCopyButton(pre));
  });
}

export function enhance(root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(SELECTOR).forEach(enhanceRoot);
  enhanceCopy(root);
}
