---
paths:
  - "index.html"
  - "scripts/prerender*.js"
  - "scripts/seo/**"
  - "src/lib/seo/**"
  - "public/robots.txt"
  - "public/llms.txt"
---

# SEO y AEO (spec 02)

- **URL canónica:** `https://monthorum.github.io/UserCard/`. Las URL con `?utm_*`, `?cinta=` o `?debug=` apuntan a ella con `rel=canonical`.
- **El HTML publicado trae el perfil completo** (prerender en el build). Los rastreadores de IA no ejecutan JavaScript: si algo solo aparece con React, para ellos no existe.
- JSON-LD (`ProfilePage`, `Person`, `WebSite`, `FAQPage`), `sitemap.xml` y `llms.txt` se **generan desde `profile.json`**. Las respuestas de la sección de preguntas frecuentes también salen de ahí: cada una empieza con la respuesta directa en una frase.
- **`robots.txt` válido solo hay uno**, en la raíz del dominio: el repo `monthorum/monthorum.github.io`. El de `/UserCard/` es solo de referencia.
- Search Console es una propiedad de prefijo de URL. Se verifica con la etiqueta de GA4 de la misma cuenta.
- Ningún cambio de SEO puede sumar recursos de otros dominios ni romper la CSP.
