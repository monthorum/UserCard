# SPEC 16 — Artículo en revisión abierta: Dynatrace, ley de IA y datos personales

> **Estado:** Aprobado (en dos fases) · **Fase 1 implementada** el 2026-12-21 (PR a `qa`); fase 2 pendiente
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-21 ("Apruebo en dos fases")
> **Depende de:** SPEC 08 (blog de investigación), SPEC 02 (SEO/AEO y prerender) y SPEC 07 (datos personales y `src/lib/legal.js`)
> **Fecha:** 2026-12-21
> **Objetivo:** publicar en el blog un análisis propio sobre Dynatrace, el proyecto de ley de IA y la Ley 21.719, como **análisis en revisión abierta**: con versión, aviso de que puede contener errores y una forma pública y trazable de reportarlos con la fuente oficial, para que cualquiera pueda corregirlo. Incluye los diagramas interactivos de la propuesta, dentro de las reglas del sitio.

---

## Por qué existe este spec

El 2026-12-21 Manuel pidió un artículo de investigación sobre lo que significa usar Dynatrace en Chile frente a la ley de IA y la protección de datos. Antes de publicarlo pasó por tres revisiones:

1. **Validación de datos clave** contra fuentes oficiales.
2. **Revisión crítica completa:** cada afirmación legal y técnica se contrastó con fuentes primarias (Diario Oficial, BCN, Cámara, minuta del Ministerio de Ciencia, CMF y documentación de Dynatrace). Se quitaron 5 afirmaciones sin fuente y se corrigieron 5 imprecisiones. El detalle queda en las secciones 18 y 19.7 del artículo.
3. **Avisos para el lector:** las cifras, los escenarios y los casos son datos simulados; el texto no es asesoría legal; y lo hizo una IA, que puede equivocarse.

**Decisión de Manuel (2026-12-21):** publicarlo para recibir opiniones y correcciones, como en Wikipedia, antes de que lo valide un especialista. La condición es que corregir sea fácil y que cada corrección quede registrada.

La propuesta HTML que Manuel revisó en el chat (sin subirla al repo) es la base visual de este spec.

---

## Fases

Manuel aprobó la spec en dos fases, para publicar antes:

- **Fase 1, publicación:** puntos 1 a 5, 7, 8 y 9 del alcance. El artículo sale con insignias y enlaces a cada fuente, pero sin el desplegable de cita textual.
- **Fase 2, citas verificadas:** el punto 6 (cita textual en APA, enlace directo al texto y workflow de verificación). Se implementa en una rama `spec-16-fase-2` después de publicar la fase 1. Mientras tanto, el aviso de revisión abierta dice que las citas textuales están en preparación.

Cada fase tiene su PR a `qa`. El texto del artículo es el de la propuesta revisada del 2026-12-21. Incluye lo que se agregó después de escribir la spec: la minuta del Ministerio baja a fuente secundaria por la observación del dominio (minctci.gob.cl), y la sección 19.7 suma los puntos en contra del análisis con IA.

## Alcance

**Dentro:**

1. **El artículo**, en `content/investigacion/dynatrace-ley-ia-chile.md`, con el texto de la versión revisada el 2026-12-21.
   - **Frontmatter:** `slug: dynatrace-ley-ia-chile`, `date: 2026-12-21`, `aiAssisted: true` y, en `sources[]`, las fuentes oficiales citadas.
   - **Reglas del blog (spec 08):** abre con "Para quién es" y cierra con "Aplicarlo con IA, con criterio", que resume las secciones 19.7 y 19.8. No usa las palabras prohibidas.
   - **Fuera del texto publicable:** la caja interna "Revisión de esta propuesta" y el aviso "Propuesta de diseño".
   - **Se mantienen:** las insignias (oficial, secundaria, no verificada y corregida), el aviso de datos simulados, el aviso legal y la fecha de vigencia.

2. **Revisión abierta: campos nuevos y opcionales en el frontmatter.**
   - `version`, por ejemplo `'1.0'`.
   - `updated`: fecha de la última corrección.
   - `review`: `abierta` o `validada`.
   - **El validador exige:** formato `N.N` para `version`; que `updated` no sea anterior a `date`; y que `review` sea uno de los dos valores.
   - **Con `review: abierta`:**
     - un aviso al inicio: "Análisis en revisión abierta · v1.0 · vigente al 21-12-2026. Puede contener errores. Si encuentras uno, repórtalo con la fuente oficial. Reviso cada reporte en un plazo de 7 días";
     - el JSON-LD usa `updated` como `dateModified`;
     - el artículo **no entra en `llms.txt`**, pero sigue en el sitemap y en el índice del blog.

3. **"Reportar un error"**, al inicio, al final y como un enlace discreto en cada sección (`h2`).
   - **Lleva a un formulario de issue en GitHub:** `.github/ISSUE_TEMPLATE/correccion-blog.yml`, con la etiqueta `correccion-blog`.
   - **Campos del formulario:**
     - artículo y sección, que llegan rellenados desde el enlace;
     - la afirmación cuestionada;
     - la fuente oficial que la contradice (URL, obligatoria);
     - la corrección propuesta;
     - una casilla obligatoria: "No incluyo datos personales de terceros".
   - **Para quien no tiene cuenta de GitHub:** el aviso también remite al contacto que ya tiene el sitio.
   - **Cada corrección aceptada:**
     - sube la versión;
     - actualiza `updated`;
     - agrega una fila en el registro de cambios del artículo (sección 18), con la fecha y el número del issue, sin nombres.

4. **Índice automático** en los artículos con 8 o más secciones `h2`. Este tiene 22, con la de preguntas frecuentes.

5. **Diagramas interactivos**, con el mismo comportamiento de la propuesta: detalle al pasar el cursor, al tocar y con el teclado (foco y Escape); resaltado de pasos y flechas conectados; leyenda que muestra y oculta las líneas; y animación de entrada, sin animar con `prefers-reduced-motion`. Dentro de las reglas del sitio:
   - **Flujos (7):**
     - se pasan de Mermaid a SVG con un script, `npm run blog:diagramas`, que usa Mermaid como dependencia de desarrollo y el Chromium que ya instala Playwright;
     - los SVG se guardan en el repo, en `content/investigacion/dynatrace-ley-ia-chile/diagramas/`, **sin `<style>` ni atributos `style`**, porque la CSP es `style-src 'self'`. Los estilos van a la hoja de estilos del sitio;
     - cada SVG guarda el hash de su bloque Mermaid. Una prueba unitaria falla si el bloque del `.md` cambió y el SVG no se regeneró.
   - **Gráficos de líneas, de dona y línea de tiempo:** los genera el build con código propio (`src/lib/blogFigures.js`, que también arma las figuras de los diagramas), a partir de los datos del artículo. Son deterministas y no necesitan navegador.
   - **Datos de cada detalle:** en `content/investigacion/dynatrace-ley-ia-chile/detalles.json`. Todo sale de las tablas del mismo artículo. El validador exige que cada elemento interactivo tenga sus datos.
   - **JavaScript:**
     - un módulo `src/lib/blogInteractive.js`, servido como archivo del mismo sitio, sin scripts en línea;
     - se carga solo en los artículos con diagramas;
     - tiene 100 % de cobertura en Vitest (jsdom) y pruebas E2E.
   - **Colores de acento: una excepción a la regla de blanco y negro**, decidida por Manuel en el chat el 2026-12-21 ("dejar los colores" y "verde igual"):
     - **dos colores de acento, y solo en los diagramas y las insignias del blog:**
       - **rojo (`#e5484d`)** para lo crítico o incorrecto: la línea del escenario crítico, el flujo incorrecto y la marca "Hoy";
       - **verde (`#3fb950`)** para lo bueno o correcto: la línea del escenario bueno, el flujo correcto y la insignia "Oficial";
     - **el color nunca va solo, porque rojo y verde son el par que más confunde el daltonismo:**
       - el rojo siempre lleva trazo segmentado y el verde, trazo continuo;
       - las insignias llevan su texto ("Oficial", "Corregido") además del color;
       - así todo se distingue también sin ver colores o impreso en blanco y negro;
     - el escenario medio va punteado en gris, y las demás insignias siguen en gris;
     - los estilos viven en un archivo propio (`src/styles/blog-diagramas.css`);
     - **`tests/unit/blackAndWhite.test.js` se amplía, no se desactiva.** El resto del sitio sigue revisado solo en grises. El archivo del blog solo puede tener grises y esos dos colores; cualquier otro hace fallar la prueba;
     - **`CLAUDE.md` documenta la excepción**, para que la regla siga clara: blanco y negro en todo el sitio, salvo el rojo y el verde de los diagramas del blog.

6. **(Fase 2) Cita textual, formato APA y enlace directo al texto** (pedido por Manuel el 2026-12-21). Cada afirmación con insignia "Oficial" o "Secundaria" lleva:
   - **cita en el texto, en APA 7**, junto a la afirmación. Por ejemplo: (Ministerio de Ciencia, 2026) o (Ley N.º 21.719, 2024, art. 11);
   - **un desplegable "Ver cita"** (`<details>`, que funciona sin JavaScript y queda en el HTML para buscadores) con:
     - el **texto citado, entre comillas y tal como aparece** en la fuente;
     - la **ubicación exacta**: artículo, página o sección;
     - la **referencia APA completa**;
     - **"Ir al texto"**: un enlace que lleva al pasaje exacto. En páginas web usa un fragmento de texto (`#:~:text=`), que el navegador resalta. En PDF usa `#page=N`. Si el navegador no admite fragmentos de texto, el enlace abre la página igual.
   - **Límite de cada cita: fragmentos breves, de hasta 15 palabras, y una sola cita textual por fuente.**
     - El artículo 71 B de la Ley 17.336 permite incluir fragmentos breves de una obra a título de cita, con fines de crítica, ilustración, enseñanza e investigación, siempre que se mencione su fuente, título y autor.
     - Las demás afirmaciones que salen de una fuente ya citada llevan su ubicación exacta y su enlace "Ir al texto", sin repetir texto.
   - **Referencias (sección 21) en APA 7:**
     - orden alfabético y sangría francesa;
     - con "Recuperado el … de" en las páginas que cambian, como fichas de tramitación, precios y documentación;
     - las leyes, con su número, título oficial, fecha y Diario Oficial.
   - **Datos:**
     - las fuentes, con sus campos APA (autor, fecha, título, sitio, URL y fecha de consulta), en el frontmatter `sources[]`;
     - las citas, en `content/investigacion/dynatrace-ley-ia-chile/citas.json` (id, fuente, texto, ubicación y enlace);
     - el `.md` marca cada afirmación con el id de su cita.
   - **Verificación de cada cita textual** (nunca de memoria):
     - **en el build, sin red:** cada insignia "Oficial" o "Secundaria" tiene su cita; ninguna cita pasa de 15 palabras; hay una sola cita textual por fuente; y el formato APA de cada tipo de fuente (ley, minuta, página web y documentación) coincide con su caso de prueba;
     - **con red, en un workflow aparte** (`.github/workflows/citas.yml`): un script (`npm run blog:verificar-citas`) descarga cada fuente (HTML o PDF), normaliza los espacios y comprueba que el texto citado aparece tal cual y que cada enlace responde;
     - además registra la cadena de redirecciones de cada fuente oficial. Avisa si el dominio final no es el que publica gob.cl ni el del Congreso o el Diario Oficial. Es el caso de la minuta del MinCTCI: gob.cl publica minciencia.gob.cl, que redirige a minctci.gob.cl;
     - corre en cada PR que toque el artículo y cada semana. Si una fuente cambia o desaparece, abre un issue con la etiqueta `cita-rota`;
     - no es un check obligatorio de `qa`, porque depende de sitios de terceros y eso volvería inestable el CI;
     - **publicar exige ese workflow en verde.**

7. **SEO y AEO técnico** (spec 02 y `.claude/rules/seo.md`). Todo sale en el HTML prerenderizado, sin depender de JavaScript, porque los rastreadores de IA no lo ejecutan.
   - **Título y descripción:**
     - `title` de hasta 60 caracteres, con la consulta principal al inicio. Por ejemplo: "Dynatrace en Chile: ley de IA y Ley 21.719 para QA";
     - `description` de 120 a 160 caracteres, que responda qué encontrará el lector;
     - un solo `h1`, y jerarquía `h2`/`h3` sin saltos;
     - las pruebas unitarias revisan los largos.
   - **Respuesta primero (AEO):**
     - cada sección `h2` abre con una o dos frases que responden su pregunta de forma directa, con fecha y norma explícitas;
     - el resumen ejecutivo queda al inicio.
   - **Preguntas frecuentes visibles**, en una sección "Preguntas frecuentes" antes de las referencias:
     - 6 preguntas reales sobre el tema. Por ejemplo: "¿La ley de IA de Chile prohíbe usar Dynatrace?", "¿Desde cuándo rige la Ley 21.719?", "¿Qué plazo hay para responder una solicitud de acceso?" y "¿Sensitive Data Center cubre todos los datos?";
     - cada respuesta empieza con la respuesta directa en una frase, tiene de 40 a 60 palabras y cita su fuente;
     - las mismas preguntas van en el JSON-LD `FAQPage`. Una prueba exige que cada pregunta y respuesta del JSON-LD esté también visible en la página, porque Google no acepta datos marcados que el lector no ve.
   - **JSON-LD (`@graph`):**
     - `BlogPosting` con `dateModified` igual a `updated`, `version`, `inLanguage: es-CL`, `isAccessibleForFree`, `wordCount`, `citation` con las fuentes y `author` con `sameAs` a LinkedIn y GitHub (desde `profile.json`);
     - `about`, con las normas como `Legislation`: Ley 21.719 y Ley 21.663, con `legislationIdentifier`, `legislationDate` y `legislationJurisdiction: CL`. Las fechas salen de `src/lib/legal.js`;
     - `mentions` con Dynatrace como `SoftwareApplication`;
     - `FAQPage` y `BreadcrumbList`.
   - **Etiquetas `head`:**
     - `canonical` absoluto;
     - Open Graph con `article:published_time`, `article:modified_time` y `article:tag`;
     - `robots: index, follow, max-image-preview:large`.
   - **Imagen para compartir propia:** `og.png` de 1200 × 630, con el título del artículo, en el estilo del sitio. La genera una vez el script `npm run blog:og` (usa el Chromium de Playwright, como `blog:diagramas`) y queda en `public/blog/<slug>/og.png`; el build no abre un navegador.
   - **Enlaces internos:**
     - a la línea de tiempo de la protección de datos (`/proteccion-de-datos/linea-de-tiempo/`, spec 10), donde el artículo menciona la Ley 21.719;
     - a la política de privacidad, donde habla de derechos;
     - a otro artículo del blog relacionado con riesgos (`estimacion-y-riesgos`);
     - y desde esos artículos y desde el índice del blog de vuelta a este.
   - **Sitemap:** `lastmod` igual a `updated`, para que los buscadores vean cada corrección.
   - **Rendimiento (Core Web Vitals):**
     - los SVG llevan `viewBox`, ancho y alto, para que no muevan la página al cargar (CLS);
     - el módulo de los diagramas se carga con `type="module"`, solo en este artículo, y no bloquea el primer pintado;
     - una prueba fija un tope al peso del HTML del artículo. Si los diagramas lo inflan, se optimizan los SVG.
   - **Accesibilidad, que también cuenta para el SEO:** cada diagrama tiene `figcaption` y un texto alternativo. Los gráficos llevan `title` y `desc` con sus datos.
   - **Revisión con `@seo-auditor`** sobre el build, antes del PR: meta, canonical, JSON-LD, sitemap y `llms.txt`.

8. **Una sola fuente para las fechas legales (spec 07).** Una prueba unitaria revisa que cada mención en el artículo de la entrada en vigencia de la Ley 21.719 coincida con `LEY_21719_VIGENCIA` de `src/lib/legal.js`. Si la ley se vuelve a postergar, la prueba falla y obliga a actualizar el artículo.

9. **Pruebas:**
   - **Unitarias:**
     - el validador con los campos nuevos;
     - la exclusión de `llms.txt` con `review: abierta`;
     - el aviso y su versión;
     - el enlace de reporte, con artículo y sección bien codificados en la URL;
     - el generador de gráficos;
     - el hash de los SVG;
     - que cada diagrama tenga los datos de sus detalles.
     - SEO: largos del título y la descripción, un solo `h1`, JSON-LD válido con los tipos y campos de este spec, cada pregunta del `FAQPage` visible en la página, `lastmod` igual a `updated` y el tope de peso del HTML.
   - **E2E en escritorio y móvil:**
     - detalle con mouse, teclado y toque, y cierre al tocar fuera y con Escape;
     - leyenda;
     - **cero violaciones de CSP** (evento `securitypolicyviolation`);
     - **sin desborde horizontal en móvil:** `scrollWidth` igual al ancho de la ventana. Ese defecto apareció en la propuesta;
     - el aviso de revisión abierta y los enlaces de reporte.

**Fuera:**

- **La validación por especialistas** (sección 19.8 del artículo). La coordina Manuel con sus revisores. Al cerrarla, un PR `fix-*` cambia `review` a `validada` y decide si el artículo entra en `llms.txt`.
- **Comentarios en el sitio.** Necesitarían un servicio de terceros, y la CSP no lo permite.
- **Search Console y el `robots.txt` de la raíz del dominio.** Son tareas pendientes de Manuel (repo `monthorum.github.io`). Sin ellas el artículo se indexa igual, pero más lento y sin medición.
- **Un evento de Analytics para los clics en "Reportar un error".** Sería un dato nuevo, que no hace falta para corregir.
- Cambios en los otros artículos, salvo el índice automático, si llegan a 8 secciones.

---

## Decisiones

- **Sí: issues de GitHub para los reportes.** Son públicos y trazables, como el historial de Wikipedia, y no exponen un correo en el artículo. Como exigen cuenta de GitHub, el contacto del sitio queda como alternativa.
- **Sí: indexable, pero fuera de `llms.txt` mientras esté en revisión abierta.** El objetivo es recibir opiniones, así que debe poder encontrarse. Sacarlo de `llms.txt` es una señal para que los modelos de IA no lo tomen como fuente validada. La página sigue siendo pública y cualquier rastreador puede leerla: es una mitigación, no un bloqueo.
- **Sí: SVG generados y guardados en el repo, con hash.**
  - Mermaid desde un CDN rompe la CSP.
  - Generarlos en cada build sumaría un navegador al build y a CI.
  - Con el hash, CI detecta cualquier SVG desactualizado.
- **Sí: rojo y verde como acentos en los diagramas del blog** (Manuel, 2026-12-21). Es una excepción acotada a su propia regla. Solo cubre los diagramas y las insignias del blog, siempre va acompañada de una señal que no es color (trazo o texto) y queda vigilada por la prueba de colores, que admite solo esos dos tonos.
- **No: la caja de revisión interna en el artículo.** El lector ve el resultado en el registro de validación (sección 18) y en los errores de la IA (sección 19.7).
- **Sí: citas breves y una sola cita textual por fuente.** Copiar pasajes largos de terceros arriesga infringir derechos de autor, aunque se citen. Con la ubicación exacta y el enlace directo, el lector llega al texto completo en un clic.
- **Sí: verificar las citas contra la fuente, con un script.** Una cita textual mal copiada es peor que ninguna. La IA no puede garantizar que una cita sea exacta, y por eso cada una se compara con el documento original.
- **Sí: `FAQPage` aunque Google ya casi no muestre ese resultado enriquecido.** Sirve para los motores de respuesta (AEO), que lo leen como preguntas y respuestas listas para citar. Solo vale si las preguntas también se ven en la página.
- **No: `ClaimReview`.** Es para verificar afirmaciones de otros, y aquí el análisis es propio.
- **AEO frente a `llms.txt`:** mientras esté en revisión abierta, el artículo apuesta al AEO por la propia página (respuesta primero, preguntas frecuentes y JSON-LD), no por `llms.txt`. Al validarlo entra también ahí.
- **Sí: plazo de 7 días para revisar cada reporte.** Hace creíble la revisión abierta. Si Manuel prefiere otro plazo, se cambia en el texto del aviso.

---

## Criterios de aceptación

Los criterios de citas textuales, referencias APA y workflow de citas son de la fase 2. Los demás cierran la fase 1.

- [ ] El artículo se publica en `/blog/dynatrace-ley-ia-chile/` con el aviso de revisión abierta, la versión 1.0, la vigencia y el plazo de 7 días.
- [ ] "Reportar un error" aparece al inicio, al final y en cada sección, y abre el formulario de GitHub con el artículo y la sección ya rellenados.
- [ ] El artículo no aparece en `llms.txt`, pero sí en el sitemap y en el índice del blog.
- [ ] El índice automático lista las 22 secciones.
- [ ] Los 7 flujos, los 2 gráficos de líneas, la dona y la línea de tiempo muestran su detalle con mouse, teclado y toque, en escritorio y en móvil.
- [ ] Cero violaciones de CSP y sin desborde horizontal en móvil.
- [ ] El `title` tiene hasta 60 caracteres, la `description` de 120 a 160, y hay un solo `h1`.
- [ ] El JSON-LD trae `BlogPosting` (con `dateModified`, `version` y `citation`), `Legislation`, `SoftwareApplication`, `FAQPage` y `BreadcrumbList`, y cada pregunta del `FAQPage` se ve en la página.
- [ ] La imagen para compartir es propia, de 1200 × 630.
- [ ] El sitemap trae `lastmod` igual a `updated`.
- [ ] Hay enlaces internos de ida y vuelta con la línea de tiempo, la privacidad y el artículo de riesgos.
- [ ] `@seo-auditor` no deja hallazgos abiertos.
- [ ] Cada insignia "Oficial" o "Secundaria" tiene cita en el texto en APA, un desplegable con el texto citado, su ubicación y "Ir al texto".
- [ ] Ninguna cita pasa de 15 palabras, y hay una sola cita textual por fuente.
- [ ] Las referencias están en APA 7, en orden alfabético.
- [ ] El workflow de citas está en verde: cada texto citado aparece tal cual en su fuente, y cada enlace responde.
- [ ] `blackAndWhite.test.js` en verde: grises en todo el sitio y, en el blog, solo grises más el rojo `#e5484d` y el verde `#3fb950`.
- [ ] Lo rojo lleva trazo segmentado, lo verde trazo continuo, y cada insignia su texto.
- [ ] Si un bloque Mermaid cambia sin regenerar su SVG, una prueba falla.
- [ ] Si `LEY_21719_VIGENCIA` cambia, la prueba de fechas legales del artículo falla.
- [ ] Lint sin advertencias, Vitest al 100 % y Playwright en verde.

---

## Datos personales

**Ninguno nuevo en el sitio.** No hay eventos nuevos de Analytics ni formularios propios.

El enlace "Reportar un error" lleva a GitHub, un sitio de terceros con su propia política de privacidad. El formulario pide no incluir datos personales de terceros. En el registro de cambios, las correcciones se citan por el número del issue, nunca por nombre.

`docs/gobernanza-datos.md` y `src/lib/privacy.js` no cambian.

---

## Riesgos

- **El contenido legal puede quedar desactualizado.** El proyecto de ley tiene urgencia de discusión inmediata. Lo mitigan la fecha de vigencia visible, la prueba de fechas legales y los reportes.
- **Mermaid como dependencia de desarrollo** puede generar alertas en `npm audit`. Si aparece una alerta sin arreglo, se fija la versión o se ejecuta el script con `npx`, sin dejarla en `package.json`.
- **Nadie reporta errores.** Por eso la revisión por especialistas de la sección 19.8 sigue pendiente aunque el artículo esté publicado.

## Cambios durante la implementación

- **2026-12-21, fase 1.** Dos ajustes de forma, sin cambiar el alcance:
  - los gráficos viven en `src/lib/blogFigures.js` (no `blogCharts.js`), porque el mismo módulo arma las figuras de los diagramas;
  - **ficha del documento** (pedido por Manuel en el chat el 2026-12-21: "agregarle una versión al blog o documento" y "agrega el autor"): bajo el aviso, una ficha con autor (nombre, cargo, LinkedIn y GitHub desde `profile.json`), versión, fechas, estado, cómo citar en APA e historial de versiones (campo `changes` del frontmatter, validado: la primera entrada debe ser la versión actual). El `author` del JSON-LD suma `jobTitle` y `sameAs`;
  - la imagen para compartir la genera `npm run blog:og` y se versiona, igual que los SVG de los diagramas: generarla en el build obligaría a abrir un navegador en cada build.
