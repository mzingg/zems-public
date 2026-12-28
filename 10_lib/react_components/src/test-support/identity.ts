import {readFileSync} from 'node:fs';
import path from 'node:path';

export type Scheme = 'light' | 'dark';

const IDENTITY_TOKENS = path.resolve(import.meta.dirname, '../../../../40_design/zems_identity/tokens');

type Json = {[key: string]: Json} & {$value?: unknown};

function readJson(name: string): Json {
  return JSON.parse(readFileSync(path.join(IDENTITY_TOKENS, name), 'utf8')) as Json;
}

/** The authored token files of the identity, read straight from disk (the tests' own source of truth). */
export function baseTokens(): Json {
  return readJson('base.json');
}

export function schemeTokens(scheme: Scheme): Json {
  return readJson(`scheme.${scheme}.json`);
}

/** Hex of a colour token, e.g. colorHex('dark', 'accent'). */
export function colorHex(scheme: Scheme, name: string): string {
  const value = schemeTokens(scheme)['color']?.[name]?.$value as {hex: string} | undefined;
  if (!value) throw new Error(`no colour token ${name} in scheme ${scheme}`);
  return value.hex;
}

/** '#1a1a1a' -> 'rgb(26, 26, 26)', the form getComputedStyle prints. */
export function hexToRgb(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${r}, ${g}, ${b})`;
}

/** A size token as 'value+unit', e.g. sizeValue('focus-width') -> '2px'. */
export function sizeValue(name: string): string {
  const value = baseTokens()['size']?.[name]?.$value as {value: number; unit: string} | undefined;
  if (!value) throw new Error(`no size token ${name}`);
  return `${value.value}${value.unit}`;
}
