// Spec 12: records the UserCard evidence for its project page with Playwright, so anyone can redo it.
//   npm run build && npx vite preview --port 4173 &
//   node e2e/evidencia/grabar-usercard.js [http://127.0.0.1:4173/]
// It writes raw recordings to e2e/resultados/evidencia/ (ignored by git); scripts/evidencia/convertir.sh
// turns them into the grayscale PNG / MP4 that go to public/proyectos/usercard/.
import { mkdir, rename } from 'node:fs/promises';
import { chromium } from 'playwright';

const base = process.argv[2] ?? 'http://127.0.0.1:4173/';
const out = 'e2e/resultados/evidencia';
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
});

// 1. Dragging and flipping the card (desktop, 1280 × 800, video).
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: out, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();
await page.goto(base);
const canvas = page.locator('[data-testid="badge-canvas"] canvas');
await canvas.waitFor({ timeout: 20_000 });
await page.waitForTimeout(2500);
const box = await canvas.boundingBox();
await page.mouse.move(box.x + box.width / 2, box.y + box.height * 0.55);
await page.mouse.down();
for (let i = 0; i < 8; i += 1) await page.mouse.move(box.x + (i % 2 ? 60 : box.width - 60), box.y + 80 + (i % 3) * 90, { steps: 12 });
await page.mouse.up();
await page.waitForTimeout(2500);
await page.getByTestId('flip-button').click();
await page.waitForTimeout(3500);
await page.screenshot({
  path: `${out}/reverso-qr.png`,
  clip: { x: box.x + box.width * 0.15, y: box.y + box.height * 0.05, width: box.width * 0.7, height: box.height * 0.9 },
});
await page.getByTestId('flip-button').click();
await page.waitForTimeout(2500);
const video = page.video();
await context.close();
await rename(await video.path(), `${out}/arrastre-y-giro.webm`);

// 2. The versions page and the timeline on a phone, without JavaScript (what Google and a screen reader get).
const phone = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, javaScriptEnabled: false });
const p2 = await phone.newPage();
await p2.goto(new URL('versiones/', base).href);
await p2.screenshot({ path: `${out}/versiones-movil.png` });
await p2.goto(new URL('proteccion-de-datos/linea-de-tiempo/', base).href);
await p2.locator('#ley-21719 summary').click();
await p2.locator('#ley-21719').scrollIntoViewIfNeeded();
await p2.screenshot({ path: `${out}/linea-de-tiempo-movil.png` });
await phone.close();
await browser.close();
console.warn(`Evidencia en ${out}/`);
