# SPEC 17 — Artículo: agentes de IA en QA, con casos reales, técnicas de prueba y límites

> **Estado:** Borrador
> **Depende de:** SPEC 08 (blog de investigación), SPEC 12 (páginas de proyecto), SPEC 16 (imagen para compartir con `npm run blog:og`)
> **Fecha:** 2026-12-22
> **Objetivo:** publicar un artículo que muestre cómo uso agentes de IA en el trabajo de QA. Se basa en casos reales de mis proyectos (Arcade Vault y este sitio): qué hace cada agente, qué técnicas de prueba aplica, qué defectos encontró, dónde falló y qué decide siempre la persona. Sirve también de base para un carrusel en LinkedIn.

---

## Por qué existe este spec

Manuel pidió el 2026-12-22 en el chat un artículo "enfocado en el manejo y uso de agentes en el área de QA", rescatando lo de otros proyectos y "mencionando las pruebas utilizadas, técnicas, etc.".

El material ya existe, pero está repartido en specs, documentos e informes de dos repos, y ningún artículo del blog lo cuenta. Las 7 notas actuales cierran con "Aplicarlo con IA, con criterio", pero solo como un apartado corto.

El artículo tiene que mostrar criterio, no entusiasmo: cada afirmación sale de un archivo, un issue o un informe que se puede abrir.

## Alcance

### 1. El artículo

`content/investigacion/agentes-ia-en-qa.md`, con el formato de la spec 08 (frontmatter, "Para quién es" al inicio, "Aplicarlo con IA, con criterio" al final, fuentes y nota de IA).

- **Título propuesto:** "Agentes de IA en QA: casos reales, técnicas y límites" (53 caracteres).
- **Descripción:** entre 120 y 160 caracteres.
- **Etiquetas:** `ia`, `agentes`, `automatizacion`, `mobile`, `rendimiento`.
- **Largo:** entre 1.800 y 2.800 palabras. Se lee en unos 10 minutos: más largo que las notas ISTQB y bastante más corto que el análisis de Dynatrace.

Secciones, cada una con su fuente:

| # | Sección | Qué cuenta | Fuente |
|---|---|---|---|
| 1 | Qué es un agente en QA (y qué no) | Un agente recibe un encargo, usa herramientas (navegador, terminal, emulador) y deja un informe. La persona define qué se prueba, aprueba las specs y decide qué se fusiona. Ningún agente aprueba specs ni fusiona. | `CLAUDE.md` de los dos repos; `.claude/agents/*.md` |
| 2 | El guardarraíl: Spec-Driven Development | Spec en Borrador, aprobación de la persona, rama por spec, un commit por paso, PR a `qa` y luego a `main`. Hooks de Prettier y ESLint, y CI obligatorio. | `CLAUDE.md`, `specs/.spec-config.yml`, `.github/rulesets/` |
| 3 | Caso 1: móvil con emuladores Android | `@mobile-porter` revisa páginas y juegos con Playwright con puntero táctil y con el Chrome de emuladores Android conectados con `adb reverse`. Un emulador por franja de ancho, elección de GPU (NVIDIA o SwiftShader) y los problemas encontrados. Defectos reales: la cruceta de BLOQUES sin bajada (spec 21) y el teclado que se abría solo al terminar una partida (spec 22), con sus videos. Medición: 18 tamaños de pantalla sin desbordes. | arcade-vault: `docs/pruebas-mobile-android.md`, `specs/mobile/auditoria.md`, specs 20 a 22; página del proyecto en este sitio |
| 4 | Caso 2: pruebas intermitentes, sin tapar la falla | `culebra 3d` fallaba sin medir: a 1080p, DPR 2 y CPU ×4, la página tardaba más que los 3 s de gracia (`MODE_GRACE_MS`) y salía un diálogo que la prueba no esperaba. Se midió la causa, se propuso arreglar la prueba sin tocar la app, y una ejecución en paralelo borró la evidencia del segundo fallo. En este sitio, la prueba de estrés de la cinta falló una vez en la suite completa y pasó sola 12 de 12 veces: queda abierta, sin reintentos como "solución". Regla: "flaky" no es una causa. | arcade-vault: `specs/perf/vista-3d/propuesta.md`, informes del 10 y del 14 de diciembre; este repo: PR #97 |
| 5 | Caso 3: rendimiento con un subagente por juego | `@perf-tester` prepara el entorno Docker y `@perf-juego` mide cada juego en paralelo (spec 30): FPS con CPU ×4 a 1920 × 1080, p95, cuadros largos, LoAF y LCP; k6 para HTTP; Trivy para las imágenes; Grafana e InfluxDB. Resultado: Cruce de 34,4 a 40,3 FPS en contenedor y de 40–47 a 59,5–59,7 en el emulador. | arcade-vault: `docs/pruebas-performance.md`, spec 30, `specs/perf/informes/`; métricas de la página del proyecto |
| 6 | Caso 4: este sitio y la versión nueva del navegador | Al subir Playwright (PR #97), la E2E detectó que con Chrome 161 el panel de cookies no se cerraba con Escape (issue #98). La causa salió del trace del CI y el arreglo fue en el CSS, sin tocar la prueba. Además: el lock de Dependabot que rompía `npm ci` (issue #96), el hallazgo de CodeQL corregido en la spec 16, y los agentes `@cinta-estres`, `@seo-auditor` y `@versionador`. | issues #96 y #98; PR #93 y #97; `.claude/agents/*.md` |
| 7 | Técnicas de prueba que se usaron | Tabla con técnica, para qué sirve, herramienta y proyecto. Ver la lista de abajo. | archivos de cada proyecto |
| 8 | Otros proyectos con agentes | Simulador 3D de usuarios con IA para e-commerce, agente de pruebas mobile en emuladores Android y agente local de monitoreo para Linux. Solo lo que dice `profile.json`, sin el nombre de clientes. | `src/data/profile.json` |
| 9 | Dónde fallan los agentes | Enlaces inventados (los 8 errores registrados en el análisis de Dynatrace), la tentación de cambiar la prueba para que pase, la evidencia borrada por ejecuciones en paralelo y la apariencia de rigor. Qué hace la persona en cada caso. | artículo `dynatrace-ley-ia-chile` (sección 18); casos 2 y 4 |
| 10 | Cómo empezar | Lista corta: un agente por encargo, que proponga y no fusione, que siempre deje evidencia (informe, video o trace), y CI con reglas que el agente no puede saltarse. | síntesis de las secciones anteriores |
| — | Aplicarlo con IA, con criterio | Cierre obligatorio de la spec 08. | — |

**Técnicas de la sección 7** (solo las que se usan de verdad en los repos):

| Técnica | Herramienta | Dónde |
|---|---|---|
| E2E en escritorio y móvil emulado (puntero táctil) | Playwright | ambos |
| Pruebas en dispositivo emulado | Emulador Android + `adb` | Arcade Vault |
| Unitarias con 100 % de cobertura | Vitest | ambos (en Arcade Vault, el motor: spec 32) |
| Basadas en propiedades (fuzzing) | fast-check | UserCard (spec 13) |
| Regresión visual con huellas de píxel | SHA-256 de cuadros con semilla y reloj controlado | Arcade Vault |
| Rendimiento de renderizado (FPS, p95, LoAF, LCP) | Playwright + CPU ×4 en Docker | Arcade Vault |
| Carga HTTP | k6 | Arcade Vault |
| Análisis estático y quality gate | SonarCloud (`@scan-sonarqube`), CodeQL | ambos |
| Imágenes de contenedor | Trivy | Arcade Vault |
| Estrés de la física | `@cinta-estres` con `?debug=cinta` | UserCard |
| Seguridad del navegador (cero violaciones de CSP) | Playwright | UserCard |
| Teclado y accesibilidad | Playwright (`Escape`, foco, `Tab`) | UserCard |
| Cobertura de la E2E | V8 + monocart | Arcade Vault (spec 29) |
| Valores límite (anchos de pantalla en los bordes de cada franja) | Playwright | Arcade Vault |
| Transición de estados (panel de cookies abierto y cerrado, modalidades 2D y 3D) | Playwright | ambos |

Al escribir se comprueba cada fila contra el archivo. Si una fila no se puede respaldar, se quita.

### 2. Imagen para compartir

`public/blog/agentes-ia-en-qa/og.png` (1200 × 630) con `npm run blog:og agentes-ia-en-qa`, en el estilo del sitio, y `image: og.png` en el frontmatter.

### 3. Enlaces internos

- Desde el artículo: a la página de Arcade Vault (videos y métricas, sin duplicarlos), a la de UserCard, a `tecnicas-caja-negra` (valores límite y transición de estados) y a `dynatrace-ley-ia-chile` (sección 18).
- Desde la página de Arcade Vault: el artículo nuevo en su lista `blog`.

### 4. Preguntas frecuentes

4 o 5 preguntas visibles y en `FAQPage` (ya lo soporta la spec 16), de 40 a 60 palabras cada una. Por ejemplo: "¿Un agente reemplaza al QA?", "¿Qué hago si una prueba falla solo a veces?", "¿Cómo pruebo en móvil sin teléfonos físicos?".

## Fuera de alcance

- **El carrusel para LinkedIn.** Se hace aparte, cuando el artículo esté publicado, con el enlace definitivo. No va al repo.
- Arreglar la prueba intermitente de Arcade Vault: es otro repo y otra spec.
- La causa de la prueba de estrés de la cinta: queda como pendiente aparte.

## Decisiones

- **Artículo normal, no "en revisión abierta".** No trata normas ni datos legales. Cada afirmación remite a un archivo, un issue o un informe propio. Lleva autor y fecha como los demás, sin ficha de versión.
- **Sin nombres de clientes.** El simulador de e-commerce se describe sin la tienda donde se probó.
- **Evidencia enlazada, no copiada.** Los videos y gráficos de Arcade Vault ya están en su página de proyecto: el artículo enlaza a ella.
- **Lo pendiente se dice como pendiente.** Si la prueba intermitente de Arcade Vault no está arreglada al publicar, el artículo lo dice.

## Preguntas para Manuel antes de aprobar

1. ¿El repo `p8751771-hue/arcade-vault` es público? Si lo es, el artículo enlaza a sus specs e informes. Si no, solo a la página del proyecto en este sitio.
2. La prueba intermitente de `culebra 3d`: ¿el artículo dice que su arreglo está pendiente, o se arregla antes en Arcade Vault?

## Criterios de aceptación

- El artículo pasa la validación de la spec 08: frontmatter, palabras prohibidas, fuentes y nota de IA.
- Título de 60 caracteres o menos y descripción de 120 a 160.
- Cada caso y cada fila de la tabla de técnicas tiene su fuente, y ninguna cifra se sale de los informes o de la página del proyecto.
- No aparece ningún nombre de cliente, correo, clave ni identificador de cookies.
- `og.png` de 1200 × 630 se sirve desde el sitio.
- Preguntas frecuentes visibles y en `FAQPage`.
- El artículo está en el sitemap y en `llms.txt`.
- Lint, 100 % de cobertura, build, E2E en escritorio y móvil, y `version:check` en verde.

## Datos personales

Ninguno nuevo. El artículo no nombra clientes ni personas, aparte del autor.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Que el artículo parezca publicidad de la IA | La sección 9 cuenta dónde fallan los agentes, con casos propios. |
| Cifras desactualizadas | Cada cifra va con su fecha y su informe. |
| Enlaces a un repo privado | Pregunta 1, antes de aprobar. |
| Prometer una técnica que no se usa | La tabla se comprueba fila por fila contra los archivos. |
