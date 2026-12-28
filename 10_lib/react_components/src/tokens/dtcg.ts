import {readFileSync} from 'node:fs';
import path from 'node:path';

export type Scheme = 'light' | 'dark';
export type TokenTree = Readonly<Record<string, unknown>>;
export type IdentityTokens = {base: TokenTree; schemes: Readonly<Record<Scheme, TokenTree>>};

export const IDENTITY_DIR = path.resolve(import.meta.dirname, '../../../../40_design/zems_identity');

export function identityTokenFiles(identityDir: string = IDENTITY_DIR): readonly string[] {
  const tokens = path.join(identityDir, 'tokens');
  return ['base.json', 'scheme.light.json', 'scheme.dark.json'].map((name) => path.join(tokens, name));
}

function readTree(file: string): TokenTree {
  return JSON.parse(readFileSync(file, 'utf8')) as TokenTree;
}

export function readIdentityTokens(identityDir: string = IDENTITY_DIR): IdentityTokens {
  const [base, light, dark] = identityTokenFiles(identityDir).map(readTree);
  return {base, schemes: {light, dark}};
}
