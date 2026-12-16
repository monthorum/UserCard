# SPEC 02 — SEO técnico y AEO: contenido legible sin JavaScript, datos estructurados, sitemap y robots

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-15
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-15
> **Objetivo:** Que Google y los motores de respuesta (ChatGPT, Perplexity, Gemini, Claude) entiendan quién es Manuel Mendoza Tapia, qué sabe hacer y cómo contactarlo, leyendo el sitio sin ejecutar JavaScript, y que la página quede registrada en Google Search Console.

---

## Por qué existe este spec

Hoy el HTML que recibe un buscador está casi vacío. Todo el perfil se dibuja con React, y sin JavaScript solo queda el aviso "Este sitio necesita JavaScript…". Google renderiza JavaScript, pero tarde y no siempre. La mayoría de los rastreadores de IA (GPTBot, ClaudeBot, PerplexityBot) **no lo ejecutan**. Para ellos, hoy el portafolio no existe.

Además:

- No hay canonical, imagen para compartir, datos estructurados, sitemap ni robots.
- GitHub Pages publica el sitio en `monthorum.github.io/UserCard/`. Los buscadores solo leen `robots.txt` en la **raíz del dominio** (`monthorum.github.io/robots.txt`), que pertenece a otro repositorio. La persona eligió crear ese repositorio.

---

## Alcance

**Dentro:**

- **Prerender en el build:**
  - Después de `vite build`, un paso `scripts/prerender.js` dibuja la aplicación con `react-dom/server` y escribe el HTML de todo el perfil dentro de `#root` en `dist/index.html`: nombre, cargo, resumen, skills, proyectos, experiencia, certificaciones y contacto.
  - La tarjeta 3D no se prerenderiza: su lugar muestra el mismo aviso de carga de hoy.
  - `main.jsx` usa `hydrateRoot` cuando `#root` trae contenido y `createRoot` en desarrollo.
  - El resultado es el mismo texto que hoy, ahora visible sin JavaScript.
- **Etiquetas en `<head>`:**
  - Se generan desde `profile.json` en el build.
  - `<link rel="canonical" href="https://monthorum.github.io/UserCard/">`.
  - `meta description` revisada y `meta robots` con `index, follow, max-image-preview:large`.
  - `html lang="es-CL"`.
  - Open Graph completo: `og:url`, `og:image` de 1200 × 630 y `og:locale es_CL`.
  - Twitter Card `summary_large_image`.
- **Imagen para compartir:** `public/og.png` de 1200 × 630, en blanco y negro, con la tarjeta, el nombre y el cargo. Se genera una vez con Playwright desde el sitio y queda versionada; se regenera solo si cambia el diseño.
- **Datos estructurados (JSON-LD)**, generados desde `profile.json` (nunca escritos a mano):
  - `ProfilePage` con `mainEntity` → `Person`:
    - `name`, `jobTitle`, `description`;
    - `address` (Santiago, CL);
    - `sameAs` con LinkedIn y GitHub;
    - `knowsAbout` con todas las skills;
    - `hasCredential` con cada certificación (`EducationalOccupationalCredential`, con su emisor y su fecha si existe);
    - `knowsLanguage`.
  - `WebSite` con nombre y URL.
  - `FAQPage` con las preguntas de la sección visible (abajo). Google solo da resultado enriquecido de FAQ a sitios de autoridad, pero los motores de respuesta sí lo usan.
- **AEO: sección "Preguntas frecuentes"** visible en la página, con 5 respuestas cortas y verificables que salen de `profile.json`:
  - ¿Qué hace Manuel Mendoza Tapia?
  - ¿Qué herramientas de automatización usa?
  - ¿Trabaja con IA aplicada a QA?
  - ¿Está disponible para trabajo remoto o híbrido?
  - ¿Cómo contactarlo?

  Cada respuesta abre con la respuesta directa en una frase, que es el formato que los motores de respuesta citan.
- **`llms.txt`** en `/UserCard/llms.txt` (propuesta llmstxt.org): un resumen en Markdown del perfil con enlaces. Se genera desde `profile.json`.
- **`sitemap.xml`** en `/UserCard/sitemap.xml`:
  - una URL, con `lastmod` = `profile.updatedAt`;
  - se genera en el build.
- **Repositorio raíz `monthorum.github.io`:**
  - Lo crea la persona, vacío; Claude prepara su contenido.
  - `robots.txt` permite todo, incluidos `GPTBot`, `ClaudeBot`, `PerplexityBot` y `Google-Extended`, y declara `Sitemap: https://monthorum.github.io/UserCard/sitemap.xml`.
  - `index.html` es una portada mínima que enlaza a la tarjeta. Su canonical apunta a `/UserCard/`, así no compite con ella.
  - `/UserCard/robots.txt` también existe, pero solo como referencia (los buscadores no lo leen).
- **Google Search Console:**
  - Propiedad de prefijo de URL `https://monthorum.github.io/UserCard/`.
  - Se verifica con la etiqueta de Google Analytics del spec 03 (misma cuenta de Google). Si eso falla, con una `meta google-site-verification` que la persona copia desde Search Console.
  - Se envía el sitemap.
  - Los pasos quedan en `docs/search-console.md`.
- **Pruebas:**
  - E2E con JavaScript desactivado: aparecen el nombre, al menos una skill de cada categoría y el correo.
  - El JSON-LD se parsea y coincide con `profile.json` (nombre, `sameAs` y cantidad de skills).
  - `sitemap.xml` es XML válido y su `lastmod` es igual a `updatedAt`.
  - Canonical y `og:*` presentes y con `https`.
  - Al hidratar no hay errores en la consola. Un desajuste entre el HTML prerenderizado y React es un error.
  - Cobertura 100 % en los generadores (JSON-LD, sitemap, `llms.txt`).
  - `@seo-auditor` (spec 01) corre una revisión al final y deja el resultado en el PR.

**Fuera de alcance (para specs futuros):**

- Dominio propio (por ejemplo `manuelmendoza.dev`). Permitiría una propiedad de dominio en Search Console y `robots.txt` propio.
- Versión en inglés y `hreflang`.
- Páginas separadas por proyecto.

---

## Implementación (2026-12-16)

- `src/lib/seo.js` genera desde `profile.json` las preguntas frecuentes, el JSON-LD, las etiquetas del `<head>`, `sitemap.xml`, `llms.txt` y `robots.txt`. `src/entry-server.jsx` y `scripts/prerender.js` los escriben en `dist/` después de `vite build`.
- `App` lee WebGL y la URL con `useSyncExternalStore` (`src/lib/browserSnapshot.js`), así el HTML prerenderizado y el del navegador coinciden y React lo hidrata sin errores.
- `public/og.png` (1200 × 630) se generó una vez desde el sitio con Playwright. Los archivos para el repo `monthorum.github.io` están en `docs/raiz-dominio/` y los pasos de Search Console en `docs/search-console.md`.
- Preguntas abiertas: van las 5 preguntas propuestas, y el correo **no** va como `email` en el JSON-LD (solo en la respuesta de contacto, que ya era visible).
- **Pendiente de la persona:** crear el repo `monthorum.github.io`, subir sus archivos y verificar Search Console.

## Criterios de aceptación

- [ ] `curl https://monthorum.github.io/UserCard/` (sin JavaScript) devuelve el perfil completo en texto.
- [ ] La Prueba de resultados enriquecidos de Google valida `ProfilePage`, `Person` y `FAQPage` sin errores.
- [ ] `https://monthorum.github.io/robots.txt` existe y declara el sitemap.
- [ ] Search Console verificado y con el sitemap enviado y "Correcto".
- [ ] La tarjeta 3D, el QR y el botón de dar vuelta funcionan igual que antes.
- [ ] Lint, cobertura 100 % y E2E en verde.

## Preguntas abiertas para la persona

1. ¿Las 5 preguntas frecuentes te sirven o quieres cambiar alguna? Por ejemplo, una sobre tu pretensión de renta o tu disponibilidad. No la pongo si prefieres no publicarla.
2. ¿Publicamos tu correo en el JSON-LD (`email`)? Ayuda a los motores, pero también lo ven los bots de spam. Ya está visible en la página.
