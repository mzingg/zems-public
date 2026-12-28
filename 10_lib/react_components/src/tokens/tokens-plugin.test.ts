import {cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import {IDENTITY_DIR, identityTokenFiles} from './dtcg.ts';
import {TOKENS_MODULE_ID, zemsTokens} from './tokens-plugin.ts';

type Hook = (this: {addWatchFile: (file: string) => void}, ...args: string[]) => unknown;

const temps: string[] = [];

afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, {recursive: true, force: true});
});

function copyOfIdentity(): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'zems-identity-'));
  temps.push(dir);
  cpSync(path.join(IDENTITY_DIR, 'tokens'), path.join(dir, 'tokens'), {recursive: true});
  return dir;
}

function hook(name: 'load' | 'resolveId', dir: string) {
  const plugin = zemsTokens(dir) as unknown as Record<string, Hook | {handler: Hook}>;
  const entry = plugin[name];
  const fn = typeof entry === 'function' ? entry : entry.handler;
  const watched: string[] = [];
  return {call: (...args: string[]) => fn.call({addWatchFile: (f) => watched.push(f)}, ...args), watched};
}

describe('zemsTokens plugin', () => {
  it('names the virtual module', () => {
    expect(TOKENS_MODULE_ID).toBe('virtual:zems-tokens.css');
  });

  it('resolves the virtual id to its null-prefixed form and ignores others', () => {
    const {call} = hook('resolveId', copyOfIdentity());
    expect(call(TOKENS_MODULE_ID)).toBe('\0virtual:zems-tokens.css');
    expect(call('./other.css')).toBeFalsy();
  });

  it('loads the generated CSS and watches the three token files', () => {
    const dir = copyOfIdentity();
    const {call, watched} = hook('load', dir);
    const css = String(call('\0virtual:zems-tokens.css'));
    expect(css).toContain('--zm-accent:');
    expect(css).toContain('.zm-type-ui');
    expect(watched).toHaveLength(3);
    expect(watched.sort()).toEqual([...identityTokenFiles(dir)].sort());
  });

  it('shows an edited colour on the next load, with no caching', () => {
    const dir = copyOfIdentity();
    const {call} = hook('load', dir);
    expect(String(call('\0virtual:zems-tokens.css'))).not.toMatch(/--zm-accent:\s*#ff0001/);

    const light = identityTokenFiles(dir).find((f) => f.endsWith('scheme.light.json'));
    if (!light) throw new Error('no light scheme file');
    const tree = JSON.parse(readFileSync(light, 'utf8'));
    tree.color.accent.$value.components = [1, 0, 0.0039];
    tree.color.accent.$value.hex = '#ff0001';
    writeFileSync(light, JSON.stringify(tree));

    expect(String(call('\0virtual:zems-tokens.css'))).toMatch(/--zm-accent:\s*#ff0001/);
  });
});
