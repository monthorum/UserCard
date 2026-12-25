// Spec 22: the comic "¿Y el pan de Pascua?", third view of a post, on desktop and mobile.
import { expect, test } from '@playwright/test';

const URL_POST = './blog/decidir-con-lo-que-hay/';
const ART = /decidir-con-lo-que-hay\/(?!antes-despues).*\.webp$/;
const PATHS = [
  'X',
  ...['D', 'A'].flatMap((e) => ['P', 'M'].flatMap((g) => ['C', 'F'].flatMap((v) => ['S', 'N'].map((s) => `H${e}${g}${v}${s}`)))),
];

/** Collects console errors, failed or missing files, CSP violations and the art of the comic that was asked for. */
async function watch(page) {
  const problems = [];
  const art = [];
  page.on('console', (msg) => msg.type() === 'error' && problems.push(`console: ${msg.text()}`));
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => problems.push(`requestfailed: ${req.url()}`));
  page.on('response', (res) => res.status() >= 400 && problems.push(`${res.status()}: ${res.url()}`));
  page.on('request', (req) => ART.test(req.url()) && art.push(req.url()));
  await page.exposeFunction('reportViolation', (v) => problems.push(`csp: ${v}`));
  await page.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (e) => window.reportViolation(`${e.violatedDirective} ${e.blockedURI}`)),
  );
  return { problems, art };
}
const noOverflow = async (page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
const choose = async (page, path) => {
  for (const [i, code] of [...path].entries()) await page.locator(`[data-index="${i}"][data-code="${code}"]`).click();
};

test.describe('Artículo con cómic (spec 22)', () => {
  test.use({ reducedMotion: 'reduce' });

  test('los 17 caminos llegan a 17 finales distintos, sin desborde, errores ni violaciones de CSP', async ({ page }) => {
    test.slow();
    const { problems, art } = await watch(page);
    await page.goto(URL_POST, { waitUntil: 'networkidle' });
    expect(art, 'ninguna ilustración se descarga antes de abrir el juego').toEqual([]);
    await page.getByRole('button', { name: 'Juego 17 finales' }).click();
    await expect.poll(() => art.length).toBeGreaterThan(5);
    await page.getByRole('button', { name: 'Empezar a decidir' }).click();
    const endings = new Set();
    for (const path of PATHS) {
      await choose(page, path);
      endings.add(await page.locator('.fin h2').textContent());
      await noOverflow(page);
      await page.getByRole('button', { name: 'Probar otro camino' }).click();
    }
    expect(endings.size).toBe(17);
    expect(problems).toEqual([]);
  });

  test('cada decisión ocupa poco más de una pantalla, y la respondida deja su lugar a la siguiente', async ({ page }) => {
    await page.goto(`${URL_POST}#juego`);
    await page.getByRole('button', { name: 'Empezar a decidir' }).click();
    const question = page.locator('[data-question]');
    for (const code of 'HDPFS') {
      await expect(question).toHaveCount(1);
      expect((await question.boundingBox()).height).toBeLessThan(900);
      await page.locator(`[data-code="${code}"]`).click();
    }
    await expect(question).toHaveCount(0);
    await expect(page.locator('.camino li')).toHaveCount(5);
    const [ink, paper] = await page.locator('.fin h2').evaluate((el) => {
      const { color, backgroundColor } = getComputedStyle(el);
      return [color, backgroundColor].map((value) => Number(value.match(/\d+/)[0]));
    });
    expect(paper - ink, 'el título del final se lee: tinta oscura sobre papel claro').toBeGreaterThan(150);
  });

  test('en el celular se elige con los botones de abajo, y la carta no repite el suyo', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 760 });
    await page.goto(`${URL_POST}#juego`);
    await page.getByRole('button', { name: 'Empezar a decidir' }).click();
    const card = page.locator('[data-code="X"]');
    const below = page.locator('[data-order="1"]');
    expect((await page.locator('.cartas .elige').first().boundingBox()).height).toBeLessThanOrEqual(1);
    await expect(card).not.toBeInViewport({ ratio: 0.5 });
    await expect(below).toHaveText('Ver: bajar caminando');
    await below.click();
    await expect(card).toBeInViewport({ ratio: 0.5 });
    await expect(below).toHaveText('Elegir: bajar caminando');
    await page.locator('.cartas').evaluate((el) => el.scrollTo({ left: 0 }));
    await expect(below).toHaveText('Ver: bajar caminando');
    await noOverflow(page);
    await page.locator('[data-order="0"]').click();
    await expect(page.locator('[data-question="1"]')).toBeVisible();
  });

  test('en una pantalla ancha cada carta conserva su botón', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 760 });
    await page.goto(`${URL_POST}#juego`);
    await page.getByRole('button', { name: 'Empezar a decidir' }).click();
    expect((await page.locator('.cartas .elige').first().boundingBox()).height).toBeGreaterThan(30);
    await expect(page.locator('.turnos')).toBeHidden();
  });

  test('se juega completo con el teclado y el foco pasa a cada parte nueva', async ({ page }) => {
    await page.goto(`${URL_POST}#juego`);
    await expect(page.getByTestId('vista-juego')).toBeVisible();
    await page.getByRole('button', { name: 'Empezar a decidir' }).focus();
    await page.keyboard.press('Enter');
    for (let i = 0; i < 5; i++) {
      await expect(page.locator(`[data-question="${i}"] h2`)).toBeFocused();
      await page.keyboard.press('Tab');
      // Some browsers stop first at the row of cards, because it scrolls.
      if (
        !(await page
          .locator('.op')
          .first()
          .evaluate((el) => el === document.activeElement))
      )
        await page.keyboard.press('Tab');
      await page.keyboard.press('Enter');
    }
    await expect(page.locator('.fin h2')).toBeFocused();
    await expect(page.locator('.fin h2')).toHaveText('Final 1: El hielo habló');
    await page
      .getByRole('button', { name: /Con un sensor/ })
      .last()
      .press('Enter');
    await page.getByRole('button', { name: 'Igual', exact: true }).press('Enter');
    await expect(page.locator('.diferencia .big')).toBeFocused();
    await expect(page.locator('.diferencia')).toContainText('El otro: Acertar sin saber por qué');
  });
});

test('las viñetas del cómic entran al llegar a ellas y se pueden pausar (spec 22)', async ({ page }) => {
  await page.goto(`${URL_POST}#juego`);
  const last = page.locator('.juego > .panel').last();
  await expect(last).toHaveClass(/espera/);
  await last.scrollIntoViewIfNeeded();
  await expect(last).not.toHaveClass(/espera/);
  await page.getByRole('button', { name: 'Pausar' }).click();
  await expect(page.getByRole('button', { name: 'Reanudar' })).toHaveAttribute('aria-pressed', 'true');
  expect(await page.locator('.cover .pan-luna').evaluate((el) => getComputedStyle(el).animationPlayState)).toBe('paused');
});

test('sin JavaScript se leen las tres vistas y la tabla con los 17 finales (spec 22)', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
  const page = await context.newPage();
  await page.goto(URL_POST);
  await expect(page.getByTestId('vista-analitica')).toBeVisible();
  await expect(page.getByTestId('vista-juego').locator('tbody tr')).toHaveCount(17);
  await noOverflow(page);
  await context.close();
});

test('el artículo cuenta cómo se hizo: soluciones, proceso, método, herramientas y límites (spec 22)', async ({ page }) => {
  await page.goto(URL_POST);
  await page.getByRole('button', { name: /^Analítica/ }).click();
  for (const name of [
    'Las otras soluciones que evalué',
    'El proceso, paso a paso',
    'El método con agentes',
    'Las herramientas',
    'Los límites',
  ])
    await expect(page.getByRole('heading', { name })).toBeVisible();
  await noOverflow(page);
});
