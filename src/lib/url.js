/**
 * Only absolute https:// links are allowed in the profile data.
 * This blocks javascript:, data:, file: and plain http: URLs (XSS / mixed content).
 */
export function isSafeHttpsUrl(value) {
  if (typeof value !== 'string' || value.trim() !== value || value.length === 0) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname.length > 0 && url.username === '' && url.password === '';
  } catch {
    return false;
  }
}

const EMAIL_PATTERN = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;

export function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_PATTERN.test(value);
}
