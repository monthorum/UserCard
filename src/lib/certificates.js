import { byCertType } from './formation.js';

const LONG_DATE = new Intl.DateTimeFormat('es-CL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** Spec 18: "2020-01-03" → "3 de enero de 2020". */
export const longDate = (isoDate) => LONG_DATE.format(new Date(`${isoDate}T00:00:00Z`));

/** The certificates that have the image of the real document, in the order of the site. `id` is a fixed category (analytics). */
export const certificateCards = (certifications) =>
  byCertType(certifications)
    .filter((cert) => cert.image)
    .map((cert) => ({ ...cert, id: cert.image.replace(/^.*\/|\.webp$/g, '') }));

/** Keeps an index inside the ring: after the last one comes the first. */
export const wrapIndex = (index, count) => ((index % count) + count) % count;

/** Signed distance from `focus` to `index` by the shortest way around the ring. */
export function ringOffset(index, focus, count) {
  const offset = wrapIndex(index - focus, count);
  return offset > count / 2 ? offset - count : offset;
}
