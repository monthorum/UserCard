import { CERT_TYPES } from './formation.js';
import { isSafeHttpsUrl, isValidEmail } from './url.js';

const MAX_TEXT = 600;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** A day that exists: JavaScript turns "2026-02-31" into March 3 without complaint. */
function isCalendarDate(value) {
  if (!DATE_PATTERN.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

const isText = (value, max = MAX_TEXT) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;

function checkTextList(list, path, errors) {
  if (!Array.isArray(list) || list.length === 0) {
    errors.push(`${path} debe ser una lista con al menos un elemento`);
    return;
  }
  const seen = new Set();
  list.forEach((item, i) => {
    if (!isText(item, 120)) errors.push(`${path}[${i}] debe ser un texto de 1 a 120 caracteres`);
    const key = String(item).toLowerCase();
    if (seen.has(key)) errors.push(`${path}[${i}] está repetido: "${item}"`);
    seen.add(key);
  });
}

const isSize = (value) => Number.isInteger(value) && value > 0;

/** Spec 18: the image of the real document and what the back of the sheet says. Everything is optional. */
function checkCertificateDocument(cert, path, errors) {
  if (cert?.date !== undefined && !(isCalendarDate(cert.date) && cert.date.slice(0, 4) === cert.year))
    errors.push(`${path}.date debe ser AAAA-MM-DD y del mismo año que year`);
  if (cert?.code !== undefined && !isText(cert.code, 80)) errors.push(`${path}.code debe ser un texto de 1 a 80 caracteres`);
  if (cert?.duration !== undefined && !isText(cert.duration, 20)) errors.push(`${path}.duration debe ser un texto de 1 a 20 caracteres`);
  if (cert?.image === undefined) return;
  if (!/^certificados\/[a-z0-9-]+\.webp$/.test(cert.image)) errors.push(`${path}.image debe ser certificados/<nombre>.webp`);
  if (!isSize(cert.width) || !isSize(cert.height) || !cert.date) errors.push(`${path}.image necesita width, height y date`);
}

function checkUniqueNames(list, field, path, errors) {
  const seen = new Set();
  list.forEach((item, i) => {
    const key = String(item?.[field] ?? '').toLowerCase();
    if (key && seen.has(key)) errors.push(`${path}[${i}].${field} está repetido: "${item[field]}"`);
    seen.add(key);
  });
}

function checkOptionalUrl(value, path, errors) {
  if (value !== undefined && !isSafeHttpsUrl(value)) errors.push(`${path} debe ser un enlace https:// válido`);
}

/**
 * Validates the editable profile data (also unique names: they are React keys, and a duplicate
 * would make React drop or mix items on screen). Returns a list of human-readable errors (empty = valid).
 * Keeping the rules here means a wrong edit to profile.json fails the tests and the build.
 */
export function validateProfile(profile) {
  const errors = [];
  if (profile === null || typeof profile !== 'object' || Array.isArray(profile)) {
    return ['El perfil debe ser un objeto JSON'];
  }

  if (!isCalendarDate(profile.updatedAt)) {
    errors.push('updatedAt debe tener el formato AAAA-MM-DD');
  }
  for (const field of ['name', 'title', 'location', 'summary']) {
    if (!isText(profile[field], field === 'summary' ? 800 : 120)) errors.push(`${field} es obligatorio`);
  }

  const contact = profile.contact ?? {};
  if (!isValidEmail(contact.email)) errors.push('contact.email debe ser un correo válido');
  if (!isSafeHttpsUrl(contact.linkedin)) errors.push('contact.linkedin debe ser un enlace https:// válido');
  if (!isSafeHttpsUrl(contact.github)) errors.push('contact.github debe ser un enlace https:// válido');

  if (!Array.isArray(profile.skills) || profile.skills.length === 0) {
    errors.push('skills debe tener al menos una categoría');
  } else {
    const categories = new Set();
    profile.skills.forEach((group, i) => {
      if (!isText(group?.category, 80)) errors.push(`skills[${i}].category es obligatorio`);
      if (categories.has(group?.category)) errors.push(`skills[${i}].category está repetida: "${group.category}"`);
      categories.add(group?.category);
      checkTextList(group?.items, `skills[${i}].items`, errors);
    });
  }

  if (!Array.isArray(profile.projects)) {
    errors.push('projects debe ser una lista');
  } else {
    profile.projects.forEach((project, i) => {
      for (const field of ['name', 'period', 'description']) {
        if (!isText(project?.[field])) errors.push(`projects[${i}].${field} es obligatorio`);
      }
      checkTextList(project?.tech, `projects[${i}].tech`, errors);
      checkOptionalUrl(project?.url, `projects[${i}].url`, errors);
      // Spec 12: the slug of its page in /proyectos/<slug>/ (content/proyectos/<slug>.md).
      if (project?.page !== undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.page))
        errors.push(`projects[${i}].page debe ser minúsculas-con-guiones`);
    });
    checkUniqueNames(profile.projects, 'name', 'projects', errors);
  }

  if (!Array.isArray(profile.experience)) {
    errors.push('experience debe ser una lista');
  } else {
    profile.experience.forEach((job, i) => {
      for (const field of ['company', 'role', 'period']) {
        if (!isText(job?.[field], 120)) errors.push(`experience[${i}].${field} es obligatorio`);
      }
      if (!Array.isArray(job?.highlights) || job.highlights.length === 0) {
        errors.push(`experience[${i}].highlights debe tener al menos un logro`);
      } else {
        const seen = new Set();
        job.highlights.forEach((text, j) => {
          if (!isText(text)) errors.push(`experience[${i}].highlights[${j}] debe ser un texto de 1 a ${MAX_TEXT} caracteres`);
          if (seen.has(text)) errors.push(`experience[${i}].highlights[${j}] está repetido`);
          seen.add(text);
        });
      }
    });
    const jobKeys = profile.experience.map((job) => ({ key: `${job?.company} ${job?.period}` }));
    checkUniqueNames(jobKeys, 'key', 'experience', errors);
  }

  if (!Array.isArray(profile.certifications)) {
    errors.push('certifications debe ser una lista');
  } else {
    profile.certifications.forEach((cert, i) => {
      if (!isText(cert?.name, 160)) errors.push(`certifications[${i}].name es obligatorio`);
      if (!isText(cert?.issuer, 120)) errors.push(`certifications[${i}].issuer es obligatorio`);
      if (cert?.year !== undefined && !/^\d{4}$/.test(cert.year)) errors.push(`certifications[${i}].year debe tener 4 dígitos`);
      checkOptionalUrl(cert?.url, `certifications[${i}].url`, errors);
      // Spec 14: a course is not shown as a certification.
      if (!CERT_TYPES.includes(cert?.type)) errors.push(`certifications[${i}].type debe ser ${CERT_TYPES.join(', ')}`);
      checkCertificateDocument(cert, `certifications[${i}]`, errors);
    });
    checkUniqueNames(profile.certifications, 'name', 'certifications', errors);
  }

  if (!Array.isArray(profile.languages) || profile.languages.length === 0) {
    errors.push('languages debe ser una lista con al menos un idioma');
  } else {
    profile.languages.forEach((language, i) => {
      if (!isText(language?.name, 40)) errors.push(`languages[${i}].name es obligatorio`);
      if (!isText(language?.level, 40)) errors.push(`languages[${i}].level es obligatorio`);
      if (language?.note !== undefined && !isText(language.note, 120))
        errors.push(`languages[${i}].note debe ser un texto de 1 a 120 caracteres`);
    });
    checkUniqueNames(profile.languages, 'name', 'languages', errors);
  }

  return errors;
}
