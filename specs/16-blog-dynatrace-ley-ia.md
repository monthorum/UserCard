# SPEC 16 — Artículo en revisión abierta: Dynatrace, ley de IA y datos personales

> **Estado:** Borrador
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

4. **Índice automático** en los artículos con 8 o más secciones `h2`. Este tiene 21.

5. **Diagramas interactivos**, con el mismo comportamiento de la propuesta: detalle al pasar el cursor, al tocar y con el teclado (foco y Escape); resaltado de pasos y flechas conectados; leyenda que muestra y oculta las líneas; y animación de entrada, sin animar con `prefers-reduced-motion`. Dentro de las reglas del sitio:
   - **Flujos (7):**
     - se pasan de Mermaid a SVG con un script, `npm run blog:diagramas`, que usa Mermaid como dependencia de desarrollo y el Chromium que ya instala Playwright;
     - los SVG se guardan en el repo, en `content/investigacion/dynatrace-ley-ia-chile/diagramas/`, **sin `<style>` ni atributos `style`**, porque la CSP es `style-src 'self'`. Los estilos van a la hoja de estilos del sitio;
     - cada SVG guarda el hash de su bloque Mermaid. Una prueba unitaria falla si el bloque del `.md` cambió y el SVG no se regeneró.
   - **Gráficos de líneas, de dona y línea de tiempo:** los genera el build con código propio (`src/lib/blogCharts.js`), a partir de los datos del artículo. Son deterministas y no necesitan navegador.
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

6. **Una sola fuente para las fechas legales (spec 07).** Una prueba unitaria revisa que cada mención en el artículo de la entrada en vigencia de la Ley 21.719 coincida con `LEY_21719_VIGENCIA` de `src/lib/legal.js`. Si la ley se vuelve a postergar, la prueba falla y obliga a actualizar el artículo.

7. **Pruebas:**
   - **Unitarias:**
     - el validador con los campos nuevos;
     - la exclusión de `llms.txt` con `review: abierta`;
     - el aviso y su versión;
     - el enlace de reporte, con artículo y sección bien codificados en la URL;
     - el generador de gráficos;
     - el hash de los SVG;
     - que cada diagrama tenga los datos de sus detalles.
   - **E2E en escritorio y móvil:**
     - detalle con mouse, teclado y toque, y cierre al tocar fuera y con Escape;
     - leyenda;
     - **cero violaciones de CSP** (evento `securitypolicyviolation`);
     - **sin desborde horizontal en móvil:** `scrollWidth` igual al ancho de la ventana. Ese defecto apareció en la propuesta;
     - el aviso de revisión abierta y los enlaces de reporte.

**Fuera:**

- **La validación por especialistas** (sección 19.8 del artículo). La coordina Manuel con sus revisores. Al cerrarla, un PR `fix-*` cambia `review` a `validada` y decide si el artículo entra en `llms.txt`.
- **Comentarios en el sitio.** Necesitarían un servicio de terceros, y la CSP no lo permite.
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
- **Sí: plazo de 7 días para revisar cada reporte.** Hace creíble la revisión abierta. Si Manuel prefiere otro plazo, se cambia en el texto del aviso.

---

## Criterios de aceptación

- [ ] El artículo se publica en `/blog/dynatrace-ley-ia-chile/` con el aviso de revisión abierta, la versión 1.0, la vigencia y el plazo de 7 días.
- [ ] "Reportar un error" aparece al inicio, al final y en cada sección, y abre el formulario de GitHub con el artículo y la sección ya rellenados.
- [ ] El artículo no aparece en `llms.txt`, pero sí en el sitemap y en el índice del blog.
- [ ] El índice automático lista las 21 secciones.
- [ ] Los 7 flujos, los 2 gráficos de líneas, la dona y la línea de tiempo muestran su detalle con mouse, teclado y toque, en escritorio y en móvil.
- [ ] Cero violaciones de CSP y sin desborde horizontal en móvil.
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
