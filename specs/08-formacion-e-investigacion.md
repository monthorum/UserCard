# SPEC 08 — Blog de investigación QA (ISTQB y caso Ariane 5)

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-16 ("ok adelante")
> **Depende de:** SPEC 02 (SEO/AEO y prerender), SPEC 03 (eventos) y SPEC 07 (generador de páginas estáticas `page()`)
> **Fecha:** 2026-12-16
> **Objetivo:** Publicar un **blog** propio de Manuel, con su propia página y un botón "Blog" junto a Escríbeme, LinkedIn y GitHub, que liste todos sus artículos. Ahí va su investigación propia y técnicas ISTQB Foundation, con aporte para QA, desarrollo y equipos que trabajan con IA. El primer caso es el fallo del Ariane 5.

---

## Por qué existe este spec

Manuel pidió una sección con su estudio de ISTQB y su investigación propia. El material de origen es su presentación de estudio, que no se enlaza ni se menciona en el sitio.

La presentación cuenta:

- el vuelo 501 del 4 de junio de 1996, que se destruyó a los 37 segundos;
- la causa, que fue software reutilizado del Ariane 4;
- las lecciones de pruebas de integración;
- material de estudio del ISTQB CTFL: niveles, técnicas, riesgos, defectos y normas ISO/IEC/IEEE 29119 y 25000.

Hoy `profile.json` menciona "ISTQB" solo como skill de metodología. No hay un curso ISTQB en `certifications`.

---

## Revisión de calidad del material (antes de publicarlo)

Un portafolio de QA no puede publicar errores. Se revisó la presentación contra fuentes primarias, en particular el informe oficial de la comisión investigadora (ESA/CNES, 19-jul-1996), y hay que corregir dos cosas:

| En la presentación | Lo correcto | Fuente |
|---|---|---|
| "Una variable de 16 bits **sin signo** (máx. 65.535) se desbordó" | La conversión de un número de punto flotante de **64 bits** a un **entero de 16 bits con signo** (máx. 32.767) de la variable *horizontal bias* (BH) lanzó una excepción (Operand Error) no protegida en el SRI. Los dos SRI fallaron igual, y el computador de vuelo interpretó datos de diagnóstico como datos de vuelo. | Informe de la comisión investigadora del Ariane 501 |
| "Cuadrantes de Brian **Merrick**" | Brian **Marick** (*agile testing quadrants*) | Marick, 2003 |

Además:

- La cifra de "más de 370 millones de dólares" se presenta como estimación. Las fuentes varían entre 370 y 500 millones de dólares, según si suman la carga útil (los 4 satélites Cluster).
- La sección cita sus fuentes. La presentación de Gamma no menciona ninguna.

---

## Alcance

Manuel pidió el 2026-12-16 tres cosas:

- llevarlo a una página aparte, como investigación;
- un blog de QA con técnicas ISTQB Foundation;
- un botón **"Blog"** en el hero, junto a Escríbeme, LinkedIn y GitHub (en el recuadro rojo de su captura), que muestre todos los blogs que haya creado.

**Propósito y tono** (Manuel, 2026-12-16): el blog existe para **aportar valor a otros QA y a otros roles**, como desarrollo, producto y equipos completos, y a candidatos que quieran usar estas ideas, sobre todo ahora que se trabaja con IA. Por eso:

- El tono es profesional y respetuoso. No se usan palabras como "simple", "fácil", "obvio" o "tonto", ni ironía ni dramatismo. Ningún fallo se presenta como trivial.
- Cada artículo abre con **"Para quién es"** y cierra con **"Aplicarlo con IA, con criterio"**: cómo usar la IA en esa técnica y qué decide siempre una persona.
- La página `/blog/` abre con una línea de propósito: "Notas de un QA para equipos de software: técnicas ISTQB, casos reales y cómo aplicarlas con IA."
- Una prueba unitaria revisa que los `.md` no contengan esa lista de palabras.

**Dentro:**

1. **El contenido vive en `content/investigacion/*.md`**, con frontmatter: `slug`, `title`, `description`, `date`, `tags`, `aiAssisted` y `sources[]`.
   - Un validador en el build (igual que `validate-profile`) exige todos los campos, al menos una fuente y fechas válidas, y prohíbe slugs repetidos.
   - Agregar un artículo nuevo = agregar un `.md`. El listado y el sitemap se actualizan solos.
   - **Borradores incluidos en este PR, que Manuel debe revisar:**
     - `ariane-5.md`: "Ariane 5, vuelo 501: análisis de una falla de integración de software", con la causa raíz, las lecciones y las técnicas ISTQB. Manuel pidió un título profesional, sin "cuando un simple error".
     - `siete-principios.md`: los 7 principios con ejemplos, verificación y validación, y pruebas estáticas y dinámicas.
     - `niveles-y-defectos.md`: niveles de prueba, la pirámide, confirmación y regresión, y cómo escribir un informe de defectos.
     - `tecnicas-caja-negra.md`: partición de equivalencia (con 2 ejercicios resueltos), valores límite, tablas de decisión, transición de estados y un ejemplo en Playwright.
     - `caja-blanca-y-experiencia.md`: cobertura de sentencias y de ramas con código, predicción de errores, exploratorias con charter y listas de comprobación.
     - `estimacion-y-riesgos.md`: PERT con un ejemplo, métricas y expertos, riesgo = probabilidad × impacto, y los cuadrantes de Marick.
   - Los artículos están escritos con palabras propias, sin copiar el syllabus. Se basan en el material de estudio y la investigación de Manuel, que se extrajo el 2026-12-16 y se mejoró. Por pedido de Manuel, **no se nombran las herramientas usadas ni se enlaza la presentación**: solo se publica el contenido mejorado.
2. **Botón "Blog"** en el hero, después de GitHub:
   - Mismo estilo que LinkedIn y GitHub (borde gris, blanco y negro), con un `<a href="./blog/">` interno y rastreable, no `ExternalLink`.
   - Evento GA `contacto` con `destino: 'blog'`, solo con consentimiento.
   - En móvil cabe en la misma fila o pasa a una segunda fila sin desbordar (E2E a 390 px).
3. **Página `/blog/`**, prerenderada y sin JS obligatorio:
   - Lista **todos** los artículos, del más nuevo al más viejo: título, fecha, descripción, etiquetas y la marca "Asistido con IA".
   - Filtro por etiqueta como **páginas estáticas** `blog/etiqueta-<tag>.html`, que funcionan sin JS y Google puede indexar. Ajuste de la implementación: reemplaza al filtro `?tag=`, que sin JS no puede filtrar.
   - Tiene un enlace de vuelta al portafolio.
4. **Una página por artículo, `/blog/<slug>.html`**, prerenderada:
   - Markdown convertido a HTML con **`marked`** (MIT) y frontmatter leído con **`yaml`** (ISC), ambos con versión exacta y solo en el build: no llegan al navegador. El HTML crudo del markdown se escapa. Así no hay XSS ni recursos externos y se respeta la CSP.
   - Tablas y bloques de código en blanco y negro.
   - Si `aiAssisted` es true, una nota discreta al pie: "Elaborado con apoyo de IA y revisado por el autor". No nombra herramientas, pero mantiene la transparencia de la spec 05.
   - Un bloque "Fuentes" con enlaces oficiales.
   - Navegación: anterior/siguiente y volver al blog.
   - Evento GA `ver_investigacion` con el slug, solo con consentimiento.
5. **SEO y AEO:**
   - `/blog/`: un `Blog` con `blogPost[]`.
   - Cada artículo:
     - `BlogPosting` con `author` = el `Person` de la spec 02, más `datePublished`, `dateModified`, `keywords`, y `citation` (sus fuentes);
     - `BreadcrumbList`, canonical propio, `og:type=article` y una `meta description` propia.
   - El `Person` agrega el blog a `sameAs` o `mainEntityOfPage`.
   - `sitemap.xml`, `llms.txt` y la FAQ ("¿Dónde puedo leer los artículos de Manuel?") incluyen el blog y cada artículo.
6. **Pruebas:**
   - Unitarias, con 100 % de cobertura: el validador de frontmatter, el orden y el filtro del listado, el render del markdown (incluido que el HTML crudo se escape), el botón Blog, la etiqueta de IA y los eventos.
   - E2E (escritorio y móvil):
     - el botón Blog está junto a GitHub y lleva a `/blog/`;
     - el listado muestra los 6 artículos;
     - cada artículo carga sin JS, con su JSON-LD válido;
     - los enlaces de las fuentes tienen `rel="noopener noreferrer"`;
     - no se piden recursos de otros dominios.
   - `@seo-auditor` revisa `/blog/` y cada artículo.

**Fuera:**

- Comentarios en el blog, que traerían datos personales y moderación.
- Incrustar Gamma con un iframe, porque rompe la CSP.
- Copiar el syllabus ISTQB, que tiene derechos de autor.

---

## Datos personales

Ninguno nuevo. Los eventos `ver_investigacion` y `contacto` (destino blog) solo llevan el slug o el destino.

---

## Criterios de aceptación

- [x] No se menciona ningún curso ni certificación ISTQB hasta que Manuel recupere el certificado; esa actualización va en un PR `fix-*` aparte.
- [x] El botón "Blog" está junto a GitHub y lleva a `/blog/`, que lista todos los artículos; cada artículo tiene su propia página.
- [x] El artículo de Ariane muestra el resumen corregido (64 bits → 16 bits con signo), las lecciones, la nota de IA y las fuentes. No se enlaza ni se menciona la presentación de origen.
- [x] JSON-LD válido, el FAQ y `llms.txt` actualizados.
- [x] Blanco y negro, 100 % de cobertura y E2E en verde.

---

## Decisiones de la persona (2026-12-16)

1. **Curso ISTQB:** no se menciona por ahora, ni el curso ni Udemy. Manuel está recuperando el certificado (estaba asociado al correo de una empresa). Cuando lo tenga, se agrega en un PR aparte, con su enlace de verificación.
2. **Nota de IA:** sí. Al pie de cada artículo va "Elaborado con apoyo de IA y revisado por el autor", sin nombrar herramientas.

## Pendiente al implementar

- Verificar cada enlace de las fuentes (informe ESA, syllabus ISTQB v4.0, Marick 2003 e ISO 29119-3). Si alguno no existe, se cambia por la fuente oficial vigente.
