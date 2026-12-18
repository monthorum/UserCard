# SPEC 10 — Línea de tiempo de la protección de datos y rutas limpias para el blog

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-17 (respuestas con alternativas, después de ver el mockup)
> **Depende de:** SPEC 02 (SEO/AEO y prerender), SPEC 07 (privacidad y `legal.js`) y SPEC 08 (blog)
> **Fecha:** 2026-12-17
> **Objetivo:**
> 1. Publicar una página propia, `/proteccion-de-datos/linea-de-tiempo/`, que explique con tarjetas cómo cambió la protección de datos personales en Chile, desde la Ley 19.628 (1999) hasta el último plazo de la Ley 21.719 (2028). Cada hito cita su texto en la Biblioteca del Congreso Nacional (BCN).
> 2. Darle al blog y a la página de privacidad rutas limpias (`/blog/ariane-5/` en vez de `/blog/ariane-5.html`, `/privacidad/` en vez de `/privacidad.html`), sin perder lo que Google ya indexó.

---

## Por qué existe este spec

El 2026-12-17 Manuel subió los textos oficiales de la BCN de las leyes 19.628 (versión vigente y versión diferida), 21.719, 21.855 y 21.504, y pidió:

- un diagrama interactivo con tarjetas, en forma de línea de tiempo, desde la promulgación hasta la última ley;
- que antes se revise si puede desinformar más de lo que aclara;
- que el diagrama sea una página con su propia ruta y buen SEO;
- que los artículos del blog tengan sus propias rutas, para posicionar mejor.

En el chat se aprobó un prototipo en blanco y negro con 10 hitos.

---

## Riesgos de desinformar y cómo se evitan

| Riesgo | Medida |
|---|---|
| Mezclar promulgación, publicación y vigencia | Cada tarjeta dice qué tipo de fecha es. La Ley 21.719, por ejemplo, se promulgó el 25-nov-2024, se publicó el 13-dic-2024 y rige desde el 15-oct-2027 |
| Mostrar un plazo como si ya se hubiera cumplido | Los hitos son `hecho` o `plazo` y tienen un estilo distinto. Un plazo que ya pasó se muestra como "plazo vencido: cumplimiento no verificado", nunca como "cumplido" |
| Fechas que cambian, como la postergación de la Ley 21.855 | Las fechas salen de `legal.js`. Una prueba falla si la vigencia de la timeline no es igual a `LEY_21719_VIGENCIA` o si el fin de la versión vigente no es el día anterior |
| Un "hoy" desactualizado | La página es HTML estático, así que no dice "hoy": dice "Situación al <fecha del build>" y "Fechas verificadas contra la BCN el <fecha>" |
| Resumir es interpretar | Cada tarjeta lleva "Resumen no oficial", el enlace al texto en la BCN y la frase "No es asesoría legal". Los resúmenes usan palabras propias; no se copian artículos completos |
| Hitos sin fuente | Solo entran hitos que aparecen en los PDF de la BCN. La Ley 20.575, la reforma constitucional de 2018 y la dictación de los reglamentos quedan fuera hasta tener su texto |

**Licencia de la BCN:** el contenido de la BCN tiene licencia CC BY-SA 3.0 Chile. La página dice "Fuente: Biblioteca del Congreso Nacional de Chile" y enlaza cada norma.

---

## Alcance

**Dentro:**

### A. Página `/proteccion-de-datos/linea-de-tiempo/`

1. **Datos** en `src/lib/legal.js`: un `TIMELINE` con:
   - `id`, `fecha` (ISO) o `desde`/`hasta` (rango);
   - `estado`: `hecho` o `plazo`;
   - `tipo`: Promulgación y publicación, Entrada en vigencia o Plazo legal;
   - `titulo`, `resumen`, `paraTi` (qué significa para quien visita el sitio);
   - `norma`, el id de `LAWS`, más el artículo citado.

   Se agrega también `TIMELINE_VERIFIED_AT = '2026-12-17'`.
2. **Hitos iniciales**, tomados de los PDF de la BCN:
   - 18 y 28-ago-1999: promulgación y publicación de la Ley 19.628.
   - 4 y 10-nov-2022: Ley 21.504.
   - 9-may-2023: rige la Ley 21.504 y empieza la versión vigente de la Ley 19.628.
   - 25-nov y 13-dic-2024: Ley 21.719.
   - 19 y 23-nov-2026: Ley 21.855, que fija la vigencia en el 15-oct-2027.
   - A más tardar el 15-ene-2027: designación del Consejo de la Agencia (art. 4° transitorio). Es un plazo.
   - 16-ago a 14-oct-2027: el Registro Civil elimina el registro de bancos de datos (art. 3° transitorio). Es un plazo.
   - 14-oct-2027: termina la versión vigente de la Ley 19.628.
   - 15-oct-2027: rige la Ley 21.719.
   - Hasta el 15-oct-2028: amonestación por escrito para empresas de menor tamaño (art. 6° transitorio). Es un plazo.
3. **HTML generado en el build**, sin JavaScript:
   - cada hito es un `<details>` con su `<summary>`;
   - funciona con teclado y lector de pantalla y se lee con JavaScript apagado;
   - cumple la CSP `default-src 'self'` sin cambios;
   - estilo en blanco y negro: punto lleno para un `hecho`, punto punteado para un `plazo` y una marca para "situación al <fecha del build>".
4. **SEO:**
   - título "Línea de tiempo de la protección de datos personales en Chile (1999–2028)";
   - meta description, canonical y Open Graph;
   - JSON-LD `Article` con `citation` a cada norma, `ItemList` de hitos y `BreadcrumbList`;
   - entrada en `sitemap.xml` y en `llms.txt`.
5. **Enlaces a la página:**
   - desde `privacidad.html`, en la sección "Si visitas desde Chile";
   - desde el índice del blog;
   - desde el pie de las páginas estáticas.

### B. Rutas limpias en el blog

1. **Rutas nuevas:**
   - `blog/<slug>/index.html` en lugar de `blog/<slug>.html`;
   - `blog/etiqueta/<tag>/index.html` en lugar de `blog/etiqueta-<tag>.html`.

   `postPath` y `tagPath` cambian, igual que todos los enlaces internos: anterior y siguiente, etiquetas, migas de pan, JSON-LD, sitemap y `llms.txt`.
2. **Redirecciones desde las URL antiguas:** GitHub Pages no permite redirecciones 301, así que cada URL antigua queda como una página mínima con:
   - `<meta http-equiv="refresh" content="0; url=…">`, que Google trata como una redirección permanente;
   - `<link rel="canonical">` hacia la URL nueva;
   - un enlace visible "Este artículo se movió a …".

   Esas páginas no entran en el sitemap.
3. `privacidad.html` pasa a `/privacidad/` (decisión 2), con la misma página de redirección. El banner, el pie, el monitoreo y la documentación pasan a la ruta nueva.
4. Las páginas de etiqueta llevan `noindex, follow` y no entran en el sitemap (decisión 1).

### C. Pruebas

- **Vitest, 100 %:**
  - forma de cada hito y que cada `norma` exista en `LAWS`;
  - coherencia de las fechas con `LEY_21719_VIGENCIA`;
  - etiqueta "plazo vencido: cumplimiento no verificado" según la fecha del build;
  - HTML sin `<script>`;
  - rutas nuevas y páginas de redirección;
  - sitemap con solo las URL nuevas.
- **Playwright, escritorio y móvil:**
  - abrir y cerrar tarjetas con clic y con teclado;
  - una URL antigua del blog llega a la nueva;
  - un recorrido de enlaces internos en `dist/` sin ningún 404;
  - la página se lee con JavaScript apagado.
- `scripts/legal-check.js` revisa también los enlaces de la BCN que usa la timeline.

**Fuera:**

- Animaciones y bibliotecas de gráficos.
- Hitos sin texto de la BCN.
- Interpretar cómo se aplica la ley a terceros.

---

## Datos personales

**Ninguno nuevo.**

- La línea de tiempo es HTML estático: no tiene formularios ni scripts, y no dispara eventos de analítica.
- Las páginas nuevas se rigen por el mismo consentimiento de la spec 03, sin cambios.
- No cambian `docs/gobernanza-datos.md` ni el texto del aviso. Solo se suma un enlace desde `privacidad.html`.
- Las fechas y normas siguen viviendo solo en `src/lib/legal.js`.

---

## Decisiones de Manuel (2026-12-17)

1. **Páginas de etiqueta:** `noindex, follow` por ahora. Son listas cortas que repiten los resúmenes, y Google sigue igual sus enlaces.
2. **Ruta de privacidad:** pasa a `/privacidad/`, con redirección desde `privacidad.html`. La redirección por `meta refresh` no conserva el `#ancla` de la URL antigua: quien llegue desde `privacidad.html#derechos` ve la página desde arriba.
3. **Ruta de la línea de tiempo:** `/proteccion-de-datos/linea-de-tiempo/`. Deja espacio para más páginas del tema.

**Ajuste al implementar:** los hitos tienen tres estados en vez de dos:
- `hecho`;
- `fecha`: una fecha que fija la ley, como la vigencia del 15-oct-2027. Pasa a mostrarse como `hecho` cuando llega el día;
- `plazo`: una acción que alguien debe cumplir. Cuando pasa la fecha se muestra "plazo vencido: cumplimiento no verificado".

---

## Criterios de aceptación

- [x] `/proteccion-de-datos/linea-de-tiempo/` muestra los 10 hitos, cada uno con el tipo de fecha, el resumen, "Para ti en este sitio", el enlace a la BCN y "Resumen no oficial".
- [x] Ningún plazo aparece como cumplido. Los vencidos dicen "cumplimiento no verificado".
- [x] Cambiar `LEY_21719_VIGENCIA` sin cambiar la timeline hace fallar una prueba.
- [x] La página se lee con JavaScript apagado y no agrega ningún `<script>`.
- [x] Los 6 artículos, las etiquetas y la privacidad responden en sus rutas nuevas, y las URL antiguas llegan a las nuevas.
- [x] `sitemap.xml` y `llms.txt` tienen solo URL nuevas e incluyen `/proteccion-de-datos/linea-de-tiempo/`.
- [x] El recorrido de enlaces internos no encuentra ningún 404.
- [x] Lint, Vitest al 100 % y Playwright en verde.
