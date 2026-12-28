/** The first letters of the first two `_` parts of a module name: 'value_test_support' → 'vt'. */
export function glyph(name: string): string {
  return name
    .split('_')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('');
}
