import { readFile, readdir } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import {
  SERIES,
  flowFigure,
  lineChartFigure,
  makeFigureRenderer,
  niceStep,
  parseXyChart,
  pieFigure,
  readDiagram,
  sourceHash,
  timelineFigure,
} from '../../src/lib/blogFigures.js';

const XY = `xychart-beta
  title "Pérdida mensual (miles de USD)"
  x-axis [M1, M2, M3]
  y-axis "Miles de USD" 0 --> 600
  line [25, 20, 5]
  line [80, 70, 20]
  line [600, 400, 50]`;
const PIE = `pie showData
  title Costo total
  "Caídas" : 900
  "Legal" : 200`;
const TIMELINE = `timeline
  title Hitos`;
const FLOW = 'flowchart TD\n  A[Inicio] --> B[Fin]';
const svgFile = (source, svg = '<svg viewBox="0 0 10 10"><g class="node" data-id="A"></g></svg>') =>
  `<!-- fuente-sha256: ${sourceHash(source)} -->\n${svg}\n`;
const ASSETS = {
  diagrams: [svgFile(FLOW)],
  details: {
    flows: [{ name: 'correcto', nodes: { A: { t: 'Inicio' } } }],
    timeline: [{ fecha: '2024-12-13', evento: 'Se publica <la ley>', f: [['Multas', 'Hasta 20.000 UTM']] }],
    pieNames: { Caídas: 'Caídas sin monitoreo' },
  },
};

describe('figuras del blog (spec 16)', () => {
  it('readDiagram separa el hash de la fuente y el SVG; sin línea de hash no hay hash', () => {
    expect(readDiagram(svgFile(FLOW))).toEqual({
      hash: sourceHash(FLOW),
      svg: '<svg viewBox="0 0 10 10"><g class="node" data-id="A"></g></svg>',
    });
    expect(readDiagram('<svg/>')).toEqual({ hash: null, svg: '<svg/>' });
    expect(sourceHash(`  ${FLOW}\n`)).toBe(sourceHash(FLOW));
  });

  it('flowFigure marca el flujo incorrecto, el correcto y deja neutro el resto', () => {
    expect(flowFigure('<svg/>', 0, { A: { t: 'x' } }, 'incorrecto')).toEqual({
      html: expect.stringContaining('class="figura diagrama anim mal"'),
      details: { 'f0:A': { t: 'x' } },
    });
    expect(flowFigure('<svg/>', 1, {}, 'correcto').html).toContain('class="figura diagrama anim bien"');
    expect(flowFigure('<svg/>', 2, {}, 'otro').html).toContain('class="figura diagrama anim"><div class="lienzo"><svg/>');
  });

  it('parseXyChart y niceStep leen el bloque y eligen un paso redondo', () => {
    expect(parseXyChart(XY)).toEqual({
      title: 'Pérdida mensual (miles de USD)',
      xs: ['M1', 'M2', 'M3'],
      yLabel: 'Miles de USD',
      max: 600,
      lines: [
        [25, 20, 5],
        [80, 70, 20],
        [600, 400, 50],
      ],
    });
    expect([120, 3, 0.4, 22, 700].map(niceStep)).toEqual([200, 5, 0.5, 25, 1000]);
  });

  it('el gráfico de líneas tiene una columna enfocable por mes, leyenda y etiquetas finales que no se tapan', () => {
    const { html, details } = lineChartFigure(XY, 0);
    expect(html.match(/class="columna"/g)).toHaveLength(3);
    expect(html).toContain('data-tip="g0:2"');
    expect(html).toContain('Datos simulados');
    expect(html.match(/data-serie="\d"/g)).toEqual(['data-serie="0"', 'data-serie="1"', 'data-serie="2"']);
    expect(html).not.toMatch(/style=/);
    expect(details['g0:0']).toEqual({
      t: 'Mes 1 · pérdida del mes',
      f: SERIES.map((s, k) => [s, `USD ${[25, 80, 600][k]} mil`]),
      n: 'El escenario crítico pierde USD 575 mil más que el bueno. Datos simulados.',
    });
    const ends = [...html.matchAll(/<text class="fin" x="[\d.]+" y="([\d.-]+)">/g)].map((m) => Number(m[1]));
    for (let i = 1; i < ends.length; i++) expect(Math.abs(ends[i] - ends[i - 1])).toBeGreaterThanOrEqual(15);
    const cumulative = lineChartFigure(XY.replace('Pérdida mensual', 'Pérdida acumulada'), 1);
    expect(cumulative.details['g1:1'].t).toBe('Mes 2 · acumulado');
    expect(cumulative.details['g1:1'].n).toMatch(/^El escenario crítico acumula USD 380 mil/);
  });

  it('la dona usa el nombre largo si existe, el porcentaje y un arco grande para la porción mayor', () => {
    const { html, details } = pieFigure(PIE, { Caídas: 'Caídas sin monitoreo' });
    expect(details['p:0'].t).toBe('Caídas sin monitoreo');
    expect(details['p:1'].t).toBe('Legal');
    expect(details['p:0'].f[1]).toEqual(['Del total', '82 %']);
    expect(html).toMatch(/A120 120 0 1 1/);
    expect(html).toMatch(/A120 120 0 0 1/);
    expect(html).toContain('total USD 1.100 mil');
    expect(pieFigure(PIE).details['p:0'].t).toBe('Caídas');
  });

  it('la línea de tiempo es una lista ordenada con la fecha de cada hito', () => {
    const { html, details } = timelineFigure(TIMELINE, ASSETS.details.timeline);
    expect(html).toContain('<ol class="linea-tiempo"><li data-tip="t:0" data-fecha="2024-12-13" data-i="0"');
    expect(html).toContain('Se publica &lt;la ley&gt;');
    expect(details).toEqual({ 't:0': { t: 'Se publica <la ley>', f: [['Multas', 'Hasta 20.000 UTM']], fecha: '2024-12-13' } });
  });

  it('makeFigureRenderer dibuja cada bloque Mermaid en orden y junta los detalles', () => {
    const { render, details } = makeFigureRenderer({ slug: 'x' }, ASSETS);
    expect(render('js', 'flowchart')).toBeUndefined();
    expect(render('mermaid', 'sequenceDiagram')).toBeUndefined();
    expect(render('mermaid', FLOW)).toContain('diagrama anim bien');
    expect(render('mermaid', XY)).toContain('data-tip="g0:0"');
    expect(render('mermaid', PIE)).toContain('data-tip="p:1"');
    expect(render('mermaid', TIMELINE)).toContain('data-tip="t:0"');
    expect(Object.keys(details)).toEqual(expect.arrayContaining(['f0:A', 'g0:2', 'p:1', 't:0']));
  });

  it('falla si falta el SVG o los detalles de un flujo, o si el bloque cambió y el SVG no se regeneró', () => {
    expect(() => makeFigureRenderer({ slug: 'x' }, { ...ASSETS, diagrams: [] }).render('mermaid', FLOW)).toThrow(
      'x: falta el SVG o los detalles del flujo 1; ejecuta npm run blog:diagramas',
    );
    expect(() =>
      makeFigureRenderer({ slug: 'x' }, { ...ASSETS, details: { ...ASSETS.details, flows: [] } }).render('mermaid', FLOW),
    ).toThrow('falta el SVG o los detalles del flujo 1');
    expect(() => makeFigureRenderer({ slug: 'x' }, ASSETS).render('mermaid', `${FLOW}\n  B --> C`)).toThrow(
      'x: el flujo 1 cambió y su SVG no se regeneró; ejecuta npm run blog:diagramas',
    );
  });

  it('los SVG versionados no traen estilos en línea ni recursos externos (CSP)', async () => {
    const dir = new URL('../../content/investigacion/dynatrace-ley-ia-chile/diagramas/', import.meta.url);
    const files = (await readdir(dir)).filter((f) => f.endsWith('.svg'));
    expect(files).toHaveLength(7);
    for (const f of files) {
      const { hash, svg } = readDiagram(await readFile(new URL(f, dir), 'utf8'));
      expect(hash, f).toMatch(/^[0-9a-f]{64}$/);
      expect(svg, f).not.toMatch(/\sstyle=|<style|<script|<foreignObject|href="http/i);
    }
  });
});
