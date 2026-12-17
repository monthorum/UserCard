# UserCard · Tarjeta 3D de Manuel Mendoza Tapia

Credencial 3D con física (se arrastra con el mouse o el dedo) y portafolio de QA Automation: skills, proyectos, experiencia y certificaciones.

**Sitio:** https://monthorum.github.io/UserCard/

## Actualizar mis datos

Todo el contenido está en **`src/data/profile.json`**. Para sumar una skill, un proyecto o una certificación:

1. Edita `src/data/profile.json` (desde GitHub: abre el archivo y toca el lápiz ✏️).
2. Cambia `updatedAt` a la fecha de hoy (`AAAA-MM-DD`).
3. Guarda con **Commit changes** en una rama nueva desde `qa` y abre el PR hacia `qa` (ver "Cómo se pide un cambio").

GitHub Actions valida el archivo, corre todas las pruebas y publica el sitio en unos 3 minutos. Si algo está mal escrito (un enlace que no es `https://`, un correo inválido, una skill repetida), el despliegue se detiene y el error dice exactamente qué corregir. El sitio publicado no se rompe.

## Cómo se pide un cambio (flujo como arcade-vault)

1. **Spec:** cada cambio nace como `specs/NN-slug.md` en estado `Borrador` (con `/spec` en Claude Code). No se programa nada todavía.
2. **Aprobación:** Manuel cambia el estado a `Aprobado`, o se lo pide a Claude en el chat. Claude nunca aprueba por su cuenta.
3. **Implementación:** `/spec-impl NN-slug` trabaja en la rama `spec-NN-slug`, que sale de `qa`, y abre el PR hacia `qa`. Las pruebas tienen que pasar.
4. **Publicación:** el PR `qa → main` es el único que entra a `main`. Al hacer merge, GitHub Pages publica en unos 3 minutos.

`qa` y `main` están protegidas: no se puede hacer push directo, solo se acepta *merge commit*, y `main` exige el check `Origen qa`. Los rulesets están en `.github/rulesets/` y se importan en *Settings → Rules → Rulesets → New ruleset → Import a ruleset*. Las reglas del proyecto para Claude están en `CLAUDE.md` y `.claude/`.

> Los arreglos chicos de contenido en `profile.json` siguen el mismo camino: rama desde `qa`, PR a `qa` y luego `qa → main`.

## Comandos

```bash
npm ci                 # instalar dependencias exactas
npm run dev            # servidor local
npm run validate:profile
npm run lint
npm test               # pruebas unitarias (Vitest)
npm run test:coverage  # pruebas unitarias con cobertura (exige 100 %)
npm run build          # valida profile.json y genera dist/
npm run test:e2e       # pruebas E2E (Playwright) sobre el build
```

## Calidad y seguridad

| Control | Dónde |
|---|---|
| Validación de `profile.json` (https, correo, textos, duplicados) | `src/lib/validateProfile.js`, antes de cada build |
| 97 pruebas unitarias positivas y negativas con **100 % de cobertura** (líneas, ramas, funciones y sentencias); el CI falla si baja | `tests/unit/` |
| Pruebas E2E en escritorio y móvil: carga, arrastre, CSP, enlaces, sin WebGL, modelo caído | `e2e/` |
| Content-Security-Policy estricta, sin recursos de otros dominios | `index.html` |
| Enlaces externos con `rel="noopener noreferrer"` | `src/components/ExternalLink.jsx` |
| `npm audit` bloquea vulnerabilidades altas o críticas | `.github/workflows/ci-deploy.yml` |
| Dependabot: PR semanal con actualizaciones | `.github/dependabot.yml` |
| Mantenimiento semanal (cron): pruebas, redespliegue e issue si algo falla | `.github/workflows/mantenimiento.yml` |

## Créditos

La física de la credencial se basa en el ejemplo open source de React Three Fiber y Rapier (lanyard). Diseño de la tarjeta, datos y pruebas: Manuel Mendoza Tapia.

## Licencia y créditos

Proyecto **público y sin fines de lucro**, pensado como aporte para que otras personas mejoren su perfil profesional: métricas de ATS, SEO y posicionamiento.

- **El código es MIT** (`LICENSE`). Puedes usarlo, adaptarlo a tus skills y tu CV, y publicarlo.
- **No se licencia el contenido personal de Manuel**: `src/data/profile.json`, la textura de `src/assets/card.glb` (foto, nombre y QR), `public/og.png` y su foto. Reemplázalos por los tuyos.
- **Créditos:** la credencial 3D con cinta se basa en el artículo de Paul Henschel en Vercel, [Building an interactive 3D event badge with React Three Fiber](https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber). Manuel agregó el QR en el reverso, la parte de CV y el botón Copiar skills. Detalle en `CREDITS.md`.

### Si adaptas el proyecto, los datos de tu sitio son tu responsabilidad

Al publicar tu versión pasas a ser el responsable del tratamiento de los datos de tus visitas. Cambia el ID de Google Analytics (`src/lib/analytics.js`), el responsable, el contacto y las normas (`src/lib/legal.js`), y revisa `docs/gobernanza-datos.md`. La página `privacidad/` (y la línea de tiempo `proteccion-de-datos/linea-de-tiempo/`) se genera con esos datos.

### Adaptarlo a tu perfil

1. Haz un *fork* y cambia `src/data/profile.json` con tus datos: es la única fuente del sitio, del SEO y del texto de "Copiar skills".
2. Cambia la textura de `src/assets/card.glb` por tu tarjeta y tu QR (`tests/unit/cardQr.test.js` comprueba que el QR apunte a tu LinkedIn).
3. Cambia la URL en `src/lib/site.js`, el ID de Analytics en `src/lib/analytics.js` (o quítalo) y `public/og.png`.
4. Activa GitHub Pages con *GitHub Actions* y publica.
