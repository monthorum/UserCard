// Spec 16: turns the Mermaid flowcharts of a blog post into static SVG, once, with a headless browser:
//   CHROME_PATH=/usr/bin/google-chrome npm run blog:diagramas [slug]
// Output: content/investigacion/<slug>/diagramas/flujo-N.svg. Each file starts with the SHA-256 of its
// Mermaid block, so the build fails if the block changes and the SVG is not regenerated. The SVG has no
// <style> and no style="…" (the CSP is style-src 'self'): src/styles/blog-diagramas.css styles it. Every
// node gets data-tip / data-grupo / tabindex for the details, and every arrow the two nodes it joins.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { chromium } from 'playwright';
import { sourceHash } from '../../src/lib/diagramHash.js';

const slug = process.argv[2] ?? 'dynatrace-ley-ia-chile';
const root = new URL('../../', import.meta.url);
const markdown = await readFile(new URL(`content/investigacion/${slug}.md`, root), 'utf8');
const flows = [...markdown.matchAll(/```mermaid\n(flowchart[\s\S]*?)```/g)].map((m) => m[1].trim());
const mermaidPath = createRequire(import.meta.url).resolve('mermaid/dist/mermaid.min.js');

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage();
await page.setContent('<div id="lienzo"></div>');
await page.addScriptTag({ path: mermaidPath });
const svgs = await page.evaluate(async (sources) => {
  /* global mermaid */
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    htmlLabels: false,
    flowchart: { htmlLabels: false, curve: 'basis', padding: 12 },
    themeVariables: { fontFamily: 'system-ui, sans-serif', fontSize: '14px' },
  });
  const host = document.getElementById('lienzo');
  const out = [];
  for (const [i, src] of sources.entries()) {
    const { svg } = await mermaid.render(`flujo${i}`, src);
    host.innerHTML = svg;
    const el = host.querySelector('svg');
    el.querySelectorAll('style').forEach((s) => s.remove());
    el.querySelectorAll('[style]').forEach((s) => s.removeAttribute('style'));
    el.removeAttribute('style');
    const [, , w, h] = el.getAttribute('viewBox').split(/\s+/).map(Number);
    el.setAttribute('width', String(Math.round(w)));
    el.setAttribute('height', String(Math.round(h)));
    el.setAttribute('role', 'group');
    el.querySelectorAll('g.node').forEach((n, order) => {
      const key = n.dataset.id;
      n.setAttribute('data-tip', `f${i}:${key}`);
      n.setAttribute('data-grupo', key);
      n.setAttribute('data-i', String(order));
      n.setAttribute('tabindex', '0');
      n.setAttribute('role', 'button');
      n.setAttribute('aria-describedby', 'detalle');
    });
    el.querySelectorAll('path.flowchart-link').forEach((e) => {
      const [from, to] = e.dataset.ast.replace(/^e:/, '').split('>');
      e.setAttribute('data-grupo', `${from} ${to}`);
      e.removeAttribute('data-points');
    });
    out.push(el.outerHTML);
  }
  return out;
}, flows);
await browser.close();

const dir = new URL(`content/investigacion/${slug}/diagramas/`, root);
await mkdir(dir, { recursive: true });
for (const [i, svg] of svgs.entries()) {
  await writeFile(new URL(`flujo-${i + 1}.svg`, dir), `<!-- fuente-sha256: ${sourceHash(flows[i])} -->\n${svg}\n`);
}
console.warn(`blog:diagramas: ${svgs.length} flujos de ${slug}`);
