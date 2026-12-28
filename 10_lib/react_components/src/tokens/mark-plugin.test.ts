import {cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import {IDENTITY_DIR} from './dtcg.ts';
import {MARK_MODULE_ID, zemsMark} from './mark-plugin.ts';

type Hook = (this: {addWatchFile: (file: string) => void}, ...args: string[]) => unknown;

const DATA_PREFIX = 'data:image/svg+xml,';
const temps: string[] = [];

afterEach(() => {
  for (const dir of temps.splice(0)) rmSync(dir, {recursive: true, force: true});
});

function copyOfIdentity(): string {
  const dir = mkdtempSync(path.join(tmpdir(), 'zems-identity-'));
  temps.push(dir);
  mkdirSync(path.join(dir, 'logo'));
  cpSync(path.join(IDENTITY_DIR, 'logo', 'zems-mark.svg'), path.join(dir, 'logo', 'zems-mark.svg'));
  return dir;
}

function hook(name: 'load' | 'resolveId', dir?: string) {
  const plugin = (dir === undefined ? zemsMark() : zemsMark(dir)) as unknown as Record<string, Hook | {handler: Hook}>;
  const entry = plugin[name];
  const fn = typeof entry === 'function' ? entry : entry.handler;
  const watched: string[] = [];
  return {call: (...args: string[]) => fn.call({addWatchFile: (f) => watched.push(f)}, ...args), watched};
}

function decodedMark(moduleSource: string): string {
  const match = /^export default ("[^]*");?$/.exec(moduleSource.trim());
  if (!match) throw new Error('not a default-export module: ' + moduleSource.slice(0, 60));
  const url = JSON.parse(match[1]) as string;
  expect(url.startsWith(DATA_PREFIX)).toBe(true);
  return decodeURIComponent(url.slice(DATA_PREFIX.length));
}

describe('zemsMark plugin', () => {
  it('names the virtual module', () => {
    expect(MARK_MODULE_ID).toBe('virtual:zems-mark');
  });

  it('resolves the virtual id to its null-prefixed form and ignores others', () => {
    const {call} = hook('resolveId', copyOfIdentity());
    expect(call(MARK_MODULE_ID)).toBe('\0virtual:zems-mark');
    expect(call('./other.svg')).toBeFalsy();
  });

  it('loads a default-exported data URL whose decoded SVG equals the identity mark byte for byte, and watches the file', () => {
    const dir = copyOfIdentity();
    const {call, watched} = hook('load', dir);
    const svg = readFileSync(path.join(IDENTITY_DIR, 'logo', 'zems-mark.svg'), 'utf8');
    expect(decodedMark(String(call('\0virtual:zems-mark')))).toBe(svg);
    expect(watched).toEqual([path.join(dir, 'logo', 'zems-mark.svg')]);
  });

  it('reads the identity of the repository by default', () => {
    const {call} = hook('load');
    const svg = readFileSync(path.join(IDENTITY_DIR, 'logo', 'zems-mark.svg'), 'utf8');
    expect(decodedMark(String(call('\0virtual:zems-mark')))).toBe(svg);
  });

  it('shows an edited mark on the next load, with no caching', () => {
    const dir = copyOfIdentity();
    const {call} = hook('load', dir);
    call('\0virtual:zems-mark');
    writeFileSync(path.join(dir, 'logo', 'zems-mark.svg'), '<svg id="edited"/>');
    expect(decodedMark(String(call('\0virtual:zems-mark')))).toBe('<svg id="edited"/>');
  });

  it('ignores a load for another id', () => {
    const {call} = hook('load', copyOfIdentity());
    expect(call('./other.svg')).toBeFalsy();
  });
});
