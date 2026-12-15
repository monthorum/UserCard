/**
 * Copies text with the async Clipboard API. Resolves to true when it worked and false when it is
 * missing (no HTTPS, old browser) or rejected (permission denied): the caller then shows the text
 * so it can be copied by hand. Never throws.
 */
export async function copyText(text, clipboard = globalThis.navigator?.clipboard) {
  if (!clipboard?.writeText) return false;
  try {
    await clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
