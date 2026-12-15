/** Canonical address of the published portfolio (GitHub Pages). */
export const SITE_URL = 'https://monthorum.github.io/UserCard/';

/** Adds UTM parameters so GA4 can attribute visits that come from a given source (spec 04). */
export function trackedUrl(source, url = SITE_URL) {
  const target = new URL(url);
  target.searchParams.set('utm_source', source);
  target.searchParams.set('utm_medium', 'referral');
  target.searchParams.set('utm_campaign', 'portafolio');
  return target.href;
}
