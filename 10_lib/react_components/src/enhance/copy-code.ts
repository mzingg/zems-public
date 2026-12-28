export function clipboardAvailable(): boolean {
  return typeof navigator.clipboard?.writeText === 'function';
}

/** Writes the text of `pre` to the clipboard; a refused write leaves the page as it is. */
export async function copyCode(pre: Element): Promise<void> {
  await navigator.clipboard.writeText(pre.textContent ?? '').catch(() => undefined);
}
