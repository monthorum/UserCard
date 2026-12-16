# Contenido para el repo `monthorum/monthorum.github.io` (spec 02)

GitHub Pages sirve la raíz del dominio `https://monthorum.github.io/` desde el repositorio **`monthorum.github.io`**, no desde UserCard. Los buscadores leen `robots.txt` **solo** en esa raíz, así que va ahí.

1. Crea en GitHub el repositorio público **`monthorum.github.io`**, vacío (sin README).
2. Sube estos dos archivos a su rama `main`:
   - `robots.txt`: permite a todos los buscadores y motores de IA y declara el sitemap del portafolio.
   - `index.html`: una portada mínima que lleva a `/UserCard/`. Tiene `noindex` y un canonical hacia `/UserCard/`, así no compite con el portafolio en los resultados.
3. En *Settings → Pages* del repo nuevo, elige *Deploy from a branch* → `main` / `(root)`.
4. Revisa que https://monthorum.github.io/robots.txt muestre el archivo.
