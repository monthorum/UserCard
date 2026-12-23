import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { validateProfile } from '../../src/lib/validateProfile.js';

const clone = () => structuredClone(profile);

describe('profile.json real', () => {
  it('es válido (si falla, revisa la última edición del archivo)', () => {
    expect(validateProfile(profile)).toEqual([]);
  });

  it('usa solo enlaces https', () => {
    const urls = [
      profile.contact.linkedin,
      profile.contact.github,
      ...profile.projects.map((p) => p.url),
      ...profile.certifications.map((c) => c.url),
    ].filter(Boolean);
    urls.forEach((url) => expect(url.startsWith('https://')).toBe(true));
  });

  it('el QR y el perfil apuntan al LinkedIn actual, no al perdido', () => {
    expect(profile.contact.linkedin).toBe('https://www.linkedin.com/in/manuel-mendoza-tapia-208823455');
  });
});

describe('validateProfile: casos negativos', () => {
  it.each([null, undefined, 'texto', 42, []])('rechaza un perfil que no es objeto: %s', (value) => {
    expect(validateProfile(value)).toEqual(['El perfil debe ser un objeto JSON']);
  });

  it('detecta campos obligatorios vacíos', () => {
    const data = clone();
    data.name = '   ';
    data.summary = '';
    const errors = validateProfile(data);
    expect(errors).toContain('name es obligatorio');
    expect(errors).toContain('summary es obligatorio');
  });

  it('bloquea un enlace javascript: inyectado en un proyecto (XSS)', () => {
    const data = clone();
    data.projects[0].url = 'javascript:alert(1)';
    expect(validateProfile(data)).toContain('projects[0].url debe ser un enlace https:// válido');
  });

  it('bloquea un LinkedIn por http sin cifrar', () => {
    const data = clone();
    data.contact.linkedin = 'http://www.linkedin.com/in/x';
    expect(validateProfile(data)).toContain('contact.linkedin debe ser un enlace https:// válido');
  });

  it('rechaza un correo inválido', () => {
    const data = clone();
    data.contact.email = 'correo-sin-arroba';
    expect(validateProfile(data)).toContain('contact.email debe ser un correo válido');
  });

  it('detecta skills repetidas sin importar mayúsculas', () => {
    const data = clone();
    data.skills[0].items = ['Playwright', 'playwright'];
    expect(validateProfile(data)).toContain('skills[0].items[1] está repetido: "playwright"');
  });

  it('detecta categorías repetidas y vacías', () => {
    const data = clone();
    data.skills[1].category = data.skills[0].category;
    data.skills[2].items = [];
    const errors = validateProfile(data);
    expect(errors.some((e) => e.startsWith('skills[1].category está repetida'))).toBe(true);
    expect(errors).toContain('skills[2].items debe ser una lista con al menos un elemento');
  });

  it('rechaza una fecha de actualización inválida', () => {
    const data = clone();
    data.updatedAt = '15-12-2026';
    expect(validateProfile(data)).toContain('updatedAt debe tener el formato AAAA-MM-DD');
    data.updatedAt = '2026-13-45';
    expect(validateProfile(data)).toContain('updatedAt debe tener el formato AAAA-MM-DD');
  });

  it('issue #111: rechaza fechas que no existen en el calendario', () => {
    for (const [monthAndDay, valid] of [
      ['13-45', false],
      ['02-31', false],
      ['02-28', true],
    ]) {
      const data = clone();
      const [cert] = data.certifications;
      cert.date = `${cert.year}-${monthAndDay}`;
      data.updatedAt = `2026-${monthAndDay}`;
      const errors = validateProfile(data);
      expect(errors.includes('certifications[0].date debe ser AAAA-MM-DD y del mismo año que year'), monthAndDay).toBe(!valid);
      expect(errors.includes('updatedAt debe tener el formato AAAA-MM-DD'), monthAndDay).toBe(!valid);
    }
  });

  it('rechaza textos demasiado largos (evita romper el diseño)', () => {
    const data = clone();
    data.experience[0].highlights[0] = 'x'.repeat(601);
    expect(validateProfile(data)).toContain('experience[0].highlights[0] debe ser un texto de 1 a 600 caracteres');
  });

  it('rechaza listas con tipos incorrectos', () => {
    const data = clone();
    data.skills = 'Playwright';
    data.projects = {};
    const errors = validateProfile(data);
    expect(errors).toContain('skills debe tener al menos una categoría');
    expect(errors).toContain('projects debe ser una lista');
  });

  it('rechaza un año de certificación mal escrito', () => {
    const data = clone();
    data.certifications[0].year = '26';
    expect(validateProfile(data)).toContain('certifications[0].year debe tener 4 dígitos');
  });

  it('rechaza un GitHub que no es https', () => {
    const data = clone();
    data.contact.github = 'ftp://github.com';
    expect(validateProfile(data)).toContain('contact.github debe ser un enlace https:// válido');
  });
});

describe('validateProfile: nombres repetidos (claves de React)', () => {
  it('detecta proyectos con el mismo nombre', () => {
    const data = clone();
    data.projects[1].name = data.projects[0].name.toUpperCase();
    expect(validateProfile(data)).toContain(`projects[1].name está repetido: "${data.projects[1].name}"`);
  });

  it('detecta logros repetidos en un mismo trabajo', () => {
    const data = clone();
    data.experience[0].highlights.push(data.experience[0].highlights[0]);
    expect(validateProfile(data).some((e) => e.startsWith('experience[0].highlights[') && e.endsWith('está repetido'))).toBe(true);
  });

  it('detecta certificaciones repetidas', () => {
    const data = clone();
    data.certifications.push({ ...data.certifications[0] });
    expect(validateProfile(data).some((e) => e.includes('.name está repetido'))).toBe(true);
  });
});

describe('validateProfile: estructuras incompletas o corruptas', () => {
  it('no se cae con elementos null ni campos faltantes', () => {
    const errors = validateProfile({
      skills: [null],
      projects: [null],
      experience: [null],
      certifications: [null],
    });
    expect(errors).toEqual(
      expect.arrayContaining([
        'updatedAt debe tener el formato AAAA-MM-DD',
        'name es obligatorio',
        'contact.email debe ser un correo válido',
        'contact.linkedin debe ser un enlace https:// válido',
        'skills[0].category es obligatorio',
        'skills[0].items debe ser una lista con al menos un elemento',
        'projects[0].name es obligatorio',
        'projects[0].tech debe ser una lista con al menos un elemento',
        'experience[0].company es obligatorio',
        'experience[0].highlights debe tener al menos un logro',
        'certifications[0].name es obligatorio',
        'certifications[0].issuer es obligatorio',
      ]),
    );
  });

  it('spec 14: exige el tipo de cada certificación y una lista de idiomas válida', () => {
    const data = clone();
    data.certifications[0].type = 'taller';
    data.languages = [{ name: 'Inglés', level: '' }, { name: 'inglés', level: 'B1', note: '' }, null];
    expect(validateProfile(data)).toEqual(
      expect.arrayContaining([
        'certifications[0].type debe ser título, certificación, diplomado, curso',
        'languages[0].level es obligatorio',
        'languages[1].note debe ser un texto de 1 a 120 caracteres',
        'languages[1].name está repetido: "inglés"',
        'languages[2].name es obligatorio',
      ]),
    );
    expect(validateProfile({ ...clone(), languages: [] })).toContain('languages debe ser una lista con al menos un idioma');
    expect(validateProfile({ ...clone(), languages: undefined })).toContain('languages debe ser una lista con al menos un idioma');
  });

  it('spec 18: revisa los datos del documento de cada certificado', () => {
    const data = structuredClone(profile);
    Object.assign(data.certifications[0], { date: '2019-01-03', code: '', duration: 'x'.repeat(21), image: '../rut.pdf', width: 0 });
    Object.assign(data.certifications[1], { date: '3 de enero', height: 1.5 });
    delete data.certifications[2].date;
    expect(validateProfile(data)).toEqual([
      'certifications[0].date debe ser AAAA-MM-DD y del mismo año que year',
      'certifications[0].code debe ser un texto de 1 a 80 caracteres',
      'certifications[0].duration debe ser un texto de 1 a 20 caracteres',
      'certifications[0].image debe ser certificados/<nombre>.webp',
      'certifications[0].image necesita width, height y date',
      'certifications[1].date debe ser AAAA-MM-DD y del mismo año que year',
      'certifications[1].image necesita width, height y date',
      'certifications[2].image necesita width, height y date',
    ]);
  });

  it('rechaza experience y certifications que no son listas', () => {
    const data = clone();
    data.experience = 'KI';
    data.certifications = null;
    const errors = validateProfile(data);
    expect(errors).toContain('experience debe ser una lista');
    expect(errors).toContain('certifications debe ser una lista');
  });

  it('rechaza un logro vacío y un trabajo sin logros', () => {
    const data = clone();
    data.experience[0].highlights = ['   '];
    data.experience[1].highlights = [];
    const errors = validateProfile(data);
    expect(errors).toContain('experience[0].highlights[0] debe ser un texto de 1 a 600 caracteres');
    expect(errors).toContain('experience[1].highlights debe tener al menos un logro');
  });

  it('detecta el mismo trabajo repetido (misma empresa y periodo)', () => {
    const data = clone();
    data.experience.push(structuredClone(data.experience[0]));
    expect(validateProfile(data).some((e) => e.startsWith(`experience[${data.experience.length - 1}].key está repetido`))).toBe(true);
  });

  it('rechaza un enlace de certificación inseguro', () => {
    const data = clone();
    data.certifications[0].url = 'data:text/html,<b>x</b>';
    expect(validateProfile(data)).toContain('certifications[0].url debe ser un enlace https:// válido');
  });

  it('acepta proyectos y certificaciones sin enlace ni año (campos opcionales)', () => {
    const data = clone();
    delete data.projects[0].url;
    for (const field of ['year', 'date', 'code', 'image', 'width', 'height']) delete data.certifications[0][field];
    delete data.certifications[0].url;
    expect(validateProfile(data)).toEqual([]);
  });
});

describe('validateProfile: tipos dentro de las listas', () => {
  it('rechaza una skill que no es texto', () => {
    const data = clone();
    data.skills[0].items = ['Playwright', 42];
    expect(validateProfile(data)).toContain('skills[0].items[1] debe ser un texto de 1 a 120 caracteres');
  });
});
