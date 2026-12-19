// Spec 13: property-based tests (fuzzing) with fast-check. Each property runs 300 random cases with a new
// seed every run. A failure is not "flaky": fast-check prints the seed and the smallest failing input, and
// the fix goes in the code, never in a fixed seed. In fast-check 5, fc.assert returns a promise: every call
// is awaited, or a failure would not fail its test.
import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { isSafeHref, renderMarkdown } from '../../src/lib/blog.js';
import { escapeHtml } from '../../src/lib/privacy.js';
import { relative } from '../../src/lib/routes.js';
import { isSafeHttpsUrl, isValidEmail } from '../../src/lib/url.js';

fc.configureGlobal({ numRuns: 300 });

const unescape = (html) =>
  html
    .replace(/&quot;/g, '"')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&');

// Markdown made of the pieces an attack would use, mixed with random text.
const PIECES = [
  '[x](',
  '](',
  ')',
  '![a](',
  '<',
  '>',
  '"',
  "'",
  ' ',
  '\t',
  '\n',
  'javascript:',
  'JaVaScRiPt:',
  'java\tscript:',
  'data:text/html,',
  'vbscript:',
  'file:',
  'https://ejemplo.cl/',
  'mailto:a@b.cl',
  './rel/',
  '#ancla',
  '<script>',
  '</script>',
  'onerror=',
  ' onload="x"',
  'alert(1)',
  '&#x73;',
  '`',
  '**',
];
const SCHEMES = [
  'javascript:',
  'JaVaScRiPt:',
  'java\tscript:',
  ' javascript:',
  'data:text/html,',
  'vbscript:',
  'file:',
  'https://ejemplo.cl/',
  'mailto:',
  './',
  '#',
  '',
];
const href = fc.tuple(fc.constantFrom(...SCHEMES), fc.string({ maxLength: 8 })).map(([scheme, rest]) => scheme + rest);
const label = fc.string({ maxLength: 6 });
// Links, images and autolinks built on purpose, so each run tries dangerous schemes in every form.
const fragment = fc.oneof(
  fc.constantFrom(...PIECES),
  fc.string({ maxLength: 6 }),
  fc.tuple(label, href).map(([text, url]) => `[${text}](${url})`),
  fc.tuple(label, href, label).map(([text, url, title]) => `[${text}](${url} "${title}")`),
  fc.tuple(label, href).map(([alt, url]) => `![${alt}](${url})`),
  href.map((url) => `<${url}>`),
);
const markdown = fc.array(fragment, { maxLength: 16 }).map((parts) => parts.join(''));

const tagsOf = (html) => html.match(/<[^>]*>/g) ?? [];
const urlsOf = (html) => [...html.matchAll(/\s(?:href|src)="([^"]*)"/g)].map((m) => unescape(m[1]));

describe('propiedades (spec 13)', () => {
  it('escapeHtml nunca deja <, > ni " sin escapar, y se puede deshacer', async () => {
    await fc.assert(
      fc.property(fc.string({ unit: 'grapheme' }), (text) => {
        const html = escapeHtml(text);
        expect(html).not.toMatch(/[<>"]/);
        expect(unescape(html)).toBe(text);
      }),
    );
  });

  it('renderMarkdown nunca genera <script>, atributos on…= ni enlaces o imágenes con esquemas peligrosos', async () => {
    await fc.assert(
      fc.property(markdown, (md) => {
        const html = renderMarkdown(md);
        expect(html).not.toMatch(/<script/i);
        for (const tag of tagsOf(html)) expect(tag.replace(/"[^"]*"/g, '""')).not.toMatch(/\son[a-z]+\s*=/i);
        for (const url of urlsOf(html)) {
          // Independent of isSafeHref: drop what the browser drops (tabs, newlines, leading spaces and controls).
          const chars = [...url.replace(/[\t\n\r]/g, '')];
          const clean = chars.slice(chars.findIndex((c) => c.charCodeAt(0) > 0x20)).join('');
          expect(clean, md).not.toMatch(/^(javascript|data|vbscript|file):/i);
          expect(isSafeHref(url)).toBe(true);
        }
      }),
    );
  });

  it('isSafeHttpsUrl: si dice que sí, es https, con dominio, sin usuario ni clave y sin espacios alrededor', async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.webUrl({ withQueryParameters: true, withFragments: true }), fc.string()), (value) => {
        fc.pre(isSafeHttpsUrl(value));
        const url = new URL(value);
        expect(url.protocol).toBe('https:');
        expect(url.hostname.length).toBeGreaterThan(0);
        expect(url.username + url.password).toBe('');
        expect(value.trim()).toBe(value);
      }),
      { numRuns: 300, examples: [['https://ejemplo.cl/']] },
    );
    await fc.assert(
      fc.property(fc.string(), (rest) => !isSafeHttpsUrl(`javascript:${rest}`) && !isSafeHttpsUrl(`http://ejemplo.cl/${rest}`)),
    );
  });

  it('isValidEmail: si dice que sí, tiene una sola @, sin espacios ni <>, y no pasa de 254 caracteres', async () => {
    await fc.assert(
      fc.property(fc.oneof(fc.emailAddress(), fc.string()), (value) => {
        fc.pre(isValidEmail(value));
        expect(value.split('@')).toHaveLength(2);
        expect(value).not.toMatch(/[\s<>]/);
        expect(value.length).toBeLessThanOrEqual(254);
      }),
      { numRuns: 300, examples: [['a@b.cl']] },
    );
  });

  it('relative(from, to): seguir el enlace desde la página "from" siempre lleva a "to"', async () => {
    const folder = fc
      .array(fc.stringMatching(/^[a-z0-9-]{1,8}$/), { maxLength: 4 })
      .map((parts) => (parts.length ? `${parts.join('/')}/` : ''));
    await fc.assert(
      fc.property(folder, folder, (from, to) => {
        const base = `https://ejemplo.cl/sitio/${from}`;
        expect(new URL(relative(from, to), base).href).toBe(`https://ejemplo.cl/sitio/${to}`);
      }),
    );
  });
});

describe('enlaces e imágenes con esquemas no permitidos (spec 13)', () => {
  it('los cuatro casos encontrados a mano quedan como texto visible, sin href ni src', () => {
    expect(renderMarkdown('[x](javascript:alert(1))')).toBe('<p>x (javascript:alert(1))</p>\n');
    expect(renderMarkdown('<javascript:alert(1)>')).toBe('<p>javascript:alert(1) (javascript:alert(1))</p>\n');
    expect(renderMarkdown('[x](data:text/html,abc)')).toBe('<p>x (data:text/html,abc)</p>\n');
    expect(renderMarkdown('![a](javascript:alert(1))')).toBe('<p>a (javascript:alert(1))</p>\n');
  });

  it('las direcciones permitidas siguen igual', () => {
    expect(renderMarkdown('[x](https://ejemplo.cl/)')).toBe(
      '<p><a href="https://ejemplo.cl/" target="_blank" rel="noopener noreferrer">x</a></p>\n',
    );
    expect(renderMarkdown('[x](mailto:a@b.cl)')).toBe('<p><a href="mailto:a@b.cl">x</a></p>\n');
    expect(renderMarkdown('[x](../otro/ "Título")')).toBe('<p><a href="../otro/" title="Título">x</a></p>\n');
    expect(renderMarkdown('![a](./img.png)')).toBe('<p><img src="./img.png" alt="a"></p>\n');
    expect(renderMarkdown('![a](./img.png "T")')).toBe('<p><img src="./img.png" alt="a" title="T"></p>\n');
  });

  it('isSafeHref hace lo mismo que el navegador con tabulaciones y espacios al inicio', () => {
    expect(isSafeHref(' \u0001javascript:x')).toBe(false);
    expect(isSafeHref('java\tscript:x')).toBe(false);
    expect(isSafeHref('#ancla')).toBe(true);
    expect(isSafeHref('/ruta:con-dos-puntos')).toBe(true);
  });
});
