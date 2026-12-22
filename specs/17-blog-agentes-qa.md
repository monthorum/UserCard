# SPEC 17 — Artículo: agentes de IA en QA, con casos reales, técnicas de prueba y límites

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-22 ("Spec aprobado"), después de pedir las dos vistas
> **Depende de:** SPEC 08 (blog de investigación), SPEC 12 (páginas de proyecto), SPEC 16 (imagen para compartir, preguntas frecuentes, índice y `src/styles/blog-diagramas.css`)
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
| 3 | Caso 1: móvil con emuladores Android | `@mobile-porter` revisa páginas y juegos con Playwright con puntero táctil y con el Chrome de emuladores Android conectados con `adb reverse`. Un emulador por franja de ancho, elección de GPU (NVIDIA o SwiftShader) y los problemas encontrados. Defectos reales: la cruceta de BLOQUES sin bajada (spec 21) y el teclado que se abría solo al terminar una partida (spec 22), con sus videos. Medición: CRUCE en 18 tamaños de pantalla sin scroll horizontal (11 de la ficha y 7 de la partida); no cubre todo el sitio. | arcade-vault: `docs/pruebas-mobile-android.md`, `specs/mobile/auditoria.md`, specs 20 a 22; página del proyecto en este sitio |
| 4 | Caso 2: pruebas intermitentes, sin tapar la falla | `culebra 3d` fallaba sin medir: a 1080p, DPR 2 y CPU ×4, la página tardaba más que los 3 s de gracia (`MODE_GRACE_MS`) y salía un diálogo que la prueba no esperaba. Se midió la causa, se propuso arreglar la prueba sin tocar la app, y una ejecución en paralelo borró la evidencia del segundo fallo. En este sitio, la prueba de estrés de la cinta falló una vez en la suite completa y pasó sola 12 de 12 veces: queda abierta, sin reintentos como "solución". Regla: "flaky" no es una causa. | arcade-vault: `specs/perf/vista-3d/propuesta.md`, informes del 10 y del 14 de diciembre; este repo: PR #97 |
| 5 | Caso 3: la optimización que empeoraba el juego | La caché de sprites de la spec 28 bajó Cruce de 59,0 a 45,2 FPS en el emulador; se midió, se deshizo y volvió a 59,5–59,7. Los `@perf-juego` trabajan en paralelo pero miden de uno en uno, por una cola de un turno (spec 30). El paso de 34,4 a 40,3 FPS en el contenedor se cuenta como lo que es: ruido de máquina, según la spec 30. | arcade-vault: specs 28 y 30, `docs/pruebas-performance.md` |
| 6 | Caso 4: este sitio y la versión nueva del navegador | Al subir Playwright (PR #97), la E2E detectó que con Chrome 161 el panel de cookies no se cerraba con Escape (issue #98). La causa salió del trace del CI y el arreglo fue en el CSS, sin tocar la prueba. Además: el lock de Dependabot que rompía `npm ci` (issue #96), el hallazgo de CodeQL corregido en la spec 16, y los agentes `@cinta-estres`, `@seo-auditor` y `@versionador`. | issues #96 y #98; PR #93 y #97; `.claude/agents/*.md` |
| 7 | Técnicas de prueba que se usaron | Tabla con técnica, para qué sirve, herramienta y proyecto. Ver la lista de abajo. | archivos de cada proyecto |
| 8 | Otros proyectos con agentes | Simulador 3D de usuarios con IA para e-commerce, agente de pruebas mobile en emuladores Android y agente local de monitoreo para Linux. Solo lo que dice `profile.json`, sin el nombre de clientes. | `src/data/profile.json` |
| 9 | Dónde fallan los agentes | Enlaces inventados (los 8 errores registrados en el análisis de Dynatrace), el riesgo previsto (sin caso registrado) de que cambien la prueba para que pase, un número contado sin su contexto, la evidencia borrada por ejecuciones en paralelo y la apariencia de rigor. Qué hace la persona en cada caso. | artículo `dynatrace-ley-ia-chile` (sección 18); casos 2 y 4 |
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

### 1b. Dos vistas: Visual y Analítica

Pedido por Manuel en el chat el 2026-12-22: el texto largo cansa en el teléfono, pero el detalle no se borra. La página ofrece dos formas de leer el mismo artículo, con un selector arriba: **Visual · 3 min** y **Analítica · 6 min**. La propuesta de diseño está en el lienzo "Agentes de IA en QA: propuesta de diseño" (artboards "Artículo en el teléfono").

- **Analítica:** el cuerpo Markdown del artículo, como cualquier otro, con su índice.
- **Visual:** se arma desde un campo nuevo del frontmatter, `visual`, que valida `src/lib/blog.js`:
  - `resumen`: de 2 a 4 cifras con su texto ("En 30 segundos").
  - `reparto`: dos listas, `agente` y `persona`.
  - `casos`: de 1 a 6 tarjetas con `kicker`, `proyecto`, `titulo`, `cifra`, `cifraTexto`, `filas` (de 2 a 4 pares de etiqueta y texto) y `detalle`.
  - `tecnicas`: de 3 a 20 etiquetas.
  - `fallas`: de 1 a 5, con `titulo` y `texto`.
  - `empezar`: de 2 a 6 pasos.
  Todos los textos pasan por el control de palabras prohibidas de la spec 08.
- **"Ver cómo se midió"** es un `<details>` nativo: abre y cierra sin JavaScript y con teclado.
- **El selector** son dos botones con `aria-pressed`, dentro de un `role="group"`. Lo maneja `blog/vistas.js`, un script clásico del mismo sitio, generado desde `src/lib/blogViews.js`, como `blog/interactivo.js`. Sin JavaScript no se muestra el selector y se ven las dos vistas, una debajo de la otra.
- **Las dos vistas van en el HTML**, para que buscadores y respuestas de IA lean todo. El tiempo de lectura de cada una se calcula de sus palabras (200 por minuto, redondeado hacia arriba).
- **Estilos** en `src/styles/blog-diagramas.css`, solo grises. La hoja se carga también en los artículos con `visual`, y el índice de los artículos sin figuras usa los mismos estilos que el de Dynatrace.

### 2. Imagen para compartir

`public/blog/agentes-ia-en-qa/og.png` (1200 × 630) con `npm run blog:og agentes-ia-en-qa`, en el estilo del sitio, y `image: og.png` en el frontmatter. `e2e/blog/og.js` deja de poner "Datos simulados · no es asesoría legal" en todos los artículos: esa etiqueta queda solo para los que están en revisión abierta, y los demás muestran sus primeras etiquetas.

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

## Respuestas a las preguntas (decididas al aprobar)

Manuel aprobó sin responderlas, así que se toma lo recomendado y se dice en el PR:

1. **Arcade Vault se enlaza como público.** Su página de proyecto y `profile.json` ya enlazan al repositorio. Si resulta privado, se quitan los enlaces en un fix.
2. **El arreglo de `culebra 3d` se cuenta como pendiente**, porque en la última copia del repo (18-dic-2026) no está aplicado. Cuando se aplique en Arcade Vault, se actualiza el artículo.
3. **Errores conocidos** (pedido por Manuel en el chat el 2026-12-22: "dejarla identificada como errores conocidos"): el artículo tiene una sección "Errores conocidos", en las dos vistas, con lo que todavía no está resuelto:
   - `culebra 3d` (Arcade Vault): prueba intermitente con la causa medida y el arreglo propuesto, sin aplicar.
   - 3 hallazgos móviles de Arcade Vault con propuesta abierta (H3 a H5 de `specs/mobile/auditoria.md`), que al 18-dic-2026 no estaban en `main`.
   - Prueba de estrés de la cinta (este sitio): falló una vez en la suite completa y pasó sola 12 de 12 veces; la causa sigue abierta.
   Cada uno dice qué se sabe, qué falta y dónde está registrado. En la vista Visual, el caso 2 lleva la insignia "Error conocido".

## Preguntas que se hicieron antes de aprobar

1. ¿El repo `p8751771-hue/arcade-vault` es público? Si lo es, el artículo enlaza a sus specs e informes. Si no, solo a la página del proyecto en este sitio.
2. La prueba intermitente de `culebra 3d`: ¿el artículo dice que su arreglo está pendiente, o se arregla antes en Arcade Vault?

## Criterios de aceptación

- El artículo pasa la validación de la spec 08: frontmatter, palabras prohibidas, fuentes y nota de IA.
- Título de 60 caracteres o menos y descripción de 120 a 160.
- Cada caso y cada fila de la tabla de técnicas tiene su fuente, y ninguna cifra se sale de los informes o de la página del proyecto.
- No aparece ningún nombre de cliente, correo, clave ni identificador de cookies.
- `og.png` de 1200 × 630 se sirve desde el sitio.
- Preguntas frecuentes visibles y en `FAQPage`.
- Las dos vistas: el selector cambia de vista con mouse, dedo y teclado; sin JavaScript se ven las dos; `<details>` abre el detalle de cada caso; sin desborde horizontal a 390 px y cero violaciones de CSP.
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

## Cambios durante la implementación

- **2026-12-22.** Al contrastar el borrador con sus fuentes se corrigió lo que esta spec daba por bueno:
  - el paso de 34,4 a 40,3 FPS no es una mejora: la spec 30 de Arcade Vault lo registró como ruido de máquina;
  - los 40–47 FPS del emulador eran el resultado de la caché de la spec 28, no el punto de partida;
  - los subagentes de rendimiento no miden a la vez, sino por turnos;
  - los 18 tamaños de pantalla son solo de CRUCE.
- **2026-12-22, pedido por Manuel en el chat:** secciones "Metodología de trabajo" y "Un comando por encargo", con el contexto del README, las skills y los comandos de Arcade Vault. En la vista Visual son dos campos opcionales: `metodologia` (de 3 a 8 pasos) y `comandos` (de 1 a 8).
