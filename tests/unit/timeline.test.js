import { describe, expect, it } from 'vitest';
import profile from '../../src/data/profile.json';
import { longDate } from '../../src/lib/blog.js';
import {
  HISTORY_LAWS,
  LAWS,
  LEGAL_LINKS,
  LEY_21719_VIGENCIA,
  TIMELINE,
  TIMELINE_VERIFIED_AT,
  itemEndMs,
  itemStartMs,
  timelineState,
} from '../../src/lib/legal.js';
import {
  SOURCE_NOTE,
  STATE_LABELS,
  TIMELINE_PATH,
  TIMELINE_URL,
  buildTimelineHtml,
  buildTimelineJsonLd,
  buildTimelinePage,
  dateLabel,
  timelineItems,
} from '../../src/lib/timeline.js';

const at = (iso) => Date.parse(`${iso}T12:00:00-03:00`);
const item = (id) => TIMELINE.find((i) => i.id === id);
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const shift = (iso, { days = 0, months = 0 }) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + months);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

describe('datos de la línea de tiempo (spec 10)', () => {
  it('cada hito tiene sus campos, un estado válido, una norma con enlace oficial y va en orden', () => {
    const ids = new Set();
    for (const i of TIMELINE) {
      for (const key of ['id', 'fecha', 'estado', 'tipo', 'titulo', 'resumen', 'paraTi', 'norma'])
        expect(i[key], `${i.id}.${key}`).toBeTruthy();
      expect(['hecho', 'fecha', 'plazo']).toContain(i.estado);
      expect(i.fecha).toMatch(ISO);
      if (i.desde) expect(i.desde < i.fecha).toBe(true);
      for (const [, iso] of i.fechas ?? []) expect(iso).toMatch(ISO);
      expect(LEGAL_LINKS.some((law) => law.id === i.norma)).toBe(true);
      expect(ids.has(i.id)).toBe(false);
      ids.add(i.id);
    }
    const starts = TIMELINE.map(itemStartMs);
    expect([...starts].sort((a, b) => a - b)).toEqual(starts);
    expect(TIMELINE).toHaveLength(10);
  });

  it('las fechas coinciden con LEY_21719_VIGENCIA: si la ley se vuelve a postergar, esta prueba falla', () => {
    const vigencia = LEY_21719_VIGENCIA;
    expect(item('vigencia-21719').fecha).toBe(vigencia);
    expect(item('fin-19628').fecha).toBe(shift(vigencia, { days: -1 }));
    expect(item('consejo-agencia').fecha).toBe(shift(vigencia, { months: -9 }));
    expect(item('registro-bancos')).toMatchObject({ desde: shift(vigencia, { days: -60 }), fecha: shift(vigencia, { days: -1 }) });
    expect(item('primer-ano-agencia')).toMatchObject({ desde: vigencia, fecha: shift(shift(vigencia, { months: 12 }), { days: -1 }) });
    expect(item('ley-21855').resumen).toContain(longDate(vigencia));
    expect(item('ley-21855').paraTi).toContain(longDate(vigencia));
    expect(item('ley-19628').paraTi).toContain(longDate(item('fin-19628').fecha));
    expect(item('ley-21504-vigencia').resumen).toContain(longDate(item('fin-19628').fecha));
  });

  it('solo cita textos de la BCN y la Ley 21.504 se suma a la revisión mensual de enlaces', () => {
    for (const i of TIMELINE) expect(LEGAL_LINKS.find((law) => law.id === i.norma).url).toMatch(/^https:\/\/www\.bcn\.cl\/leychile\//);
    expect(LEGAL_LINKS).toEqual([...LAWS, ...HISTORY_LAWS]);
    expect(HISTORY_LAWS.map((l) => l.id)).toEqual(['ley-21504']);
    expect(TIMELINE_VERIFIED_AT).toMatch(ISO);
  });

  it('un plazo que pasó nunca se muestra como cumplido; una fecha de la ley sí pasa a hecho', () => {
    const consejo = item('consejo-agencia');
    expect(timelineState(consejo, at('2026-12-17'))).toBe('plazo');
    expect(timelineState(consejo, at('2027-01-15'))).toBe('plazo');
    expect(timelineState(consejo, at('2027-01-16'))).toBe('vencido');
    const registro = item('registro-bancos');
    expect(timelineState(registro, at('2027-08-15'))).toBe('plazo');
    expect(timelineState(registro, at('2027-08-16'))).toBe('en-curso');
    expect(timelineState(registro, at('2027-10-15'))).toBe('vencido');
    const vigencia = item('vigencia-21719');
    expect(timelineState(vigencia, at('2027-10-14'))).toBe('fecha');
    expect(timelineState(vigencia, at('2027-10-16'))).toBe('hecho');
    const periodo = item('primer-ano-agencia');
    expect(timelineState(periodo, at('2028-01-01'))).toBe('en-curso');
    expect(timelineState(periodo, at('2028-10-15'))).toBe('hecho');
    expect(timelineState(item('ley-19628'), at('1990-01-01'))).toBe('hecho');
    expect(typeof timelineState(consejo)).toBe('string');
    expect(itemEndMs(consejo) - itemStartMs(consejo)).toBe(864e5 - 1000);
  });
});

describe('página de la línea de tiempo (spec 10)', () => {
  const now = at('2026-12-17');
  const html = buildTimelineHtml(profile, now);

  it('cada hito es una tarjeta <details> con tipo de fecha, resumen, "Para ti", enlace a la BCN y "resumen no oficial"', () => {
    expect(html.match(/data-testid="hito"/g)).toHaveLength(TIMELINE.length);
    expect(html.match(/<details>/g)).toHaveLength(TIMELINE.length);
    expect(html.match(/<details open>/g)).toHaveLength(1);
    expect(html.match(/<strong>Para ti en este sitio:<\/strong>/g)).toHaveLength(TIMELINE.length);
    expect(html.match(/· resumen no oficial<\/p>/g)).toHaveLength(TIMELINE.length);
    expect(html).toContain(
      '<a href="https://www.bcn.cl/leychile/navegar?idNorma=1209272" target="_blank" rel="noopener noreferrer">Texto en la Biblioteca del Congreso Nacional: Ley 21.719, de protección de datos personales (arts. 4, 12 y 30)</a>',
    );
    expect(html).toContain('Promulgación: <time datetime="2024-11-25">25 de noviembre de 2024</time> · Publicación:');
    expect(html).toContain(SOURCE_NOTE);
    expect(html).toContain('Fechas verificadas contra los textos de la Biblioteca del Congreso Nacional el <time datetime="2026-12-17">');
  });

  it('no tiene scripts ni recursos de otros dominios: se lee con JavaScript apagado', () => {
    expect(html).not.toMatch(/<script|<img|<iframe|style=/);
  });

  it('dice "situación al" día del build, nunca "hoy", y la ubica después de lo que ya empezó', () => {
    expect(html.replace(/<[^>]+>/g, ' ')).not.toMatch(/\bhoy\b/i);
    const order = (n) =>
      [
        ...timelineItems(n)
          .join('')
          .matchAll(/ id="([a-z0-9-]+)"/g),
      ].map((m) => m[1]);
    expect(order(now).indexOf('situacion')).toBe(order(now).indexOf('ley-21855') + 1);
    expect(order(at('1990-01-01'))[0]).toBe('situacion');
    expect(order(at('2030-01-01')).at(-1)).toBe('situacion');
    expect(html).toContain('Rige la Ley 19.628. La Ley 21.719 todavía no está vigente: empieza a regir el 15 de octubre de 2027.');
    expect(html).toContain('17 de diciembre de 2026');
    const later = buildTimelineHtml(profile, at('2030-01-01'));
    expect(later).toContain('<span class="hito-titulo">Rige la Ley 21.719</span></summary>');
    expect(later).toContain('Rige la Ley 21.719, con los derechos de acceso');
  });

  it('marca los plazos vencidos como "cumplimiento no verificado" y nunca dice "cumplido"', () => {
    const later = buildTimelineHtml(profile, at('2027-03-01'));
    expect(later).toContain(`<span class="hito-estado">${STATE_LABELS.vencido}</span>`);
    expect(later).toMatch(/id="consejo-agencia" data-testid="hito" data-state="vencido"/);
    expect(html).toMatch(/id="consejo-agencia" data-testid="hito" data-state="plazo"/);
    expect(html).toContain(`<span class="hito-estado">${STATE_LABELS.plazo}</span>`);
    expect(html).toContain(`<span class="hito-estado">${STATE_LABELS.fecha}</span>`);
    // The cards never claim a deadline was met (the "Cómo leer" section explains why, in words).
    const cards = (page) => page.slice(page.indexOf('<ol class="hitos"'), page.indexOf('</ol>'));
    for (const page of [html, later]) expect(cards(page)).not.toMatch(/cumplido|se cumplió/i);
  });

  it('dateLabel distingue un día, un período y un "a más tardar"', () => {
    expect(dateLabel(item('ley-19628'))).toBe('28 de agosto de 1999');
    expect(dateLabel(item('consejo-agencia'))).toBe('A más tardar el 15 de enero de 2027');
    expect(dateLabel(item('registro-bancos'))).toBe('Del 16 de agosto de 2027 al 14 de octubre de 2027');
  });

  it('enlaza la privacidad, el blog y el portafolio con rutas relativas a su carpeta', () => {
    expect(html).toContain('<a href="../../">Portafolio</a> / <a href="../../privacidad/">Privacidad</a>');
    expect(html).toContain('<a href="../../blog/">Blog</a>');
    expect(html).toContain('<a href="../../versiones/" data-testid="version-link">');
  });

  it('SEO: canonical, Open Graph, indexable y JSON-LD Article + ItemList + BreadcrumbList', () => {
    const page = buildTimelinePage(profile, now);
    expect(TIMELINE_PATH).toBe('proteccion-de-datos/linea-de-tiempo/index.html');
    expect(page.title).toBe(`Línea de tiempo de la protección de datos personales en Chile (1999–2028) · ${profile.name}`);
    expect(page.head).toContain(`<link rel="canonical" href="${TIMELINE_URL}" />`);
    expect(page.head).toContain('<meta name="robots" content="index, follow, max-image-preview:large" />');
    expect(page.head).toContain('<meta property="og:type" content="article" />');
    const graph = buildTimelineJsonLd(profile)['@graph'];
    expect(graph.map((n) => n['@type'])).toEqual(['Article', 'ItemList', 'BreadcrumbList']);
    expect(graph[0]).toMatchObject({ url: TIMELINE_URL, dateModified: TIMELINE_VERIFIED_AT, inLanguage: 'es-CL' });
    expect(graph[0].citation.map((c) => c.name)).toEqual([
      'Ley 19.628, sobre protección de la vida privada',
      'Ley 21.504, que prohíbe informar deudas de salud',
      'Ley 21.719, de protección de datos personales',
      'Ley 21.855, que posterga la Ley 21.719',
    ]);
    expect(graph[1].numberOfItems).toBe(TIMELINE.length);
    expect(graph[1].itemListElement[0]).toEqual({
      '@type': 'ListItem',
      position: 1,
      name: '28 de agosto de 1999: Ley 19.628, sobre protección de la vida privada',
      url: `${TIMELINE_URL}#ley-19628`,
    });
    expect(graph[2].itemListElement.map((i) => i.name)).toEqual(['Portafolio', 'Privacidad y términos', 'Línea de tiempo']);
    expect(buildTimelinePage(profile).html).toContain('Situación al generar esta página');
  });
});
