import { trackedUrl } from './site.js';

export const COPY_SOURCE = 'copiar_skills';

/**
 * Plain text with Manuel's skills, ready to paste into an ATS, an email or a spreadsheet (spec 04).
 * Everything comes from profile.json; with `category` only that line is included.
 * Returns { text, count } (count = number of skills copied, for the analytics event).
 */
export function buildSkillsText(profile, category) {
  const groups = category ? profile.skills.filter((group) => group.category === category) : profile.skills;
  const lines = [`${profile.name} — ${profile.title}`];
  let count = 0;
  for (const group of groups) {
    lines.push(`${group.category}: ${group.items.join(', ')}`);
    count += group.items.length;
  }
  if (!category) lines.push(`LinkedIn: ${profile.contact.linkedin}`);
  lines.push(`Portafolio: ${trackedUrl(COPY_SOURCE)}`);
  return { text: lines.join('\n'), count };
}
