// Spec 16: the share image (1200 × 630) of a blog post, in the site's black and white, made once with
// a headless browser:  CHROME_PATH=/usr/bin/google-chrome npm run blog:og [slug]
// Output: public/blog/<slug>/og.png, which the post names in its frontmatter (image: og.png).
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import { parse as parseYaml } from 'yaml';

const slug = process.argv[2] ?? 'dynatrace-ley-ia-chile';
const root = new URL('../../', import.meta.url);
const raw = await readFile(new URL(`content/investigacion/${slug}.md`, root), 'utf8');
const meta = parseYaml(raw.match(/^---\n([\s\S]*?)\n---/)[1]);
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const html = `<!doctype html><html lang="es"><body style="margin:0">
<div style="width:1200px;height:630px;box-sizing:border-box;padding:64px 72px;background:#050505;color:#f5f5f5;font-family:system-ui,sans-serif;display:flex;flex-direction:column;justify-content:space-between">
  <div style="font-size:26px;color:#a3a3a3">Blog de investigación QA · Manuel Mendoza Tapia</div>
  <div>
    <div style="font-size:64px;font-weight:800;line-height:1.1">${esc(meta.title)}</div>
    <div style="margin-top:24px;font-size:28px;color:#d4d4d4;line-height:1.35">${esc(meta.description)}</div>
  </div>
  <div style="display:flex;gap:16px;font-size:24px">
    <span style="border:2px dashed #f5f5f5;border-radius:999px;padding:6px 18px">${meta.review === 'abierta' ? `Análisis en revisión abierta · v${esc(meta.version ?? '1.0')}` : 'Artículo'}</span>
    ${
      meta.review === 'abierta'
        ? '<span style="border:2px solid #5a5a5a;border-radius:999px;padding:6px 18px;color:#a3a3a3">Datos simulados · no es asesoría legal</span>'
        : meta.tags
            .slice(0, 3)
            .map((t) => `<span style="border:2px solid #5a5a5a;border-radius:999px;padding:6px 18px;color:#d4d4d4">#${esc(t)}</span>`)
            .join('')
    }
  </div>
</div></body></html>`;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html);
const dir = new URL(`public/blog/${slug}/`, root);
await mkdir(dir, { recursive: true });
await page.screenshot({ path: new URL('og.png', dir).pathname });
await browser.close();
console.warn(`blog:og: public/blog/${slug}/og.png`);
