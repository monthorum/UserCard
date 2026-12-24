import { expect, test } from '@playwright/test';
import jpeg from 'jpeg-js';
import jsQR from 'jsqr';
import pkg from '../package.json' with { type: 'json' };
import profile from '../src/data/profile.json' with { type: 'json' };

/** Collects console errors, failed requests and CSP violations during a test. */
function watchPage(page) {
  const problems = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
  page.on('requestfailed', (req) => problems.push(`requestfailed: ${req.url()}`));
  return problems;
}

test.describe('Casos positivos', () => {
  test('carga el perfil completo desde profile.json', async ({ page }) => {
    const problems = watchPage(page);
    await page.goto('./');
    await expect(page).toHaveTitle(/Manuel Mendoza Tapia/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.name);
    await expect(page.getByTestId('skill-group')).toHaveCount(profile.skills.length);
    await expect(page.getByTestId('project')).toHaveCount(profile.projects.length);
    await expect(page.getByTestId('job')).toHaveCount(profile.experience.length);
    for (const group of profile.skills) {
      await expect(page.getByRole('heading', { name: group.category })).toBeVisible();
    }
    expect(problems).toEqual([]);
  });

  test('muestra la tarjeta 3D sin errores (WebGL + física + CSP)', async ({ page }) => {
    const problems = watchPage(page);
    await page.goto('./');
    const canvas = page.locator('[data-testid="badge-canvas"] canvas');
    await expect(canvas).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    const box = await canvas.boundingBox();
    expect(box.width).toBeGreaterThan(200);
    expect(box.height).toBeGreaterThan(200);
    await expect(page.getByTestId('badge-fallback')).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  // Also on mobile: a Galaxy S23 report showed the strap coming loose from the ring while dragging.
  test('la tarjeta se puede arrastrar sin romper la página', async ({ page }) => {
    // 45 mouse steps over WebGL: on the runner of 2026-12-17 (2× slower, E2E 9.1 min vs 4.4 min) the
    // default 30 s was not enough. Same budget as the other heavy 3D tests.
    test.setTimeout(90_000);
    const problems = watchPage(page);
    await page.goto('./');
    const canvas = page.locator('[data-testid="badge-canvas"] canvas');
    await expect(canvas).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    const box = await canvas.boundingBox();
    // Grab near the centre (where the card hangs) and shake it hard: physics must stay stable.
    await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.55);
    await page.mouse.down();
    for (let i = 0; i < 15; i += 1) {
      await page.mouse.move(box.x + (i % 2 ? 20 : box.width - 20), box.y + (i % 3) * 120 + 40, { steps: 3 });
    }
    await page.mouse.up();
    await page.waitForTimeout(800);
    await expect(canvas).toBeVisible();
    expect(problems).toEqual([]);
  });

  test('los enlaces externos son https y abren sin window.opener', async ({ page }) => {
    await page.goto('./');
    const links = page.locator('a[target="_blank"]');
    const count = await links.count();
    expect(count).toBeGreaterThan(2);
    for (let i = 0; i < count; i += 1) {
      const link = links.nth(i);
      expect(await link.getAttribute('href')).toMatch(/^https:\/\//);
      expect(await link.getAttribute('rel')).toBe('noopener noreferrer');
    }
    await expect(page.getByRole('link', { name: 'Escríbeme' })).toHaveAttribute('href', `mailto:${profile.contact.email}`);
  });

  test('tiene favicon propio (SVG, ICO y para iPhone) servido desde el mismo sitio', async ({ page, request }) => {
    await page.goto('./');
    const links = await page.locator('link[rel="icon"], link[rel="apple-touch-icon"]').evaluateAll((nodes) => nodes.map((n) => n.href));
    expect(links).toHaveLength(3);
    for (const href of links) {
      expect(new URL(href).origin).toBe(new URL(page.url()).origin);
      const response = await request.get(href);
      expect(response.status()).toBe(200);
      expect((await response.body()).length).toBeGreaterThan(500);
    }
    const types = await Promise.all(links.map(async (href) => (await request.get(href)).headers()['content-type']));
    expect(types.join(' ')).toMatch(/svg/);
    expect(types.join(' ')).toMatch(/png/);
  });

  test('declara una Content-Security-Policy estricta', async ({ page }) => {
    await page.goto('./');
    const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).not.toContain("'unsafe-inline'");
    expect(csp).not.toMatch(/script-src[^;]*'unsafe-eval'/);
  });

  test('no carga recursos de otros dominios', async ({ page }) => {
    const external = [];
    page.on('request', (req) => {
      const url = new URL(req.url());
      if (!['127.0.0.1', 'localhost'].includes(url.hostname) && !['data:', 'blob:'].includes(url.protocol)) {
        external.push(req.url());
      }
    });
    await page.goto('./');
    await expect(page.locator('[data-testid="badge-canvas"] canvas')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    expect(external).toEqual([]);
  });

  test('no hay scroll horizontal en ningún tamaño', async ({ page }) => {
    await page.goto('./');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});

// Spec 04: a recruiter copies the skills in one tap, as plain text ready for an ATS.
test.describe('Copiar skills', () => {
  const portfolio = 'https://monthorum.github.io/UserCard/?utm_source=copiar_skills&utm_medium=referral&utm_campaign=portafolio';

  test('el botón copia todas las skills en orden, con LinkedIn y el enlace rastreable', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('./');
    const button = page.getByTestId('copy-skills');
    await button.click();
    await expect(button).toHaveText('Copiado ✓');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    const lines = text.split('\n');
    expect(lines[0]).toBe(`${profile.name} — ${profile.title}`);
    profile.skills.forEach((group, i) => expect(lines[i + 1]).toBe(`${group.category}: ${group.items.join(', ')}`));
    expect(lines.at(-2)).toBe(`LinkedIn: ${profile.contact.linkedin}`);
    expect(lines.at(-1)).toBe(`Portafolio: ${portfolio}`);
    // It goes back after 2 s (the unit test checks the exact time with fake timers). On CI the page
    // shares 2 cores with a software-rendered 3D canvas and the timer can fire late: wait up to 15 s.
    await expect(button).toHaveText('Copiar skills', { timeout: 15_000 });
  });

  test('con teclado (Enter y Espacio) y por categoría', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('./');
    const button = page.getByTestId('copy-skills');
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(button).toHaveText('Copiado ✓');
    const group = profile.skills[2];
    const mini = page.getByRole('button', { name: `Copiar skills de ${group.category}` });
    await mini.focus();
    await page.keyboard.press(' ');
    await expect(mini).toHaveText('Copiado ✓');
    const text = await page.evaluate(() => navigator.clipboard.readText());
    expect(text).toBe(
      [`${profile.name} — ${profile.title}`, `${group.category}: ${group.items.join(', ')}`, `Portafolio: ${portfolio}`].join('\n'),
    );
  });

  test('si el navegador rechaza el portapapeles, muestra el texto para copiarlo a mano', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('denegado')) } });
    });
    await page.goto('./');
    await page.getByTestId('copy-skills').click();
    const box = page.getByTestId('copy-fallback');
    await expect(box).toBeVisible();
    expect(await box.inputValue()).toContain(`Portafolio: ${portfolio}`);
    await expect(box).toBeFocused();
  });

  test('los botones caben en la pantalla sin scroll horizontal', async ({ page }) => {
    await page.goto('./');
    await page.getByTestId('copy-skills').scrollIntoViewIfNeeded();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    const box = await page.getByTestId('copy-skills').boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(page.viewportSize().width);
  });
});

test.describe('Dar vuelta la tarjeta', () => {
  test('el botón muestra el reverso y el QR del render 3D lleva al LinkedIn del perfil', async ({ page }) => {
    // Each full-resolution screenshot of a software-rendered canvas takes seconds on CI (no GPU, 2 cores):
    // 12 scans did not fit in the default 30 s on the mobile project.
    test.setTimeout(90_000);
    const problems = watchPage(page);
    await page.goto('./');
    const canvas = page.locator('[data-testid="badge-canvas"] canvas');
    await expect(canvas).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    const button = page.getByTestId('flip-button');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await button.click();
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await expect(button).toHaveText('Ver frente');

    // Scan the real 3D render like a phone camera would: framed on the card (the middle of the canvas),
    // until the turn has settled. Issue #60: on the whole canvas jsQR missed the QR once the card rests
    // squarely in front (the strap lettering and the button confuse its finder search); it only passed
    // when a frame happened to catch the card mid-turn. The cropped frame reads it every time.
    const box = await canvas.boundingBox();
    const clip = { x: box.x + box.width * 0.2, y: box.y + box.height * 0.3, width: box.width * 0.6, height: box.height * 0.6 };
    let decoded = null;
    for (let attempt = 0; attempt < 12 && !decoded; attempt += 1) {
      await page.waitForTimeout(700);
      const shot = jpeg.decode(await page.screenshot({ type: 'jpeg', quality: 95, clip }), { useTArray: true, formatAsRGBA: true });
      decoded = jsQR(new Uint8ClampedArray(shot.data), shot.width, shot.height, { inversionAttempts: 'attemptBoth' })?.data ?? null;
    }
    expect(decoded).toBe(profile.contact.linkedin);

    await button.click();
    await expect(button).toHaveText('Dar vuelta y ver QR');
    expect(problems).toEqual([]);
  });
});

test.describe('Estilos de cinta (?cinta=a|b|c)', () => {
  for (const variant of ['a', 'b', 'c', 'no-existe']) {
    test(`?cinta=${variant} carga la tarjeta sin errores`, async ({ page }) => {
      const problems = watchPage(page);
      await page.goto(`./?cinta=${variant}`);
      await expect(page.locator('[data-testid="badge-canvas"] canvas')).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(1500);
      expect(problems).toEqual([]);
    });
  }
});

// Stress test of the strap mesh (a Chrome desktop report: loose triangles while moving the card).
// ?debug=cinta makes the page measure every frame's mesh: bow-tie quads (twisted) and strap edges
// folding back sideways (reversed) are what looked like loose polygons.
test.describe('Cinta llevada al extremo (?debug=cinta)', () => {
  const drags = {
    'empujar la tarjeta hacia arriba': [
      [0.5, 0.35],
      [0.5, 0.15],
      [0.5, 0.08],
    ],
    'arriba y a los lados': [
      [0.15, 0.2],
      [0.85, 0.2],
      [0.15, 0.25],
    ],
    'latigazos laterales': [
      [0.02, 0.6],
      [0.98, 0.6],
      [0.02, 0.6],
      [0.98, 0.6],
    ],
    'círculos rápidos': Array.from({ length: 16 }, (_, i) => [
      0.5 + 0.35 * Math.cos((i * Math.PI) / 4),
      0.45 + 0.3 * Math.sin((i * Math.PI) / 4),
    ]),
    'estirar hacia abajo': [
      [0.5, 0.98],
      [0.2, 0.98],
      [0.8, 0.98],
    ],
  };
  for (const variant of ['a', 'c']) {
    test(`?cinta=${variant}: sin cuadros torcidos ni bordes doblados al arrastrar fuerte`, async ({ page }) => {
      // Many drag steps on a software-rendered GPU (CI has none): more time than the default 30 s.
      test.setTimeout(120_000);
      const problems = watchPage(page);
      await page.goto(`./?cinta=${variant}&debug=cinta`);
      const canvas = page.locator('[data-testid="badge-canvas"] canvas');
      await expect(canvas).toBeVisible({ timeout: 20_000 });
      await page.waitForTimeout(1500);
      const box = await canvas.boundingBox();
      const at = ([fx, fy]) => [box.x + box.width * fx, box.y + box.height * fy];
      for (const moves of Object.values(drags)) {
        await page.mouse.move(...at([0.5, 0.62]));
        await page.mouse.down();
        for (const point of moves) await page.mouse.move(...at(point), { steps: 6 });
        await page.mouse.up();
        await page.waitForTimeout(600);
      }
      const stats = await page.evaluate(() => window.__strapStats);
      expect(stats.frames).toBeGreaterThan(30);
      expect(stats.maxTwisted).toBe(0);
      // At most a quad, for a frame, in the most violent moves (before the fix: up to 5, and bow ties).
      expect(stats.maxReversed).toBeLessThanOrEqual(1);
      expect(problems).toEqual([]);
    });
  }
});

// Spec 02: search engines and AI crawlers that don't run JavaScript must still read the whole profile.
test.describe('SEO técnico y AEO', () => {
  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('el HTML publicado ya trae el perfil completo y las preguntas frecuentes', async ({ page }) => {
      await page.goto('./');
      await expect(page.getByRole('heading', { level: 1, name: profile.name })).toBeVisible();
      for (const group of profile.skills) await expect(page.getByText(group.items[0], { exact: true }).first()).toBeAttached();
      for (const job of profile.experience) await expect(page.getByText(job.company).first()).toBeAttached();
      await expect(page.getByRole('heading', { name: 'Preguntas frecuentes' })).toBeVisible();
      await expect(page.locator(`a[href="mailto:${profile.contact.email}"]`).first()).toBeAttached();
    });
  });

  test.describe('página de privacidad sin JavaScript (spec 07)', () => {
    test.use({ javaScriptEnabled: false });

    test('muestra los derechos, cómo ejercerlos, las normas oficiales y los términos, sin recursos de otros dominios', async ({ page }) => {
      const external = [];
      page.on('request', (req) => {
        if (!req.url().startsWith('http://127.0.0.1')) external.push(req.url());
      });
      await page.goto('./privacidad/');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://monthorum.github.io/UserCard/privacidad/');
      for (const name of ['Tus derechos', 'Cómo ejercerlos', 'Normas que protegen tus datos', 'Términos de uso', 'English summary']) {
        await expect(page.getByRole('heading', { level: 2, name })).toBeVisible();
      }
      const rights = page.locator('#derechos tbody tr');
      await expect(rights).toHaveCount(9);
      await expect(page.locator('#ejercer')).toContainText('máximo de 2 días hábiles');
      for (const href of [
        'https://www.bcn.cl/leychile/navegar?idNorma=141599',
        'https://www.bcn.cl/leychile/navegar?idNorma=1209272',
        'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
        'https://gdpr-info.eu/',
      ]) {
        await expect(page.locator(`#normas a[href="${href}"]`)).toHaveAttribute('rel', 'noopener noreferrer');
      }
      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
      expect(graph.map((n) => n['@type'])).toEqual(['WebPage', 'BreadcrumbList', 'FAQPage']);
      await expect(page.locator('script[type="module"]')).toHaveCount(0);
      expect(external).toEqual([]);
    });
  });

  test('canonical, Open Graph y JSON-LD coinciden con el perfil', async ({ page }) => {
    await page.goto('./?utm_source=prueba');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://monthorum.github.io/UserCard/');
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://monthorum.github.io/UserCard/og.png');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es-CL');
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks).toHaveLength(1);
    const graph = JSON.parse(blocks[0])['@graph'];
    const person = graph.find((node) => node['@type'] === 'Person');
    expect(person.name).toBe(profile.name);
    expect(person.sameAs).toEqual([profile.contact.linkedin, profile.contact.github]);
    expect(person.knowsAbout).toHaveLength(profile.skills.reduce((n, g) => n + g.items.length, 0));
    const faq = graph.find((node) => node['@type'] === 'FAQPage').mainEntity;
    const visible = await page.getByTestId('faq-item').locator('dt').allTextContents();
    expect(faq.map((q) => q.name)).toEqual(visible);
  });

  test('sitemap.xml, llms.txt, robots.txt y og.png se publican', async ({ request, baseURL }) => {
    const get = (path) => request.get(new URL(path, baseURL).href);
    const sitemap = await get('sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain(`<lastmod>${profile.updatedAt}</lastmod>`);
    expect(await sitemap.text()).toContain('<loc>https://monthorum.github.io/UserCard/privacidad/</loc>');
    expect((await get('privacidad/')).status()).toBe(200);
    expect(await (await get('llms.txt')).text()).toContain(`# ${profile.name}`);
    expect(await (await get('robots.txt')).text()).toContain('Sitemap: https://monthorum.github.io/UserCard/sitemap.xml');
    const og = await get('og.png');
    expect(og.status()).toBe(200);
    expect(og.headers()['content-type']).toContain('image/png');
  });

  test('spec 07: el pie lleva a "Privacidad y términos de uso"', async ({ page }) => {
    await page.goto('./');
    await page.getByTestId('privacy-link').click();
    await expect(page).toHaveURL(/\/privacidad\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Privacidad y términos de uso' })).toBeVisible();
  });

  test('React toma el HTML prerenderizado sin errores de hidratación', async ({ page }) => {
    const problems = watchPage(page);
    await page.goto('./');
    await expect(page.getByTestId('flip-button')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1000);
    expect(problems).toEqual([]);
  });
});

// Spec 03: Google Analytics only after consent; the page survives Google being down or blocked.
test.describe('Cookies y Google Analytics', () => {
  const GTAG = 'https://www.googletagmanager.com/gtag/js**';
  const COLLECT = /google-analytics\.com\/g\/collect/;

  // The library hides the banner from bots (navigator.webdriver, which Playwright sets): in these tests
  // the page must see a regular visitor. Every other test keeps the default and never sees the banner.
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  });

  /** Intercepts Google so tests never send real data: gtag.js answers with a tiny stub that fires a hit. */
  async function fakeGoogle(page, hits) {
    await page.route(GTAG, (route) =>
      route.fulfill({
        contentType: 'text/javascript',
        body: "fetch('https://region1.google-analytics.com/g/collect?v=2&tid=' + new URL(document.currentScript.src).searchParams.get('id') + '&en=page_view', { method: 'POST', mode: 'no-cors' });",
      }),
    );
    await page.route(COLLECT, (route) => {
      hits.push(route.request().url());
      return route.fulfill({ status: 204, body: '' });
    });
  }

  /**
   * Spec 15: a gtag.js stub that behaves like the real one where it matters here. It reads the dataLayer
   * (also what arrives after it loads), follows the consent state and, for each hit with analytics granted,
   * calls g/collect and writes _ga and _ga_<id>. Like the real one measured in issue #50, it writes them with
   * the global `set` values only, not the ones in `config`. Cookie values are fixed placeholders.
   */
  async function faithfulGoogle(page, hits) {
    const stub = `(() => {
      const id = new URL(document.currentScript.src).searchParams.get('id');
      const state = { granted: false, settings: {} };
      const hit = (name) => {
        if (!state.granted) return;
        fetch('https://region1.google-analytics.com/g/collect?v=2&tid=' + id + '&en=' + name, { method: 'POST', mode: 'no-cors' });
        const s = state.settings;
        const attrs = ['path=/', s.cookie_domain && 'domain=' + s.cookie_domain, s.cookie_expires && 'max-age=' + s.cookie_expires]
          .concat(s.cookie_flags ? s.cookie_flags.split(';') : [])
          .filter(Boolean)
          .join('; ');
        document.cookie = '_ga=e2e; ' + attrs;
        document.cookie = '_ga_' + id.slice(2) + '=e2e; ' + attrs;
      };
      const run = (args) => {
        const [command, a, b] = Array.from(args);
        if (command === 'set' && typeof a === 'object') Object.assign(state.settings, a);
        else if (command === 'consent') state.granted = b.analytics_storage === 'granted';
        else if (command === 'config') hit('page_view');
        else if (command === 'event') hit(a);
      };
      const layer = (window.dataLayer = window.dataLayer || []);
      layer.forEach(run);
      const push = layer.push.bind(layer);
      layer.push = (...items) => { items.forEach(run); return push(...items); };
    })();`;
    await page.route(GTAG, (route) => route.fulfill({ contentType: 'text/javascript', body: stub }));
    await page.route(COLLECT, (route) => {
      hits.push(route.request().url());
      return route.fulfill({ status: 204, body: '' });
    });
  }

  test('spec 15: aceptar → rechazar → aceptar sin recargar: las _ga vuelven igual y sale un solo hit nuevo', async ({ page, context }) => {
    const hits = [];
    await faithfulGoogle(page, hits);
    await page.goto('./');
    // Only the attributes, never the value of a cookie.
    const ga = async () =>
      (await context.cookies())
        .filter((c) => c.name.startsWith('_ga'))
        .map(({ name, expires, secure, sameSite }) => ({ name, expires, secure, sameSite }))
        .sort((a, b) => a.name.localeCompare(b.name));
    const session = { expires: -1, secure: true, sameSite: 'Strict' };
    const expected = [
      { name: '_ga', ...session },
      { name: '_ga_SRH9KVL93Y', ...session },
    ];
    const flip = page.getByTestId('flip-button');
    const preferences = async (button) => {
      await page.getByTestId('cookie-preferences').click();
      await page.locator('#cc-main .pm').getByRole('button', { name: button }).click();
    };

    // 1. Accept in the banner: session cookies, Secure and Strict, and the page_view of the config.
    await page.locator('#cc-main').getByRole('button', { name: 'Aceptar todo' }).first().click();
    await expect.poll(ga).toEqual(expected);
    await expect.poll(() => hits.length).toBe(1);
    expect(hits[0]).toContain('en=page_view');

    // 2. Reject in the preferences: the cookies go, and flipping the card sends nothing.
    await preferences('Rechazar todo');
    await expect.poll(ga).toEqual([]);
    await expect(flip).toBeVisible({ timeout: 20_000 });
    await flip.click();
    await page.waitForTimeout(500);
    expect(hits).toHaveLength(1);

    // 3. Accept again without reloading: the cookies come back the same, with exactly one new hit.
    await preferences('Aceptar todo');
    await expect.poll(ga).toEqual(expected);
    await expect.poll(() => hits.length).toBe(2);
    expect(hits[1]).toContain('en=page_view');

    // 4. With consent, flipping the card is measured.
    await flip.click();
    await expect.poll(() => hits.length).toBe(3);
    expect(hits[2]).toContain('en=dar_vuelta_tarjeta');
  });

  test('antes de aceptar no sale ninguna petición a Google; el banner ofrece Aceptar, Rechazar y Configurar', async ({ page }) => {
    const external = [];
    page.on('request', (req) => {
      if (!req.url().startsWith('http://127.0.0.1') && !req.url().startsWith('data:') && !req.url().startsWith('blob:'))
        external.push(req.url());
    });
    await page.goto('./');
    const banner = page.locator('#cc-main .cm');
    await expect(banner).toBeVisible();
    for (const name of ['Aceptar todo', 'Rechazar todo', 'Configurar']) await expect(banner.getByRole('button', { name })).toBeVisible();
    await page.waitForTimeout(1500);
    expect(external).toEqual([]);
  });

  test('al aceptar carga gtag.js con el ID correcto y envía la visita (interceptada)', async ({ page }) => {
    const hits = [];
    await fakeGoogle(page, hits);
    const gtag = page.waitForRequest(GTAG);
    await page.goto('./');
    await page.locator('#cc-main').getByRole('button', { name: 'Aceptar todo' }).first().click();
    expect((await gtag).url()).toContain('id=G-SRH9KVL93Y');
    await expect.poll(() => hits.length).toBeGreaterThan(0);
    expect(hits[0]).toContain('tid=G-SRH9KVL93Y');
    await expect(page.locator('#cc-main .cm')).toBeHidden();
  });

  test('el panel "Configurar" explica dónde se procesan los datos y se usa con teclado', async ({ page }) => {
    await page.goto('./');
    await page.locator('#cc-main').getByRole('button', { name: 'Configurar' }).click();
    const panel = page.locator('#cc-main .pm');
    await expect(panel).toBeVisible();
    await expect(panel.getByText('¿Dónde se procesan tus datos?')).toBeVisible();
    await expect(panel.getByText('_ga_SRH9KVL93Y').first()).toBeAttached();
    await page.keyboard.press('Escape');
    await expect(panel).toBeHidden();
  });

  test('issue #54: una _ga que quedó de otra visita se borra al cargar si no hay consentimiento válido', async ({
    page,
    context,
    baseURL,
  }) => {
    await context.addCookies([
      { name: '_ga', value: 'GA1.1.111', url: baseURL },
      { name: '_ga_SRH9KVL93Y', value: 'GS2.1.s1', url: baseURL },
    ]);
    await page.goto('./');
    await expect(page.locator('#cc-main .cm')).toBeVisible();
    await expect.poll(async () => (await context.cookies()).filter((c) => c.name.startsWith('_ga')).map((c) => c.name)).toEqual([]);
  });

  test('rechazar después de aceptar borra las cookies _ga, y el pie vuelve a abrir el panel', async ({ page, context }) => {
    await fakeGoogle(page, []);
    await page.goto('./');
    await page.locator('#cc-main').getByRole('button', { name: 'Aceptar todo' }).first().click();
    await context.addCookies([{ name: '_ga', value: 'GA1.1.123', url: page.url() }]);
    await page.getByTestId('cookie-preferences').click();
    await page.locator('#cc-main .pm').getByRole('button', { name: 'Rechazar todo' }).click();
    await expect.poll(async () => (await context.cookies()).some((c) => c.name.startsWith('_ga'))).toBe(false);
  });

  test('spec 07: la elección queda en localStorage (no como cookie) y GA se configura con cookies de sesión seguras', async ({
    page,
    context,
  }) => {
    await fakeGoogle(page, []);
    await page.goto('./');
    await expect(page.locator('#cc-main .cm').getByRole('link', { name: 'Ver tus derechos →' })).toHaveAttribute(
      'href',
      './privacidad/#derechos',
    );
    await page.locator('#cc-main').getByRole('button', { name: 'Aceptar todo' }).first().click();
    const stored = JSON.parse(await page.evaluate(() => localStorage.getItem('cc_cookie')));
    expect(stored.categories).toEqual(['necessary', 'analytics']);
    expect(stored.revision).toBe(0);
    expect((await context.cookies()).some((c) => c.name === 'cc_cookie')).toBe(false);
    const calls = await page.evaluate(() => window.dataLayer.map((a) => Array.from(a)));
    const config = calls.find((a) => a[0] === 'config');
    // Issue #50: the same settings also go global (gtag 'set') before consent is granted.
    const granted = calls.findIndex((a) => a[0] === 'consent' && a[1] === 'update' && a[2].analytics_storage === 'granted');
    expect(calls.findIndex((a) => a[0] === 'set')).toBe(granted - 1);
    expect(calls.find((a) => a[0] === 'set')[1]).toEqual(config[2]);
    expect(config[2]).toMatchObject({
      cookie_domain: '127.0.0.1',
      cookie_expires: 0,
      cookie_flags: 'SameSite=Strict;Secure',
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
  });

  test('spec 07: el 15-oct-2027 el banner vuelve a pedir el consentimiento (Ley 21.719)', async ({ context }) => {
    // New pages of the context don't get the beforeEach init script of `page`: same visitor setup here.
    await context.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
    const before = await context.newPage();
    await before.clock.install({ time: new Date('2027-10-14T12:00:00-03:00') });
    await before.goto('./');
    await before.locator('#cc-main').getByRole('button', { name: 'Rechazar todo' }).first().click();
    // The last day before the law the choice is still saved, and it expires exactly when the law starts.
    await expect.poll(() => before.evaluate(() => localStorage.getItem('cc_cookie'))).not.toBeNull();
    const stored = JSON.parse(await before.evaluate(() => localStorage.getItem('cc_cookie')));
    const law = Date.parse('2027-10-15T00:00:00-03:00');
    expect(stored.expirationTime).toBeLessThanOrEqual(law);
    expect(stored.expirationTime).toBeGreaterThan(law - 2 * 60_000);
    await before.reload();
    await before.waitForTimeout(1000);
    await expect(before.locator('#cc-main .cm')).toBeHidden();
    await before.close();
    const after = await context.newPage();
    await after.clock.install({ time: new Date('2027-10-15T09:00:00-03:00') });
    await after.goto('./');
    await expect(after.locator('#cc-main .cm')).toBeVisible();
  });

  for (const [caso, handler] of [
    ['caído (503)', (route) => route.fulfill({ status: 503, body: '' })],
    ['bloqueado por un bloqueador de anuncios', (route) => route.abort('blockedbyclient')],
  ]) {
    test(`con Google ${caso}, la página sigue funcionando entera`, async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));
      await page.route(GTAG, handler);
      await page.goto('./');
      await page.locator('#cc-main').getByRole('button', { name: 'Aceptar todo' }).first().click();
      await page.getByTestId('copy-skills').click();
      await expect(page.getByTestId('copy-skills')).toHaveText('Copiado ✓');
      await expect(page.getByTestId('flip-button')).toBeVisible({ timeout: 20_000 });
      expect(errors).toEqual([]);
    });
  }
});

// Spec 08: QA research blog, static pages readable without JavaScript.
test.describe('Blog de investigación QA', () => {
  const SLUGS = [
    'agentes-ia-en-qa',
    'ariane-5',
    'caja-blanca-y-experiencia',
    'decidir-con-lo-que-hay',
    'dynatrace-ley-ia-chile',
    'estimacion-y-riesgos',
    'niveles-y-defectos',
    'siete-principios',
    'tecnicas-caja-negra',
  ];

  test('el botón "Blog" está junto a GitHub, no desborda en móvil y lleva al listado con todos los artículos', async ({ page }) => {
    await page.goto('./');
    const links = page.getByRole('navigation', { name: 'Contacto' }).getByRole('link');
    await expect(links).toHaveText(['Escríbeme', 'LinkedIn', 'GitHub', 'Blog', 'Descargar CV (PDF)']); // + the CV (spec 14)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await page.getByTestId('blog-link').click();
    await expect(page).toHaveURL(/\/blog\/$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Blog de investigación QA' })).toBeVisible();
    await expect(page.getByTestId('post-card')).toHaveCount(SLUGS.length);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    for (const slug of SLUGS) {
      test(`artículo ${slug}: carga entero, con JSON-LD BlogPosting, fuentes seguras, nota de IA y sin otros dominios`, async ({
        page,
      }) => {
        const external = [];
        page.on('request', (req) => {
          if (!req.url().startsWith('http://127.0.0.1')) external.push(req.url());
        });
        await page.goto(`./blog/${slug}/`);
        await expect(page.locator('h1')).toBeVisible();
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://monthorum.github.io/UserCard/blog/${slug}/`);
        const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
        expect(graph[0]['@type']).toBe('BlogPosting');
        expect(graph[0].author.name).toBe(profile.name);
        const sources = page.locator('#fuentes a');
        expect(await sources.count()).toBeGreaterThan(0);
        for (const rel of await sources.evaluateAll((as) => as.map((a) => a.rel))) expect(rel).toBe('noopener noreferrer');
        await expect(page.getByTestId('ai-note')).toHaveText('Elaborado con apoyo de IA y revisado por el autor.');
        // Never the app's script. Spec 22: only the post with the comic brings a module, its own.
        const modules = await page.locator('script[type="module"]').evaluateAll((all) => all.map((s) => s.getAttribute('src')));
        expect(modules).toEqual(slug === 'decidir-con-lo-que-hay' ? ['../comic.js'] : []);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
        expect(external).toEqual([]);
      });
    }

    test('las etiquetas son páginas estáticas que filtran los artículos', async ({ page }) => {
      await page.goto('./blog/');
      await page.locator('header').getByRole('link', { name: '#caso-real' }).click();
      await expect(page).toHaveURL(/\/blog\/etiqueta\/caso-real\/$/);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
      await expect(page.getByTestId('post-card')).toHaveCount(1);
      await expect(page.getByTestId('post-card')).toContainText('Ariane 5, vuelo 501');
    });
  });

  // Spec 16: a post in open review stays in the sitemap but out of llms.txt until a specialist validates it.
  const IN_REVIEW = ['dynatrace-ley-ia-chile'];

  test('el sitemap incluye el blog y cada artículo; llms.txt, cada uno salvo los que están en revisión abierta', async ({
    request,
    baseURL,
  }) => {
    const sitemap = await (await request.get(new URL('sitemap.xml', baseURL).href)).text();
    const llms = await (await request.get(new URL('llms.txt', baseURL).href)).text();
    expect(sitemap).toContain('<loc>https://monthorum.github.io/UserCard/blog/</loc>');
    for (const slug of SLUGS) {
      expect(sitemap).toContain(`<loc>https://monthorum.github.io/UserCard/blog/${slug}/</loc>`);
      if (IN_REVIEW.includes(slug)) expect(llms).not.toContain(`/blog/${slug}/`);
      else expect(llms).toContain(`https://monthorum.github.io/UserCard/blog/${slug}/`);
    }
    expect(sitemap).not.toContain('.html');
    expect(sitemap).not.toContain('etiqueta');
  });
});

// Spec 10: law timeline (static <details> cards) and clean routes with redirects from the old .html.
test.describe('Línea de tiempo y rutas limpias', () => {
  const TIMELINE = './proteccion-de-datos/linea-de-tiempo/';

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('la línea de tiempo carga entera, con sus 10 hitos, la situación al build, fuentes BCN y sin otros dominios', async ({ page }) => {
      const external = [];
      page.on('request', (req) => {
        if (!req.url().startsWith('http://127.0.0.1')) external.push(req.url());
      });
      await page.goto(TIMELINE);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Línea de tiempo de la protección de datos personales en Chile');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        'https://monthorum.github.io/UserCard/proteccion-de-datos/linea-de-tiempo/',
      );
      await expect(page.getByTestId('hito')).toHaveCount(10);
      await expect(page.getByTestId('hito-hoy')).toContainText('Situación al generar esta página');
      await expect(page.getByTestId('verificado')).toContainText('Biblioteca del Congreso Nacional');
      for (const rel of await page.locator('.hito-detalle a').evaluateAll((as) => as.map((a) => a.rel)))
        expect(rel).toBe('noopener noreferrer');
      const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
      expect(graph.map((n) => n['@type'])).toEqual(['Article', 'ItemList', 'BreadcrumbList']);
      await expect(page.locator('script[type="module"]')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
      expect(external).toEqual([]);
    });

    test('cada tarjeta se abre y se cierra con clic y con el teclado', async ({ page }) => {
      await page.goto(TIMELINE);
      const card = page.locator('#ley-21719 details');
      const detail = card.locator('.hito-detalle');
      await expect(detail).toBeHidden();
      await card.locator('summary').click();
      await expect(detail).toBeVisible();
      await expect(detail).toContainText('Para ti en este sitio:');
      await expect(detail).toContainText('resumen no oficial');
      await card.locator('summary').click();
      await expect(detail).toBeHidden();
      await card.locator('summary').focus();
      await page.keyboard.press('Enter');
      await expect(detail).toBeVisible();
      await page.keyboard.press('Space');
      await expect(detail).toBeHidden();
    });

    for (const [oldPath, newPath] of [
      ['./privacidad.html', /\/privacidad\/$/],
      ['./blog/ariane-5.html', /\/blog\/ariane-5\/$/],
      ['./blog/etiqueta-istqb.html', /\/blog\/etiqueta\/istqb\/$/],
    ]) {
      test(`la dirección antigua ${oldPath} lleva a la nueva`, async ({ page }) => {
        await page.goto(oldPath);
        await expect(page).toHaveURL(newPath);
        await expect(page.locator('main')).toBeVisible();
      });
    }
  });

  test('la privacidad y el blog enlazan la línea de tiempo', async ({ page }) => {
    for (const from of ['./privacidad/', './blog/']) {
      await page.goto(from);
      await page.getByTestId('timeline-link').first().click();
      await expect(page).toHaveURL(/\/proteccion-de-datos\/linea-de-tiempo\/$/);
    }
  });

  test('ningún enlace interno del sitio lleva a un 404', async ({ request, baseURL }) => {
    const seen = new Set();
    // Start at the portfolio, every sitemap address and one old address of each kind (redirects).
    const sitemap = await (await request.get(new URL('sitemap.xml', baseURL).href)).text();
    const listed = [...sitemap.matchAll(/<loc>https:\/\/monthorum\.github\.io\/UserCard\/([^<]*)<\/loc>/g)].map(
      ([, path]) => new URL(`./${path}`, baseURL).href,
    );
    const old = ['privacidad.html', 'blog/ariane-5.html', 'blog/etiqueta-istqb.html'].map((path) => new URL(path, baseURL).href);
    const queue = [new URL('./', baseURL).href, ...listed, ...old];
    const broken = [];
    while (queue.length) {
      const url = queue.shift();
      if (seen.has(url)) continue;
      seen.add(url);
      const res = await request.get(url);
      if (res.status() >= 400) {
        broken.push(`${url} (${res.status()})`);
        continue;
      }
      if (!(res.headers()['content-type'] ?? '').includes('text/html')) continue;
      const html = await res.text();
      for (const [, href] of html.matchAll(/\b(?:href|src)="([^"#]+)/g)) {
        const target = new URL(href, url);
        if (target.origin === new URL(baseURL).origin) queue.push(`${target.origin}${target.pathname}`);
      }
      const refresh = html.match(/content="0; url=([^"]+)"/);
      if (refresh) queue.push(new URL(refresh[1], url).href);
    }
    expect(broken).toEqual([]);
    expect(listed).toHaveLength(17); // + the post in open review (spec 16) + the post with two views (spec 17) + the comic (spec 22)
    for (const url of [...listed, ...old]) expect(seen.has(url), url).toBe(true);
  });
});

// Spec 09: the zigzag of an extreme spin is a game. A headless GPU can't spin the card that fast by
// mouse, so the tests spin it with window.__spinCard (only with ?debug=cinta).
test.describe('El error oculto', () => {
  async function spin(page) {
    await page.goto('./?debug=cinta');
    await expect(page.locator('[data-testid="badge-canvas"] canvas')).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    // Spin until the zigzag starts (the counter shows), then a few more pushes so it lasts over the
    // 0.5 s minimum. A fixed number of pushes was not enough on the slower CI runner (fewer frames).
    const pill = page.getByTestId('bug-pill');
    for (let i = 0; i < 40 && !(await pill.isVisible()); i++) {
      await page.evaluate(() => window.__spinCard(30));
      await page.waitForTimeout(50);
    }
    await expect(pill).toBeVisible();
    for (let i = 0; i < 4; i++) {
      await page.evaluate(() => window.__spinCard(30));
      await page.waitForTimeout(150);
    }
  }

  test('un giro extremo muestra el contador; al calmarse salen los fuegos y "¡Felicitaciones!" con el puntaje', async ({ page }) => {
    test.setTimeout(90_000);
    const problems = watchPage(page);
    const hints = [];
    page.on('console', (msg) => msg.type() === 'info' && hints.push(msg.text()));
    await spin(page);
    await expect(page.getByTestId('bug-pill')).toBeVisible();
    const dialog = page.getByRole('dialog', { name: '¡Felicitaciones!' });
    await expect(dialog).toBeVisible({ timeout: 45_000 });
    await expect(page.getByTestId('bug-fireworks')).toBeAttached();
    await expect(dialog).toContainText('Encontraste el error oculto');
    const points = Number((await page.getByTestId('bug-points').textContent()).replace(/\D/g, ''));
    expect(points).toBeGreaterThan(0);
    await expect(page.getByRole('button', { name: 'Otra vez' })).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
    await page.getByRole('button', { name: 'Otra vez' }).click();
    await expect(dialog).toBeHidden();
    expect(hints).toContain('🐞 Hay un error oculto en la cinta. ¿Lo encuentras?');
    expect(problems).toEqual([]);
  });

  test('con movimiento reducido no hay animación, y Escape cierra la tarjeta', async ({ page }) => {
    test.setTimeout(90_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await spin(page);
    const dialog = page.getByRole('dialog', { name: '¡Felicitaciones!' });
    await expect(dialog).toBeVisible({ timeout: 45_000 });
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });

  test('arrastrar la tarjeta con normalidad no activa el juego', async ({ page }) => {
    await page.goto('./');
    const canvas = page.locator('[data-testid="badge-canvas"] canvas');
    await expect(canvas).toBeVisible({ timeout: 20_000 });
    await page.waitForTimeout(1500);
    const box = await canvas.boundingBox();
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.62);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.5, { steps: 10 });
    await page.mouse.up();
    await page.waitForTimeout(3000);
    await expect(page.getByTestId('bug-pill')).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
});

// Spec 06: versions that agree everywhere, and files the browser can check.
test.describe('Versión e integridad', () => {
  test('el pie muestra la versión de package.json y enlaza a /versiones/; /version.json dice lo mismo (spec 06 y 11)', async ({
    page,
    request,
    baseURL,
  }) => {
    const info = await (await request.get(new URL('version.json', baseURL).href)).json();
    expect(info.version).toBe(pkg.version);
    expect(info.commit).toMatch(/\S/);
    expect(Number.isNaN(Date.parse(info.fecha))).toBe(false);
    await page.goto('./');
    const footer = page.getByTestId('version-footer');
    await expect(footer).toHaveAttribute('data-version', pkg.version);
    await expect(footer).toHaveAttribute('data-commit', info.commit);
    await expect(footer).toContainText(`v${pkg.version} · ${info.commit.slice(0, 7)} · `);
    await page.getByTestId('version-link').click();
    await expect(page).toHaveURL(/\/versiones\/$/);
    await expect(page.getByTestId('version-actual')).toContainText(info.commit.slice(0, 7));
  });

  test('spec 11: todas las páginas muestran la misma versión, commit y fecha que /version.json', async ({ page, request, baseURL }) => {
    const info = await (await request.get(new URL('version.json', baseURL).href)).json();
    const paths = [
      './',
      './privacidad/',
      './blog/',
      './blog/ariane-5/',
      './blog/etiqueta/istqb/',
      './proteccion-de-datos/linea-de-tiempo/',
      './versiones/',
      './proyectos/',
      './proyectos/arcade-vault/',
      './proyectos/usercard/',
    ];
    const seen = new Set();
    for (const path of paths) {
      await page.goto(path);
      const footer = page.getByTestId('version-footer');
      await expect(footer, path).toHaveAttribute('data-version', info.version);
      await expect(footer, path).toHaveAttribute('data-commit', info.commit);
      seen.add(await footer.innerText());
    }
    expect(seen.size).toBe(1);
  });

  test.describe('versiones sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('/versiones/ muestra cada versión con su fecha, cambios y los tres compromisos', async ({ page }) => {
      await page.goto('./versiones/');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText('Versiones del portafolio');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://monthorum.github.io/UserCard/versiones/');
      const current = page.locator(`[data-testid="version"][data-version="${pkg.version}"]`);
      await expect(current).toContainText('actual');
      await expect(current.locator('time').first()).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}$/);
      for (const name of ['Sumas SHA-256', 'SBOM', 'Atestación de procedencia'])
        await expect(current.getByRole('link', { name })).toBeVisible();
      await expect(page.locator('#como-verificar pre')).toContainText('gh attestation verify sitio.zip');
      await expect(page.locator('script[type="module"]')).toHaveCount(0);
    });
  });

  for (const path of [
    './',
    './privacidad/',
    './blog/',
    './blog/ariane-5/',
    './proteccion-de-datos/linea-de-tiempo/',
    './versiones/',
    './proyectos/arcade-vault/',
  ]) {
    test(`${path}: cada script y hoja de estilo local lleva integrity (SRI)`, async ({ page }) => {
      await page.goto(path);
      const tags = await page
        .locator('script[src], link[rel="stylesheet"], link[rel="modulepreload"]')
        .evaluateAll((els) => els.map((el) => ({ url: el.getAttribute('src') ?? el.getAttribute('href'), integrity: el.integrity })));
      const local = tags.filter((t) => !/^https?:/.test(t.url));
      expect(local.length).toBeGreaterThan(0);
      for (const t of local) expect(t.integrity, t.url).toMatch(/^sha384-/);
    });
  }

  test('si alguien altera la hoja de estilo, el navegador la bloquea', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));
    await page.route(/\/assets\/index-[^/]+\.css$/, async (route) => {
      const res = await route.fetch();
      await route.fulfill({ response: res, body: `${await res.text()}\nbody{background:rgb(1, 2, 3) !important}` });
    });
    await page.goto('./privacidad/');
    await expect.poll(() => errors.some((e) => /integrity/i.test(e))).toBe(true);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe('rgb(1, 2, 3)');
  });
});

// Spec 12: one page per project, readable without JavaScript, with its own SEO and evidence.
test.describe('Páginas de proyecto (spec 12)', () => {
  test('desde el portafolio se llega a la página de cada proyecto', async ({ page }) => {
    await page.goto('./');
    const links = page.getByTestId('project-page-link');
    await expect(links).toHaveCount(2);
    await links.first().click();
    await expect(page).toHaveURL(/\/proyectos\/arcade-vault\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Arcade Vault');
  });

  test.describe('sin JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('/proyectos/ lista los proyectos de profile.json y enlaza los que tienen página', async ({ page }) => {
      await page.goto('./proyectos/');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://monthorum.github.io/UserCard/proyectos/');
      await expect(page.getByRole('link', { name: 'Arcade Vault', exact: true })).toHaveAttribute('href', './arcade-vault/');
      await expect(page.getByRole('link', { name: 'Tarjeta 3D de presentación', exact: true })).toHaveAttribute('href', './usercard/');
    });

    for (const slug of ['arcade-vault', 'usercard']) {
      test(`/proyectos/${slug}/: secciones, evidencia, SEO y limitaciones visibles`, async ({ page, request }) => {
        await page.goto(`./proyectos/${slug}/`);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
          'href',
          `https://monthorum.github.io/UserCard/proyectos/${slug}/`,
        );
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
          'content',
          new RegExp(`/proyectos/${slug}/[a-z0-9-]+\\.png$`),
        );
        const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').first().textContent())['@graph'];
        expect(graph[0]['@type']).toContain('CreativeWork');
        expect(graph[0].video.length).toBeGreaterThan(0);
        for (const title of ['Cómo trabajé: metodología agéntica y decisiones', 'Limitaciones conocidas'])
          await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
        const videos = page.locator('.evidencia video');
        expect(await videos.count()).toBeGreaterThan(0);
        for (const video of await videos.all()) {
          await expect(video).toHaveAttribute('preload', 'none');
          await expect(video.locator('track[kind="captions"][srclang="es"]')).toHaveCount(1);
        }
        for (const src of await page
          .locator('.evidencia img, .evidencia video, .evidencia track')
          .evaluateAll((els) => els.map((el) => el.src || el.poster)))
          expect((await request.get(src)).status(), src).toBe(200);
        await expect(page.locator('script[type="module"]')).toHaveCount(0);
      });
    }
  });
});

// Spec 14: the CV in PDF, the training by type and the languages, readable without JavaScript.
test.describe('CV, formación e idiomas (spec 14)', () => {
  test.use({ javaScriptEnabled: false });

  test('el botón descarga un PDF liviano del mismo sitio, y la portada muestra formación e idiomas', async ({ page, request }) => {
    await page.goto('./');
    const cv = page.getByTestId('cv-link');
    await expect(cv).toHaveText('Descargar CV (PDF)');
    await expect(cv).toHaveAttribute('download', '');
    const response = await request.get(new URL(await cv.getAttribute('href'), page.url()).href);
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/pdf');
    const body = await response.body();
    expect(body.subarray(0, 5).toString()).toBe('%PDF-');
    expect(body.length).toBeLessThan(200_000);
    await expect(page.getByRole('heading', { level: 2, name: 'Certificaciones y formación' })).toBeVisible();
    await expect(page.getByTestId('cert').first().locator('.tag')).toHaveText('título');
    await expect(page.getByRole('heading', { level: 2, name: 'Idiomas' })).toBeVisible();
    await expect(page.getByTestId('language')).toHaveText(['Español · Nativo', 'Inglés · Básico (A2): lectura de documentación técnica']);
  });
});

test.describe('Casos negativos', () => {
  test('sin WebGL muestra un aviso y el perfil sigue visible', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    const problems = watchPage(page);
    await page.goto('./');
    await expect(page.getByTestId('badge-fallback')).toContainText('WebGL');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.name);
    await expect(page.locator('canvas')).toHaveCount(0);
    expect(problems).toEqual([]);
  });

  test('si el modelo 3D no carga, el perfil sigue funcionando', async ({ page }) => {
    await page.route('**/*.glb', (route) => route.abort());
    await page.goto('./');
    await expect(page.getByTestId('badge-fallback')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId('skill-group').first()).toBeVisible();
  });

  test('la CSP bloquea un script inyectado', async ({ page }) => {
    const violations = [];
    await page.exposeFunction('reportViolation', (v) => violations.push(v));
    await page.addInitScript(() => {
      document.addEventListener('securitypolicyviolation', (e) => window.reportViolation(e.violatedDirective));
    });
    await page.goto('./');
    const executed = await page.evaluate(async () => {
      window.__pwned = false;
      const s = document.createElement('script');
      s.textContent = 'window.__pwned = true';
      document.body.appendChild(s);
      await new Promise((r) => setTimeout(r, 200));
      return window.__pwned;
    });
    expect(executed).toBe(false);
    expect(violations.join(' ')).toContain('script-src');
  });

  test('una ruta inexistente no expone archivos del proyecto', async ({ request }) => {
    for (const path of ['.env', 'package.json', 'src/data/profile.json', '.git/config']) {
      const res = await request.get(path);
      const body = await res.text();
      expect(body).not.toContain('"devDependencies"');
      expect(body).not.toContain('[core]');
    }
  });
});
