import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import jsQR from 'jsqr';
import { certificateCards, longDate } from '../src/lib/certificates.js';

// Spec 18: the certificates in 3D, their images and their analytics.
const profile = JSON.parse(await readFile(new URL('../src/data/profile.json', import.meta.url), 'utf8'));
const cards = certificateCards(profile.certifications);
const verifiable = cards.findIndex((card) => card.url);

/** Any text with the shape of a Chilean RUT and a valid check digit. */
function containsRut(text) {
  return [...String(text).matchAll(/(\d{1,2}\.?\d{3}\.?\d{3})-?([\dkK])/g)].some(([, body, digit]) => {
    const digits = body.replace(/\D/g, '').split('').reverse();
    const sum = digits.reduce((total, value, i) => total + value * ((i % 6) + 2), 0);
    const check = 11 - (sum % 11);
    return digit.toUpperCase() === ({ 10: 'K', 11: '0' }[check] ?? String(check));
  });
}

const viewer = (page) => page.getByTestId('cert-viewer');
const name = (page) => page.getByTestId('cert-name');
const next = (page) => page.getByRole('button', { name: 'Certificado siguiente' });

async function open3d(page) {
  await viewer(page).scrollIntoViewIfNeeded();
  await expect(page.getByTestId('cert-stage')).toHaveAttribute('data-mode', '3d', { timeout: 30_000 });
  await page.getByTestId('cert-stage').evaluate((stage) => stage.scrollIntoView({ block: 'center' }));
}

/** Pixels of an image as jsQR needs them. They travel as base64 greys: a plain array of a phone screenshot exhausts the tab. */
async function readPixels(page, url) {
  const { gray, width, height } = await page.evaluate(async (source) => {
    const bitmap = await createImageBitmap(await (await fetch(source)).blob());
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d');
    context.drawImage(bitmap, 0, 0);
    const { data } = context.getImageData(0, 0, bitmap.width, bitmap.height);
    let text = '';
    for (let i = 0; i < data.length; i += 4) text += String.fromCharCode((data[i] * 2 + data[i + 1] * 5 + data[i + 2]) >> 3);
    return { gray: btoa(text), width: bitmap.width, height: bitmap.height };
  }, url);
  const rgba = new Uint8ClampedArray(width * height * 4).fill(255);
  Buffer.from(gray, 'base64').forEach((value, i) => rgba.fill(value, i * 4, i * 4 + 3));
  return { rgba, width, height };
}

/** Decodes a QR from what the canvas shows on screen. */
async function qrOnScreen(page) {
  const png = await page.getByTestId('cert-stage').screenshot();
  // In a blank tab: the page is busy drawing two 3D scenes, and without a graphics card (CI) reading there could take a minute.
  const reader = await page.context().newPage();
  const { rgba, width, height } = await readPixels(reader, `data:image/png;base64,${png.toString('base64')}`);
  await reader.close();
  return jsQR(rgba, width, height)?.data;
}

/** Moves to a certificate with the button, wherever the row is. */
async function goTo(page, target) {
  for (let i = 0; i < cards.length && (await name(page).textContent()) !== cards[target].name; i++) await next(page).click();
  await expect(name(page)).toHaveText(cards[target].name);
}

test.describe('Certificados en 3D (spec 18)', () => {
  test.beforeEach(() => test.setTimeout(60_000));

  test('la escena se descarga solo al acercarse, sin errores ni violaciones de CSP, y la lista sigue completa', async ({ page }) => {
    const errors = [];
    const scripts = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
    page.on('request', (request) => request.url().includes('certScene') && scripts.push(request.url()));
    await page.goto('./');
    await expect(viewer(page)).toBeAttached();
    await page.waitForTimeout(1000);
    expect(scripts).toEqual([]);
    await open3d(page);
    expect(scripts).toHaveLength(1);
    await expect(page.getByTestId('cert')).toHaveCount(profile.certifications.length);
    expect(errors).toEqual([]);
  });

  test('recorre todos los certificados con el botón y da la vuelta completa', async ({ page }) => {
    // Without a graphics card (CI) each change of certificate takes a couple of seconds.
    test.setTimeout(120_000);
    await page.goto('./');
    await open3d(page);
    for (const [i, card] of cards.entries()) {
      await expect(name(page)).toHaveText(card.name);
      await expect(page.getByTestId('cert-count')).toHaveText(`${i + 1} de ${cards.length}`);
      await expect(viewer(page)).toContainText(longDate(card.date));
      await expect(page.getByTestId('cert-verify')).toHaveCount(card.url ? 1 : 0);
      await next(page).click();
    }
    await expect(name(page)).toHaveText(cards[0].name);
  });

  test('con teclado: las flechas cambian de certificado y Enter lo da vuelta', async ({ page }) => {
    await page.goto('./');
    await viewer(page).scrollIntoViewIfNeeded();
    await page.getByTestId('cert-turn').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(name(page)).toHaveText(cards.at(-1).name);
    await page.keyboard.press('ArrowRight');
    await expect(name(page)).toHaveText(cards[0].name);
    await page.keyboard.press('Enter');
    await expect(page.getByTestId('cert-turn')).toHaveText('Ver frente');
  });

  test('en la escena: tocar da vuelta la lámina, arrastrar la gira y tocar la de al lado la trae al centro', async ({ page }) => {
    await page.goto('./');
    await open3d(page);
    await page.waitForTimeout(1500);
    const turn = page.getByTestId('cert-turn');
    const box = await page.getByTestId('cert-canvas').boundingBox();
    const centre = { x: box.x + box.width / 2, y: box.y + box.height * 0.6 };
    await page.mouse.click(centre.x, centre.y);
    await expect(turn).toHaveText('Ver frente');
    await page.waitForTimeout(2500);
    await page.mouse.move(centre.x - 60, centre.y);
    await page.mouse.down();
    await page.mouse.move(centre.x + 230, centre.y, { steps: 12 });
    await page.mouse.up();
    await expect(turn).toHaveText('Ver reverso');
    await page.waitForTimeout(2500);
    await page.mouse.click(box.x + box.width - 4, box.y + box.height * 0.5);
    await expect(name(page)).toHaveText(cards[1].name);
  });

  test('el QR del reverso, leído de la pantalla, abre la misma verificación que el perfil', async ({ page }) => {
    await page.goto('./');
    await open3d(page);
    await goTo(page, verifiable);
    await page.getByTestId('cert-turn').click();
    await expect.poll(() => qrOnScreen(page), { timeout: 20_000 }).toBe(cards[verifiable].url);
    await expect(page.getByTestId('cert-verify')).toHaveAttribute('href', cards[verifiable].url);
    await expect(page.getByTestId('cert-verify')).toHaveAttribute('rel', 'noopener noreferrer');
  });

  test('"Ver en grande" abre el documento, se cierra con Escape y devuelve el foco', async ({ page }) => {
    await page.goto('./');
    const zoom = page.getByTestId('cert-zoom');
    await zoom.click();
    const dialog = page.getByTestId('cert-dialog');
    await expect(dialog).toBeVisible();
    await expect.poll(() => dialog.locator('img').evaluate((img) => img.naturalWidth)).toBe(cards[0].width);
    // The arrows move the document inside the dialog, not the certificates behind it.
    await page.keyboard.press('ArrowRight');
    await expect(name(page)).toHaveText(cards[0].name);
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(zoom).toBeFocused();
    await zoom.click();
    await dialog.getByRole('button', { name: 'Cerrar' }).click();
    await expect(dialog).toBeHidden();
  });

  test('sin WebGL se ven las imágenes, con los mismos controles y sin descargar la escena', async ({ page }) => {
    const scripts = [];
    page.on('request', (request) => request.url().includes('certScene') && scripts.push(request.url()));
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto('./');
    await viewer(page).scrollIntoViewIfNeeded();
    const image = page.getByTestId('cert-stage').locator('img');
    await expect.poll(() => image.evaluate((img) => img.naturalWidth)).toBe(cards[0].width);
    await page.getByTestId('cert-turn').click();
    await expect(page.getByTestId('cert-back')).toContainText(cards[0].code);
    await next(page).click();
    await expect(image).toHaveAttribute('alt', new RegExp(cards[1].issuer));
    expect(scripts).toEqual([]);
  });

  test('con movimiento reducido la lámina cambia de lado sin girar', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await open3d(page);
    await goTo(page, verifiable);
    await page.getByTestId('cert-turn').click();
    await page.waitForTimeout(400);
    expect(await qrOnScreen(page)).toBe(cards[verifiable].url);
  });

  test('no agrega scroll horizontal, tampoco en un teléfono angosto', async ({ page }) => {
    for (const width of [360, 390, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('./');
      await viewer(page).scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width} px`).toBeLessThanOrEqual(0);
    }
  });

  test('ningún QR ni texto de los certificados publicados contiene un RUT', async ({ page }) => {
    test.setTimeout(120_000);
    expect(containsRut('11.111.111-1'), 'el detector funciona').toBe(true);
    expect(containsRut(JSON.stringify(profile.certifications.map(({ code, name: title }) => [code, title])))).toBe(false);
    await page.goto('./');
    for (const card of cards) {
      const { rgba, width, height } = await readPixels(page, card.image);
      expect([width, height], card.id).toEqual([card.width, card.height]);
      // The whole page and its corners: a small QR is easier to find in a crop.
      const read = [jsQR(rgba, width, height)?.data];
      const [w, h] = [Math.floor(width / 3), Math.floor(height / 4)];
      for (const x0 of [0, width - w])
        for (const y0 of [0, height - h]) {
          const crop = new Uint8ClampedArray(w * h * 4);
          for (let y = 0; y < h; y++) crop.set(rgba.subarray(((y0 + y) * width + x0) * 4, ((y0 + y) * width + x0 + w) * 4), y * w * 4);
          read.push(jsQR(crop, w, h)?.data);
        }
      expect(read.filter(Boolean).some(containsRut), card.id).toBe(false);
      if (card.id === 'scrum-master') expect(read, 'el lector encuentra los QR').toContain(card.url);
    }
  });
});

test.describe('Certificados y Google Analytics (spec 18)', () => {
  const GTAG = 'https://www.googletagmanager.com/gtag/js**';
  const GOOGLE = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/;

  /** gtag.js stub: with consent, each event goes out as a hit with its parameters. Nothing reaches Google. */
  const stub = `(() => {
    let granted = false;
    const run = (args) => {
      const [command, a, b] = Array.from(args);
      if (command === 'consent') granted = b.analytics_storage === 'granted';
      if (command === 'event' && granted)
        fetch('https://region1.google-analytics.com/g/collect?en=' + a + '&params=' + encodeURIComponent(JSON.stringify(b || {})), { method: 'POST', mode: 'no-cors' });
    };
    const layer = (window.dataLayer = window.dataLayer || []);
    layer.forEach(run);
    const push = layer.push.bind(layer);
    layer.push = (...items) => { items.forEach(run); return push(...items); };
  })();`;

  test.beforeEach(() => test.setTimeout(60_000));

  async function visit(page) {
    const requests = [];
    const hits = [];
    await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    page.on('request', (request) => GOOGLE.test(request.url()) && requests.push(request.url()));
    await page.route(GTAG, (route) => route.fulfill({ contentType: 'text/javascript', body: stub }));
    await page.route(/google-analytics\.com\/g\/collect/, (route) => {
      const { searchParams } = new URL(route.request().url());
      if (/certificado/.test(searchParams.get('en'))) hits.push([searchParams.get('en'), JSON.parse(searchParams.get('params'))]);
      return route.fulfill({ status: 204, body: '' });
    });
    await page.goto('./');
    return { requests, hits };
  }

  /** The four actions that are measured, on the first certificate that can be verified online. */
  async function useCertificates(page) {
    await page
      .locator('body')
      .evaluate(() => document.addEventListener('click', (e) => e.target.closest('[data-testid=cert-verify]') && e.preventDefault()));
    await goTo(page, verifiable);
    await page.getByTestId('cert-turn').click();
    await page.getByTestId('cert-verify').click();
    await page.getByTestId('cert-zoom').click();
    await page.keyboard.press('Escape');
  }

  test('sin responder al aviso y al rechazar no sale ninguna petición a Google', async ({ page }) => {
    const { requests } = await visit(page);
    const banner = page.locator('#cc-main .cm');
    await expect(banner).toBeVisible();
    await page.getByTestId('cert-turn').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Enter');
    expect(requests).toEqual([]);
    await banner.getByRole('button', { name: 'Rechazar todo' }).click();
    await expect(banner).toBeHidden();
    await useCertificates(page);
    await page.waitForTimeout(500);
    expect(requests).toEqual([]);
  });

  test('al aceptar se mide cada una de las tarjetas y cada acción, una sola vez y solo con categorías; al retirar el permiso se deja de medir', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const { hits } = await visit(page);
    await page.locator('#cc-main').getByRole('button', { name: 'Aceptar todo' }).first().click();
    await expect(page.locator('#cc-main .cm')).toBeHidden();
    await expect.poll(() => page.evaluate(() => Array.isArray(window.dataLayer))).toBe(true);
    await page.waitForTimeout(500);
    // Every single card is measured: the first one when it comes into view, the others when they are chosen.
    await viewer(page).scrollIntoViewIfNeeded();
    await page.getByTestId('cert-stage').evaluate((stage) => stage.scrollIntoView({ block: 'center' }));
    await expect.poll(() => hits.length).toBe(1);
    for (const card of cards.slice(1)) {
      await next(page).click();
      await expect(name(page)).toHaveText(card.name);
    }
    const views = cards.map((card) => ['ver_certificado', { certificado: card.id, tipo: card.type }]);
    await expect.poll(() => hits.length).toBe(cards.length);
    expect(hits).toEqual(views);

    await useCertificates(page);
    const { id } = cards[verifiable];
    const expected = [
      ...views,
      ...views.slice(0, verifiable + 1),
      ['dar_vuelta_certificado', { certificado: id, lado: 'reverso' }],
      ['verificar_certificado', { certificado: id }],
      ['ampliar_certificado', { certificado: id }],
    ];
    await expect.poll(() => hits.length).toBe(expected.length);
    expect(hits).toEqual(expected);

    await page.getByTestId('cookie-preferences').click();
    await page.locator('#cc-main .pm').getByRole('button', { name: 'Rechazar todo' }).click();
    await expect(page.locator('#cc-main .pm')).toBeHidden();
    await useCertificates(page);
    await page.waitForTimeout(500);
    expect(hits).toHaveLength(expected.length);
  });
});
