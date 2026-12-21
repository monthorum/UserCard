// Spec 16: the post in open review, with its interactive figures, on desktop and mobile.
import { expect, test } from '@playwright/test';

const URL_POST = './blog/dynatrace-ley-ia-chile/';

/** Collects console errors, failed requests and CSP violations while the page is open. */
async function watch(page) {
  const problems = [];
  page.on('console', (msg) => msg.type() === 'error' && problems.push(`console: ${msg.text()}`));
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => problems.push(`requestfailed: ${req.url()}`));
  await page.exposeFunction('reportViolation', (v) => problems.push(`csp: ${v}`));
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (e) => window.reportViolation(`${e.violatedDirective} ${e.blockedURI}`)),
  );
  return problems;
}
const noOverflow = async (page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

test.describe('Artículo en revisión abierta (spec 16)', () => {
  test('aviso, índice, enlaces para reportar, preguntas frecuentes y figuras, sin errores ni violaciones de CSP', async ({ page }) => {
    const problems = await watch(page);
    await page.goto(URL_POST);
    await expect(page.getByTestId('aviso-revision')).toContainText('Análisis en revisión abierta · v1.0');
    await expect(page.getByTestId('indice').getByRole('link')).toHaveCount(23);
    await expect(page.getByTestId('ficha')).toContainText('Manuel Mendoza Tapia');
    await expect(page.getByTestId('ficha-version')).toHaveText('1.0');
    await expect(page.getByTestId('ficha')).toContainText('Cómo citar (APA)');
    const report = page.getByTestId('reportar');
    expect(await report.count()).toBeGreaterThan(20);
    const href = new URL(await report.first().getAttribute('href'));
    expect(href.origin + href.pathname).toBe('https://github.com/monthorum/UserCard/issues/new');
    expect(href.searchParams.get('template')).toBe('correccion-blog.yml');
    for (const rel of await report.evaluateAll((as) => as.map((a) => a.rel))) expect(rel).toBe('noopener noreferrer');
    await expect(page.locator('#preguntas-frecuentes dt')).toHaveCount(6);
    await expect(page.locator('figure.diagrama')).toHaveCount(7);
    await expect(page.locator('figure.grafico')).toHaveCount(2);
    await expect(page.locator('html')).toHaveClass(/\bjs\b/);
    await expect(page.locator('.linea-tiempo li.hoy')).toHaveCount(1);
    await page.locator('figure.linea').scrollIntoViewIfNeeded();
    await expect(page.locator('figure.linea')).toHaveClass(/visible/);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await noOverflow(page);
    expect(await page.locator('[style]').evaluateAll((els) => els.filter((e) => !e.matches('#detalle, [data-i], li.hoy')).length)).toBe(0);
    expect(problems).toEqual([]);
  });

  test('el detalle de un paso se abre con el mouse o el dedo, con el teclado, cabe en pantalla y se cierra', async ({ page }) => {
    const problems = await watch(page);
    await page.goto(URL_POST);
    const node = page.locator('figure.diagrama').nth(1).locator('g.node').first();
    await node.scrollIntoViewIfNeeded();
    const tip = page.locator('#detalle');
    if (page.context()._options.hasTouch) await node.tap();
    else await node.hover();
    await expect(tip).toBeVisible();
    await expect(tip.locator('strong')).toHaveText('1 · Recepción');
    await expect(page.locator('figure.diagrama').nth(1)).toHaveClass(/enfocado/);
    const box = await tip.boundingBox();
    const { width, height } = page.viewportSize();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    expect(box.y + box.height).toBeLessThanOrEqual(height);
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();

    // A tap also focuses the step: start the keyboard path from outside the figure.
    await page.evaluate(() => document.activeElement?.blur());
    await node.focus();
    await expect(tip).toBeVisible();
    await page.keyboard.press('Tab');
    await expect(tip.locator('strong')).toHaveText('2 · Identidad');
    await page.keyboard.press('Escape');
    await expect(tip).toBeHidden();
    expect(problems).toEqual([]);
  });

  test('cada mes del gráfico muestra los tres escenarios y la leyenda oculta una línea', async ({ page }) => {
    await page.goto(URL_POST);
    const chart = page.locator('figure.grafico').first();
    await chart.scrollIntoViewIfNeeded();
    await chart.locator('rect.columna').first().focus();
    await expect(page.locator('#detalle dt')).toHaveText(['Bueno', 'Medio', 'Crítico']);
    await expect(page.locator('#detalle')).toContainText('Datos simulados.');
    const critical = chart.locator('.leyenda button[data-serie="2"]');
    await critical.click();
    await expect(critical).toHaveAttribute('aria-pressed', 'false');
    await expect(chart.locator('g.serie-2')).toBeHidden();
    await critical.click();
    await expect(chart.locator('g.serie-2')).toBeVisible();
  });

  test('la imagen para compartir y los archivos de las figuras se sirven desde el sitio', async ({ request }) => {
    for (const [path, type] of [
      ['blog/dynatrace-ley-ia-chile/og.png', 'image/png'],
      ['blog/interactivo.js', 'javascript'],
      ['blog/diagramas.css', 'text/css'],
    ]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()['content-type'], path).toContain(type);
    }
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('las figuras, las tablas y las preguntas se leen igual', async ({ page }) => {
      await page.goto(URL_POST);
      await expect(page.locator('figure.diagrama svg')).toHaveCount(7);
      await expect(page.locator('figure.diagrama g.node').first()).toBeVisible();
      await expect(page.locator('figure.linea li').first()).toBeVisible();
      await expect(page.locator('.tabla table').first()).toBeVisible();
      await expect(page.locator('#preguntas-frecuentes dd').first()).toBeVisible();
      await expect(page.locator('#detalle')).toBeHidden();
      await noOverflow(page);
    });
  });
});
