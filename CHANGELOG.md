# Changelog

Todas las versiones del portafolio. La versión de `package.json` es la única fuente, y este archivo, la etiqueta `vX.Y.Z`, el Release de GitHub, el pie de la página y `/version.json` dicen lo mismo (spec 06). Formato: [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/), [SemVer](https://semver.org/lang/es/).

## [1.10.1] - 2026-12-24

### Correcciones

- En el celular, las cartas del cómic ya no repiten el botón «Elegir». Los dos botones de abajo traen una carta y, cuando está al frente, la eligen. En una pantalla ancha no cambia nada ([#124](https://github.com/monthorum/UserCard/pull/124)).

## [1.10.0] - 2026-12-24

### Nuevo

- El cómic "¿Y el pan de Pascua?" muestra una sola decisión a la vez, en dos cartas que se deslizan en el celular. La carta elegida sale y entran las dos siguientes, con menos scroll. Arriba se ve el avance y se puede cambiar la respuesta anterior ([#121](https://github.com/monthorum/UserCard/pull/121)).

### Correcciones

- Issue #120: el título de cada final del cómic no se leía, gris claro sobre gris claro. Ahora es tinta oscura sobre papel claro ([#121](https://github.com/monthorum/UserCard/pull/121)).

## [1.9.0] - 2026-12-24

### Nuevo

- Artículo "Decidir con lo que hay: ¿puede el hielo llevar un mensaje?", con tres vistas. La vista Juego es un cómic interactivo, "¿Y el pan de Pascua?", con cinco decisiones y 17 finales. La vista Analítica cuenta cómo se hizo: proceso, soluciones evaluadas, método con agentes de IA, herramientas y límites ([#117](https://github.com/monthorum/UserCard/pull/117)).

## [1.8.0] - 2026-12-23

### Nuevo

- Dos cursos nuevos de IA en el perfil, los certificados en 3D y el CV: "Claude Code in action" (Anthropic), con enlace de verificación, e "Introducción a la IA con Python" (Domestika). El CV sigue en 2 páginas ([#114](https://github.com/monthorum/UserCard/pull/114)).

## [1.7.0] - 2026-12-23

### Nuevo

- Spec 18: 13 certificados reales en 3D, colgados de una cinta, en "Certificaciones y formación". Se recorren con botones, teclado, toque o arrastre, se dan vuelta y se ven en grande. Los que tienen verificación en línea llevan enlace y QR. Sin WebGL se ven las imágenes ([#107](https://github.com/monthorum/UserCard/pull/107)).
- Google Analytics mide, solo con consentimiento, cada certificado que se ve, se da vuelta, se amplía o se verifica. La página de privacidad lo explica (aviso 2.1) ([#107](https://github.com/monthorum/UserCard/pull/107)).

### Correcciones

- Issue #106: el CV en PDF agrupa los cursos por institución y sigue en 2 páginas ([#107](https://github.com/monthorum/UserCard/pull/107)).
- Issue #109: al dar vuelta un certificado, la argolla ya no se separa de la pinza, y la cinta se dobla y se tuerce con el movimiento ([#110](https://github.com/monthorum/UserCard/pull/110)).
- Issue #111: cuatro defectos menores de los certificados. Se rechazan las fechas que no existen, una imagen no se pinta dos veces, Alt + ← vuelve a la página anterior y una lámina quieta en la mano no se da vuelta sola al soltarla ([#112](https://github.com/monthorum/UserCard/pull/112)).

## [1.6.0] - 2026-12-22

### Nuevo

- Spec 17: nuevo artículo del blog "Agentes de IA en QA: casos reales, técnicas y límites". Se puede leer en dos vistas, Visual (corta) y Analítica (completa), con un botón para cambiar; sin JavaScript se leen las dos. Cuenta la metodología de trabajo, cuatro casos reales, las técnicas de prueba usadas y los errores conocidos ([#101](https://github.com/monthorum/UserCard/pull/101)).

### Correcciones

- Issue #102: la página de Arcade Vault mostraba como mejora un cambio de FPS (34,4 y 40,3) que era ruido de máquina. Las cifras siguen y ahora se dice qué son ([#103](https://github.com/monthorum/UserCard/pull/103)).

## [1.5.1] - 2026-12-21

### Correcciones

- Issue #98: con Chrome 161 el panel de preferencias de cookies no se cerraba con `Escape` y quedaba en pantalla. Ahora se oculta al instante al cerrarse y mantiene su animación al abrirse ([#97](https://github.com/monthorum/UserCard/pull/97)).

### Mantenimiento

- Playwright pasa de 1.66.0 a 1.66.1 (pruebas con Chrome 161). Reemplaza al PR #91 de Dependabot, cuyo lock fallaba en `npm ci` (issue #96) ([#97](https://github.com/monthorum/UserCard/pull/97)).

## [1.5.0] - 2026-12-21

### Nuevo

- Spec 16, fase 1: nuevo artículo del blog "Dynatrace en Chile: ley de IA y Ley 21.719 para QA", publicado como análisis en revisión abierta. Trae aviso con versión y plazo de revisión, ficha del documento (autor, versión, cómo citar en APA e historial), un enlace para reportar errores en cada sección con la fuente oficial, índice, preguntas frecuentes, 7 diagramas y gráficos con detalle por mouse, dedo y teclado (sin JavaScript se leen igual), y su imagen para compartir. Queda fuera de `llms.txt` mientras esté en revisión ([#93](https://github.com/monthorum/UserCard/pull/93)).

### Mantenimiento

- La acción que sube el sitio a GitHub Pages pasa de `actions/upload-pages-artifact` 5.0.0 a 5.0.1 ([#92](https://github.com/monthorum/UserCard/pull/92)).

## [1.4.0] - 2026-12-20

### Nuevo

- Spec 15 (issue #87): si alguien acepta, rechaza y vuelve a aceptar la analítica en la misma visita, ahora se mide sin tener que recargar: al volver a aceptar se envía un `page_view`, y con eso GA vuelve a crear las cookies de sesión. Con la analítica rechazada sigue sin enviarse nada. Suma un escenario E2E automatizado "aceptar → rechazar → aceptar" con un gtag.js falso que se porta como el real ([#88](https://github.com/monthorum/UserCard/pull/88)).

## [1.3.1] - 2026-12-20

### Correcciones

- Issue #50: Firefox mostraba que GA4 escribía `_ga` con sus valores por defecto (400 días, sin Secure ni SameSite, con un intento en `github.io`), aunque el `config` llevaba la configuración de la spec 07. Ahora esos valores van también de forma global, con `gtag('set')`, antes del consentimiento. Falta confirmarlo en Firefox ya publicado ([#84](https://github.com/monthorum/UserCard/pull/84)).

## [1.3.0] - 2026-12-19

### Nuevo

- **CV en PDF** (`/cv/manuel-mendoza-tapia-cv.pdf`), generado desde el perfil en cada build: 2 páginas A4, legible por un ATS y con el mismo SHA-256 en dos builds del mismo commit. La portada suma "Certificaciones y formación", con cada entrada marcada como certificación, diplomado o curso, y "Idiomas" ([#81](https://github.com/monthorum/UserCard/pull/81)).
- **Pruebas basadas en propiedades con fast-check** (alerta Fuzzing de Scorecard). Encontraron que el blog aceptaba enlaces `javascript:` y `data:`. Ahora solo pasan `https:`, `http:`, `mailto:` y direcciones relativas ([#80](https://github.com/monthorum/UserCard/pull/80)).

## [1.2.2] - 2026-12-19

### Correcciones

- La página de Arcade Vault cuenta de dónde viene el proyecto (la base del curso de Claude Code de Fernando Herrera), cómo orquestó Manuel a los agentes y el spec 32 de punta a punta, con un video de 52 s y la métrica de 48 pruebas unitarias del motor ([#76](https://github.com/monthorum/UserCard/pull/76)).
- Dos hallazgos de OpenSSF Scorecard: el Release firmado ya no hace checkout del commit del run que lo dispara (Dangerous-Workflow) y el monitoreo ya no pasa `curl` directo a `node` (Pinned-Dependencies) ([#78](https://github.com/monthorum/UserCard/pull/78)).

## [1.2.1] - 2026-12-18

### Correcciones

- El pie de la portada muestra una sola fecha (la de la versión), UserCard dice su período real (2024 base, 2026 reconstrucción) y la FAQ ya no repite el resumen ni las skills: enlaza a las páginas de proyecto ([#73](https://github.com/monthorum/UserCard/pull/73)).

## [1.2.0] - 2026-12-18

### Nuevo

- Spec 12: página **Proyectos** (`/proyectos/`) y una página por proyecto para Arcade Vault y UserCard, con cómo se hizo (metodología agéntica y decisiones), métricas, evidencia en video e imagen con subtítulos, limitaciones conocidas y SEO propio (JSON-LD con `VideoObject`, sitemap y `llms.txt`) ([#70](https://github.com/monthorum/UserCard/pull/70)).

## [1.1.0] - 2026-12-18

### Nuevo

- Spec 11: página **Versiones** (`/versiones/`) con cada versión, sus cambios y tres compromisos verificables: `SHA256SUMS`, SBOM CycloneDX y atestación SLSA firmada con Sigstore, ahora adjunta al Release ([#67](https://github.com/monthorum/UserCard/pull/67)).
- Cada despliegue a main trae una versión nueva: el check `Origen qa` lo exige ([#67](https://github.com/monthorum/UserCard/pull/67)).

### Correcciones

- #66: todas las páginas (privacidad, blog, línea de tiempo y versiones) muestran el mismo pie `versión · commit · fecha`, y la privacidad dice "Versión del aviso" para no confundirla con la del sitio ([#67](https://github.com/monthorum/UserCard/pull/67)).

## [1.0.0] - 2026-12-17

Primera versión firmada. Reúne todo lo publicado hasta ahora.

### Nuevo

- Credencial 3D con física, cinta tejida con costura negra, reverso con QR a LinkedIn y perfil desde `profile.json` (base Vercel / Paul Henschel, ver `CREDITS.md`).
- Spec 01: flujo Spec Driven Design, ramas protegidas `qa → main`, agentes y hooks.
- Spec 02: SEO técnico y AEO (prerender, JSON-LD, FAQ, sitemap, llms.txt).
- Spec 03: Google Analytics 4 con Consent Mode v2 y banner de cookies; monitoreo del sitio.
- Spec 04: botón **Copiar skills** con analítica.
- Spec 06: versiones firmadas (SHA256SUMS, atestación Sigstore, SBOM, SRI y `/version.json`).
- Spec 07: página **Privacidad y términos de uso**, cookies de sesión seguras, derechos según la Ley 19.628, la Ley 21.719 y el RGPD, y plan de contingencia para la Ley 21.719.
- Spec 08: **blog de investigación QA** con 6 artículos ISTQB.
- Spec 09: easter egg **El error oculto**.
- Spec 10: **línea de tiempo de la protección de datos personales en Chile** (1999–2028), con cada hito citado a la Biblioteca del Congreso Nacional, y rutas limpias para el blog y la privacidad (`/blog/<artículo>/`, `/privacidad/`), con redirección desde las direcciones `.html`.
- Licencia MIT con créditos.

### Correcciones

- Cinta sin polígonos al mover la tarjeta: tabla de longitudes, transporte paralelo y limitador de curvatura.
- #54: las cookies `_ga` que quedaron se borran si no hay un consentimiento válido.
- Spec 09: la tarjeta ya no puede quedar girando para siempre después de un giro extremo.
- #60: el giro hacia el frente se aplica por paso de la física (igual en un equipo lento o rápido), dar vuelta la tarjeta ya no activa el error oculto y la elección de cookies vence 1 minuto antes de la Ley 21.719.
