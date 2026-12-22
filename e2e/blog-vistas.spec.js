// Spec 17: a post with two views, Visual and Analytical, on desktop and mobile.
import { expect, test } from '@playwright/test';

const URL_POST = './blog/agentes-ia-en-qa/';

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

test.describe('Artículo con dos vistas (spec 17)', () => {
  test('abre en Visual y el selector cambia a Analítica y de vuelta, sin errores ni violaciones de CSP', async ({ page }) => {
    const problems = await watch(page);
    await page.goto(URL_POST);
    const visual = page.getByRole('button', { name: /^Visual · \d+ min$/ });
    const analitica = page.getByRole('button', { name: /^Analítica · \d+ min$/ });
    await expect(visual).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('vista-visual')).toBeVisible();
    await expect(page.getByTestId('vista-analitica')).toBeHidden();
    await expect(page.getByRole('heading', { name: 'Metodología de trabajo' })).toBeVisible();
    await expect(page.locator('.insignia-conocido')).toHaveText('Error conocido');
    await noOverflow(page);

    await analitica.click();
    await expect(analitica).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('vista-visual')).toBeHidden();
    await expect(page.getByTestId('vista-analitica')).toBeVisible();
    await expect(page.getByTestId('indice')).toBeVisible();
    await expect(page.locator('#errores-conocidos')).toBeAttached();
    await noOverflow(page);

    await visual.focus();
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('vista-visual')).toBeVisible();
    // Shared by both views.
    await expect(page.locator('#preguntas-frecuentes dt')).toHaveCount(4);
    await expect(page.locator('#fuentes li')).toHaveCount(11);
    expect(problems).toEqual([]);
  });

  test('"Ver cómo se midió" abre y cierra el detalle de cada caso, con el dedo o el teclado', async ({ page }) => {
    await page.goto(URL_POST);
    const caso = page.locator('.caso').nth(1);
    const detalle = caso.locator('details p');
    await caso.scrollIntoViewIfNeeded();
    await expect(detalle).toBeHidden();
    if (page.context()._options.hasTouch) await caso.locator('summary').tap();
    else await caso.locator('summary').click();
    await expect(detalle).toBeVisible();
    await caso.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(detalle).toBeHidden();
    await expect(page.locator('.caso')).toHaveCount(4);
  });

  test('la imagen para compartir y el script de las vistas se sirven desde el sitio', async ({ request }) => {
    for (const [path, type] of [
      ['blog/agentes-ia-en-qa/og.png', 'image/png'],
      ['blog/vistas.js', 'javascript'],
    ]) {
      const res = await request.get(path);
      expect(res.status(), path).toBe(200);
      expect(res.headers()['content-type'], path).toContain(type);
    }
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('no muestra el selector y se leen las dos vistas, una debajo de la otra', async ({ page }) => {
      await page.goto(URL_POST);
      await expect(page.locator('.selector-vistas')).toBeHidden();
      await expect(page.getByTestId('vista-visual')).toBeVisible();
      await expect(page.getByTestId('vista-analitica')).toBeVisible();
      await expect(page.locator('.caso details').first()).toBeVisible();
      await noOverflow(page);
    });
  });
});
