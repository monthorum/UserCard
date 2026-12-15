/**
 * Records a product event (for example copiar_skills). It only announces it on the page as an
 * "analitica" CustomEvent; the analytics module of spec 03 forwards it to GA4, and only after the
 * visitor has accepted. Without that module, or without consent, nothing leaves the page.
 * Params must be categories and numbers only: never personal data.
 */
export function track(name, params = {}, target = globalThis) {
  target.dispatchEvent?.(new CustomEvent('analitica', { detail: { name, params } }));
}
