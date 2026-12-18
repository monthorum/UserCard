# SPEC 12 — Una página por proyecto, con cómo operó, evidencia y SEO

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-18 (respuestas con alternativas: mostrar limitaciones, empezar por UserCard y Arcade Vault, ruta /proyectos/<proyecto>/)
> **Depende de:** SPEC 02 (SEO y prerender), SPEC 08 (blog: markdown solo en el build), SPEC 10 (rutas limpias) y SPEC 11 (pie de versión)
> **Fecha:** 2026-12-18
> **Objetivo:** que cada proyecto del portafolio tenga su propia página, `/proyectos/<proyecto>/`. Ahí se explica cómo se hizo: problema, rol de Manuel, arquitectura, cómo se probó, evidencia (imágenes y videos), resultados medidos y limitaciones conocidas. Cada página tiene su propio SEO.

---

## Por qué existe este spec

El 2026-12-18 Manuel compartió una evaluación externa de su perfil, hecha con ChatGPT como si fuera un CTO. La evaluación concluye "Senior QA Automation defendible" y dice que faltan tres cosas:

- **Casos de estudio:** decisiones, alternativas descartadas y resultados.
- **Una URL por proyecto:** con problema, arquitectura, responsabilidad individual, pruebas, resultados y repositorio.
- **Evidencia verificable:** métricas, no solo una lista de herramientas.

Manuel pidió que **"cada proyecto tenga su propia página para ir a ver el detalle de cómo operó, con su respectivo SEO"**, y que se agreguen **videos o imágenes del proceso**. También pidió incluir **"los pasos a pasos de la operación, tipo metodología agéntica y toma de decisiones"**, con sus evidencias de ejecución (videos y textos). Pidió además avanzar paso a paso: el agente le va pidiendo lo que falte.

---

## Alcance

**Dentro:**

1. **Contenido en `content/proyectos/<slug>.md`**, igual que el blog:
   - El frontmatter dice `proyecto`, el nombre exacto que ya tiene en `profile.json`; el build falla si no existe.
   - También lleva `rol`, `repositorio` (opcional), `estado` (en producción, prototipo o en desarrollo) y `metricas`, una lista de `{ nombre, valor, como_se_midio }`.
   - `profile.json` sigue siendo la fuente de la tarjeta: nombre, período, descripción y tecnologías. El markdown solo agrega el detalle.
   - **Nada se inventa:** cada dato viene del repositorio, de una medición reproducible o de lo que Manuel escriba.
2. **Secciones obligatorias**, que el build valida:
   - El problema
   - Mi rol
   - Cómo trabajé: metodología agéntica y decisiones. Los pasos de la operación (idea → spec → aprobación → subagentes → revisión → PR → qa → main) y cada decisión importante, con sus alternativas, la elegida y por qué. Qué hizo Manuel y qué hizo el agente.
   - Cómo funciona
   - Cómo lo probé
   - Evidencia
   - Resultados medidos
   - Limitaciones conocidas
   - Qué haría distinto

   Una sección sin datos dice **"Pendiente de evidencia"**. Nunca se rellena con texto genérico. "Mi rol" y las decisiones las escribe o revisa Manuel.
3. **Evidencia** en `public/proyectos/<slug>/`:
   - **Imágenes:** WebP en escala de grises, con `alt`, `loading="lazy"`, ancho y alto fijos.
   - **Videos:** MP4 H.264 cortos (5 MB máximo) con `preload="none"`, imagen de portada, subtítulos `.vtt` en español y sin reproducción automática con sonido.
   - **Prueba del build:** falla si un archivo supera el límite o si falta el `alt` o los subtítulos.
   - **Origen:** todo va en el mismo sitio (CSP `default-src 'self'`), sin YouTube ni Vimeo.
   - **Datos:** sin datos personales ni de clientes o empleadores.
4. **La evidencia de UserCard la graba el agente con Playwright**, en forma reproducible, con un script en `scripts/evidencia/`. Por ejemplo:
   - la tarjeta arrastrándose;
   - el resorte con CPU ×1 y ×4 (#60);
   - un check bloqueando un PR;
   - la verificación del Release.

   La evidencia de los otros proyectos la entrega Manuel. El agente le pide exactamente qué grabar.
5. **Páginas:**
   - `/proyectos/`: índice con todos los proyectos.
   - `/proyectos/<slug>/`: una página por proyecto, con migas de pan, enlace al repositorio, artículos del blog relacionados y el pie de versión.
   - En el portafolio, el nombre de cada proyecto enlaza a su página. El repositorio sigue enlazado como hoy.
6. **SEO de cada página:**
   - título y descripción propios, canonical y Open Graph con una imagen del proyecto;
   - JSON-LD `CreativeWork` (con `SoftwareSourceCode` si hay repositorio), `author` = Manuel, `BreadcrumbList` y `VideoObject` por cada video;
   - entrada en `sitemap.xml` y en `llms.txt`;
   - la FAQ del portafolio enlaza la página que corresponde.
7. **Pruebas:**
   - Vitest al 100 %: validación del markdown, las secciones y la evidencia, y el SEO de cada página.
   - Playwright: cada página sin JavaScript, videos que no se cargan hasta que se reproducen y el recorrido de enlaces.

**Fuera:**

- Corregir Arcade Vault. Su página **muestra** sus limitaciones; corregirlas va en specs de ese repositorio.
- Analítica nueva: las páginas usan el mismo consentimiento de la spec 03.

---

## Proyectos y qué falta para cada uno

| Proyecto | Repositorio | Lo arma el agente | Lo que debe aportar Manuel |
|---|---|---|---|
| Tarjeta 3D (UserCard) | monthorum/UserCard | Todo: código, CI, Releases y videos con Playwright | Revisar "Mi rol" y "Qué haría distinto" |
| Arcade Vault | p8751771-hue/arcade-vault | Arquitectura, pruebas (humo, pixel, rendimiento, cobertura E2E), limitaciones verificadas y métricas de `specs/perf/informes/*.json`. Evidencia del repositorio (55 capturas y videos en `specs/assets` y `specs/mobile`), pasada a gris y comprimida | Metodología, decisiones y su rol |
| Simulador 3D de usuarios con IA | — (privado o sin repositorio) | Estructura | Descripción, capturas sin datos de la tienda y resultados |
| Agente de pruebas mobile | — | Estructura | Descripción, capturas del emulador y métricas |
| Agente local de monitoreo Linux | — | Estructura | Descripción, una captura del reporte y su limitación |

---

## Limitaciones verificadas de Arcade Vault (2026-12-18, commit `af10b5a`)

Las encontró la evaluación externa. El agente las confirmó en el código, y la página las muestra si Manuel lo aprueba:

- **Autenticación simulada:** `lib/api.ts` → `login()` descarta la contraseña (`void password`) y devuelve el nombre.
- **Puntajes no validados en el servidor:** `supabase/migrations/20261127000000_games_y_scores.sql` permite `insert` a `anon` con `check (user_id is null)`. Solo se limita el rango (0 a 99 999 999), no que la partida haya existido.
- **Cobertura fuera de Sonar:** `sonar-project.properties` tiene `sonar.coverage.exclusions=**/*`.
- **Sin pruebas unitarias:** `package.json` no tiene script de pruebas unitarias. Sí hay cobertura V8 de las pruebas E2E con monocart (spec 29, `e2e/cobertura.ts`), cosa que la evaluación no vio.
- **Contacto sin límite propio de solicitudes:** solo traduce el límite de Resend a un 429.

---

## Datos personales

**Ninguno nuevo.**

- Las páginas son estáticas.
- La evidencia no puede contener datos personales, de clientes ni de empleadores. Se revisa antes de publicar y se difumina si hace falta.
- No cambian `docs/gobernanza-datos.md` ni `src/lib/privacy.js`.

---

## Decisiones de Manuel (2026-12-18)

1. **Limitaciones conocidas:** se muestran.
2. **Primeros proyectos:** UserCard y Arcade Vault. Los otros tres quedan en el índice como "Pendiente de evidencia" hasta que Manuel entregue material.
3. **Ruta:** `/proyectos/<slug>/`.

---

## Criterios de aceptación

- [x] `/proyectos/` lista los cinco proyectos; UserCard y Arcade Vault tienen su página con las 9 secciones; una sección vacía dice "Pendiente de evidencia" y los otros tres proyectos dicen "pendiente de evidencia" en el índice.
- [x] Cada imagen y cada video cumple el límite de tamaño, tiene `alt` o subtítulos y es gris, y el build lo verifica (`validateProject` y `tests/unit/projects.test.js`, que lee el tipo de color del PNG).
- [x] SEO propio por página (canonical, Open Graph con la primera imagen, JSON-LD `CreativeWork` + `SoftwareSourceCode` con `VideoObject` y migas), en el sitemap y en `llms.txt`.
- [x] El portafolio enlaza cada proyecto a su página ("Cómo se hizo →").
- [x] Lint, Vitest al 100 % y Playwright en verde.

## Evidencia que entregó Manuel (2026-12-18)

Tres archivos con las carpetas `.mcp-evidencias` de Arcade Vault (Playwright MCP, 22-nov a 4-dic-2026). Se revisaron antes de usarlos: sin claves, correos ni datos de clientes. Se usaron:

- El informe de criterios del spec 01 (122 de 122) como métrica y como decisión ("separar un fallo de la app de un fallo de la prueba").
- La comparación de estados del formulario de contacto (`contacto-estados.png`).
- El antes y después de la rebaja automática de la vista 3D (`rebaja-automatica.png`).

Lo demás queda en sus archivos: son capturas de verificación de cada spec, útiles como respaldo pero repetitivas para la página.
