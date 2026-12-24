/** Freezes an object and everything inside it, so the script of the comic is read-only at run time. */
export function deepFreeze(value) {
  if (value && typeof value === 'object') Object.values(value).forEach(deepFreeze);
  return Object.freeze(value);
}
