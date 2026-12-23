---
paths:
  - 'src/data/profile.json'
  - 'src/lib/validateProfile.js'
  - 'scripts/validate-profile.js'
---

# El perfil (`src/data/profile.json`)

- Es la **única fuente** del contenido que se ve en el sitio, y también del SEO: JSON-LD, sitemap y `llms.txt` (spec 02). Nada de eso se escribe a mano.
- `validateProfile` corre antes de cada build:
  - un enlace que no sea `https://`, un correo inválido o una skill repetida detienen el build con un mensaje claro;
  - el sitio publicado no se rompe.
- **Spec 14:**
  - cada certificación lleva `type`: `título`, `certificación`, `diplomado` o `curso`. Un curso nunca se presenta como certificación;
  - `languages` lista los idiomas con su nivel real;
  - el CV en PDF (`dist/cv/manuel-mendoza-tapia-cv.pdf`) se genera desde este archivo en cada build: lo que cambie aquí cambia también el CV.
- **Spec 18:** `image` (`certificados/<nombre>.webp`), `width`, `height`, `date`, `code` y `duration` salen del documento real.
  - Los PDF originales **nunca** entran al repo: los de AIEP y UNAB traen el RUT, y el QR de UNAB también.
  - Antes de publicar una imagen se mira completa y se leen sus QR.
- `updatedAt` (`AAAA-MM-DD`) se cambia en cada edición del contenido, porque alimenta el `lastmod` del sitemap.
- **No se inventa nada:** cargos, fechas, empresas, skills, certificaciones ni métricas. Si falta un dato, se le pregunta a Manuel.
- Hechos ya corregidos por Manuel:
  - SonarQube **no** se usó en KI Technologies; ahí hizo accesibilidad, SEO y registro de defectos;
  - la línea "lideré y capacité a 2 analistas" se quitó;
  - su inglés es A2.
- El slug de LinkedIn lleva `-tapia-`: `https://www.linkedin.com/in/manuel-mendoza-tapia-208823455`. El QR de la tarjeta apunta ahí.
