// @vitest-environment node
import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';

const CSS = fs.readFileSync(path.resolve(import.meta.dirname, 'globals.css'), 'utf8');

describe('globals.css', () => {
  it('holds no hex colour', () => {
    expect(CSS.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []).toEqual([]);
  });

  it('holds no rounded corner', () => {
    expect(CSS).not.toContain('border-radius');
  });

  it('holds no size or spacing value but the 871px breakpoint, in one media query', () => {
    expect(CSS.match(/\b\d*\.?\d+(px|rem|em|vw)\b/g)).toEqual(['871px']);
    expect(CSS.match(/@media/g)).toHaveLength(1);
    expect(CSS).toMatch(/@media[^{]*871px/);
  });
});
