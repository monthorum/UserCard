// Spec 21: a post told as a test report, with its network of clues and its checklist.
import { expect, test } from '@playwright/test';

const URL_POST = './blog/probar-una-oferta-laboral/';
const noOverflow = async (page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);

test.describe('Artículo contado como informe (spec 21)', () => {
  test('muestra la red, los casos y la lista sin errores, scroll horizontal ni violaciones de CSP', async ({ page }) => {
    const problems = [];
    page.on('console', (msg) => msg.type() === 'error' && problems.push(`console: ${msg.text()}`));
    page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
    page.on('requestfailed', (req) => problems.push(`requestfailed: ${req.url()}`));
    await page.exposeFunction('reportViolation', (v) => problems.push(`csp: ${v}`));
    await page.addInitScript(() =>
      document.addEventListener('securitypolicyviolation', (e) => window.reportViolation(`${e.violatedDirective} ${e.blockedURI}`)),
    );
    await page.goto(URL_POST);
    await expect(page.locator('.prueba')).toHaveCount(9);
    await expect(page.getByRole('img', { name: /^Red que une 7 antecedentes con 4 preguntas/ })).toBeVisible();
    await expect(page.locator('.red-preguntas > li')).toHaveCount(4);
    await noOverflow(page);

    // No clue name reaches the lines of the drawing.
    const widest = await page.locator('.red-dibujo').evaluate((svg) => {
      const names = [...svg.querySelectorAll('g:not(.pregunta) > text')];
      return Math.max(...names.map((t) => t.getBBox().x + t.getBBox().width));
    });
    expect(widest).toBeLessThan(128);

    const detail = page.locator('.prueba details p').first();
    await expect(detail).toBeHidden();
    await page.locator('.prueba summary').first().click();
    await expect(detail).toBeVisible();

    await page.getByRole('button', { name: /^Analítica/ }).click();
    await expect(page.locator('#la-red-de-antecedentes')).toBeVisible();
    await noOverflow(page);
    expect(problems).toEqual([]);
  });

  test('la lista cuenta las marcas, las borra y no guarda nada', async ({ page }) => {
    await page.goto(URL_POST);
    const lista = page.getByTestId('lista');
    const stored = () => page.evaluate(() => JSON.stringify([localStorage, sessionStorage]));
    const before = await stored();
    await lista.getByLabel('Leí el contrato completo').check();
    await expect(lista.getByRole('status')).toContainText('1 de 13.');
    expect(await stored()).toBe(before);
    await lista.getByRole('button', { name: 'Borrar marcas' }).click();
    await expect(lista.getByRole('status')).toContainText('0 de 13.');
  });

  test('la imagen para compartir y el script de la lista se sirven desde el sitio', async ({ request }) => {
    for (const [path, type] of [
      ['blog/probar-una-oferta-laboral/og.png', 'image/png'],
      ['blog/lista.js', 'javascript'],
    ]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()['content-type'], path).toContain(type);
    }
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('las casillas se pueden marcar y los botones quedan ocultos', async ({ page }) => {
      await page.goto(URL_POST);
      await page.getByTestId('lista').getByLabel('Leí el contrato completo').check();
      await expect(page.locator('[data-lista-estado]')).toBeHidden();
      await noOverflow(page);
    });
  });
});
