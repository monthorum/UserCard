# SPEC 14 — CV en PDF, idiomas y formación separada de las certificaciones

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-19 ("Apruebo la spec 14")
> **Depende de:** SPEC 02 (prerender y SEO), SPEC 06 (Release firmado: los archivos de `dist/` van en `SHA256SUMS`) y SPEC 07 (datos personales)
> **Fecha:** 2026-12-19
> **Objetivo:** que un reclutador pueda descargar un CV en PDF que diga exactamente lo mismo que el portafolio, y que el perfil no presente cursos como certificaciones ni omita el idioma.

---

## Por qué existe este spec

El 2026-12-19 Manuel compartió una auditoría de su perfil para reclutadores y pidió **"refinar y considerar, pero criticar"**. De la revisión crítica quedaron cinco mejoras con fundamento:

1. **No hay CV descargable.** Los sistemas de selección (ATS) leen el CV, no el portafolio.
2. **"Certificaciones" mezcla tipos.** Hay 7 entradas, pero solo 2 son certificaciones: Scrum Master y SFPC. Una es un diplomado (UNAB) y 4 son cursos (Claude 101, 2 de LinkedIn Learning y Platzi). Un reclutador que lo note pierde confianza.
3. **No dice el idioma.** Manuel respondió en el chat: **inglés básico (A2)**.
4. **KI Technologies no tiene cifras.** Manuel respondió:
   - automatizó **entre 150 y 300 casos** con Cypress;
   - el procedimiento de QA que diseñó se adoptó **en parte**;
   - no quiere responder en cuántos proyectos dejó automatización.
5. **Fuera del perfil:** no hay evidencia de KI que se pueda mostrar sin datos de clientes, así que no se agrega ninguna imagen ni enlace.

Se descartó de la auditoría:

- cambiar el cargo en KI a "Senior QA Automation Engineer" (el cargo real es "Analista QA Automatizador Senior");
- el titular en inglés con tres etiquetas;
- el resumen de seis párrafos;
- destacar el simulador con IA, que no tiene evidencia publicable.

---

## Alcance

**Dentro:**

1. **`profile.json`:**
   - `languages`: lista de `{ name, level, note? }`. Valores: Español, nativo; Inglés, básico (A2), con la nota "lectura de documentación técnica".
   - `certifications[].type`: `certificación`, `diplomado` o `curso`. `validateProfile` lo exige.
   - KI Technologies, dos frases que cambian con las respuestas de Manuel:
     - "Diseñé un procedimiento de QA con buenas prácticas ISTQB, adoptado en parte de los proyectos de la empresa."
     - "Automaticé más de 150 casos E2E con Cypress, incluido el login OAuth 2.0, en Docker."
2. **Portafolio:**
   - la sección "Certificaciones" pasa a llamarse "Certificaciones y formación", con cada entrada etiquetada por tipo y las certificaciones primero;
   - una sección "Idiomas";
   - un botón "Descargar CV (PDF)" junto a los de contacto.
3. **CV en PDF**, generado en el build desde `profile.json` en `dist/cv/manuel-mendoza-tapia-cv.pdf`:
   - una o dos páginas A4, en blanco y negro, con texto seleccionable (sin imágenes de texto), para que un ATS lo lea;
   - el orden es nombre y contacto, resumen, experiencia, proyectos (los que tienen página primero, con su enlace), skills, certificaciones y formación, e idiomas;
   - las fuentes estándar del PDF (Helvetica), sin descargar nada: se cumple "sin recursos de otros dominios";
   - los metadatos del PDF llevan la fecha del commit, no la del build, para que dos builds del mismo commit den el mismo archivo;
   - el pie dice la versión del sitio (`v1.x.y · commit`), igual que el resto de las páginas.
4. **SEO:** el CV va en `llms.txt`. No va en el sitemap, porque es un archivo y no una página.
5. **Pruebas:**
   - unitarias: el texto del PDF contiene cada cargo, empresa y período de `profile.json`, no dice nada que el perfil no tenga, y dos builds dan el mismo SHA-256;
   - E2E: el botón descarga un `application/pdf` que pesa menos de 200 kB.

**Fuera (para otra spec):**

- **CV y sitio en inglés.** Con inglés A2, un CV en inglés invita a entrevistas en inglés. Queda para cuando Manuel lo pida.
- **Niveles de cada skill** (experiencia laboral, proyecto propio o formación). Necesita que Manuel clasifique cada una.
- La métrica de regresión de KI. Las respuestas no cuadran: "de horas a minutos", pero también "1 h antes, 60 min después". Hasta aclararlo, no se publica.

---

## Decisiones

- **Sí: el PDF se genera desde `profile.json`.** Una sola fuente: si cambia el perfil, cambian el sitio y el CV en el mismo build.
- **Sí: `pdfkit` como dependencia de desarrollo**, con versión exacta. Es JavaScript puro, trae Helvetica sin descargar fuentes y no necesita un navegador en el build.
- **No: imprimir la página con Chromium.** Exigiría el navegador antes del build y daría un PDF distinto en cada máquina.
- **Sí: "más de 150"** en lugar del rango "150 a 300": es lo que Manuel puede sostener en una entrevista.

---

## Criterios de aceptación

- [x] `validateProfile` exige `type` en cada certificación y valida `languages`.
- [x] El portafolio muestra "Certificaciones y formación" (por tipo, certificaciones primero) e "Idiomas", también sin JavaScript.
- [x] `dist/cv/manuel-mendoza-tapia-cv.pdf` existe, pesa menos de 200 kB, tiene 1 o 2 páginas, y su texto incluye cada empresa, cargo y período.
- [x] Dos builds del mismo commit dan el mismo SHA-256 del PDF.
- [x] El CV está en `llms.txt` y en `SHA256SUMS` del Release.
- [x] Blanco y negro, CSP sin cambios, lint sin advertencias, Vitest al 100 % y Playwright en verde.

---

## Datos personales

El CV contiene el nombre, el correo, LinkedIn, GitHub y la ciudad: los mismos datos que ya están publicados en el portafolio. No hay teléfono, dirección, RUT ni fecha de nacimiento. No hay datos nuevos, así que `docs/gobernanza-datos.md` y `src/lib/privacy.js` no cambian.

---

## Notas de implementación

- **El PDF:**
  - 2 páginas A4 y 8,7 kB, con Helvetica 11 pt en el texto;
  - `pdftotext` lo lee entero, así que un ATS lo puede leer;
  - el pie de cada página dice la versión, el commit y "página N de M".
- **Determinismo:** pdfkit deriva el `/ID` del contenido y la fecha sale de `__APP_DATE__`, que es la fecha del commit (`scripts/build-info.js`). La prueba unitaria renderiza dos veces y compara el SHA-256.
- **"No dice nada que el perfil no tenga":** la prueba toma cada palabra del CV y exige que salga de `profile.json` o de las etiquetas fijas del CV (secciones, "Cómo se hizo", "Repositorio", pie).
- `prerender` espera los archivos que son promesas; el CV es el único.
- **Analítica:** el botón manda `contacto` con `destino: 'cv'`, igual que los otros botones de contacto y sin datos personales.

