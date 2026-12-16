# Google Search Console (spec 02)

El portafolio está en `https://monthorum.github.io/UserCard/`. Como `github.io` no es tu dominio, la propiedad es de **prefijo de URL** (no de dominio).

1. Entra a https://search.google.com/search-console con la **misma cuenta de Google** que usaste en Google Analytics.
2. *Agregar propiedad* → **Prefijo de la URL** → `https://monthorum.github.io/UserCard/` → *Continuar*.
3. Verificación:
   - **Con Google Analytics** (cuando la spec 03 esté publicada): elige *Google Analytics* → *Verificar*. Usa la etiqueta GA4 que ya carga el sitio.
   - **Si no funciona**, elige *Etiqueta HTML*. Copia solo el valor de `content="…"` y pásaselo a Claude, que lo agrega como `<meta name="google-site-verification">` en una rama que va por `qa`.
4. En *Sitemaps*, envía `sitemap.xml`. Debe quedar en "Correcto".
5. En *Inspección de URLs*, pega `https://monthorum.github.io/UserCard/` → *Solicitar indexación*.

**Para comprobar el SEO:**

- **Datos estructurados:** https://search.google.com/test/rich-results con la URL del portafolio. Debe reconocer `ProfilePage`, `Person` y `FAQPage`.
- **Imagen para compartir:** pega el enlace en LinkedIn o WhatsApp. Debe aparecer `og.png` (1200 × 630).
- **Sin JavaScript:** `curl -s https://monthorum.github.io/UserCard/ | grep -c "Playwright"` debe dar más de 0.

La imagen `public/og.png` se generó una vez desde el sitio con Playwright: una captura de la tarjeta, más el nombre y el cargo. Si cambia el diseño de la tarjeta, se vuelve a generar.
