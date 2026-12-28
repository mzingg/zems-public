import {act} from 'react';
import {hydrateRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {enhance} from './enhance/enhance.ts';
import {EXAMPLES} from './test-support/examples.tsx';

const NAMES = Object.keys(EXAMPLES);
const hydrated: ReturnType<typeof hydrateRoot>[] = [];

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  for (const root of hydrated.splice(0)) act(() => root.unmount());
  document.body.innerHTML = '';
  Reflect.deleteProperty(navigator, 'clipboard');
  vi.restoreAllMocks();
});

function parsed(markup: string): string {
  const template = document.createElement('template');
  template.innerHTML = markup;
  return template.innerHTML;
}

async function hydrate(name: string) {
  const markup = renderToStaticMarkup(EXAMPLES[name]());
  const container = document.createElement('div');
  document.body.appendChild(container);
  container.innerHTML = markup;
  const onRecoverableError = vi.fn();
  await act(async () => {
    hydrated.push(hydrateRoot(container, EXAMPLES[name](), {onRecoverableError}));
  });
  return {markup, container, onRecoverableError};
}

describe('static and hydrated render paths', () => {
  it('covers the 26 components', () => {
    expect(NAMES).toHaveLength(26);
  });

  it.each(NAMES)('hydrates %s without a mismatch or a console error', async (name) => {
    const {onRecoverableError} = await hydrate(name);
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(console.error).not.toHaveBeenCalled();
  });

  it.each(NAMES.filter((n) => n !== 'tabs'))('keeps the static HTML of %s after hydration', async (name) => {
    const {markup, container} = await hydrate(name);
    expect(container.innerHTML).toBe(parsed(markup));
  });

  it('reaches one DOM for Tabs: hydrated after effects equals the script-enhanced static HTML', async () => {
    const {markup, container} = await hydrate('tabs');
    const scripted = document.createElement('div');
    document.body.appendChild(scripted);
    scripted.innerHTML = markup;
    enhance(scripted);
    expect(container.innerHTML).toBe(scripted.innerHTML);
  });

  it.each(['code-block', 'library-card'])(
    'reaches one DOM for %s with a clipboard: hydrated after effects equals the script-enhanced static HTML',
    async (name) => {
      Object.defineProperty(navigator, 'clipboard', {value: {writeText: () => Promise.resolve()}, configurable: true});
      const {markup, container} = await hydrate(name);
      expect(container.querySelectorAll('.zm-copy').length).toBeGreaterThan(0);
      const scripted = document.createElement('div');
      document.body.appendChild(scripted);
      scripted.innerHTML = markup;
      enhance(scripted);
      expect(container.innerHTML).toBe(scripted.innerHTML);
    }
  );
});
