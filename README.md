# UserCard · Tarjeta 3D de Manuel Mendoza Tapia

Credencial 3D con física (se arrastra con el mouse o el dedo) y portafolio de QA Automation: skills, proyectos, experiencia y certificaciones.

**Sitio:** https://monthorum.github.io/UserCard/

## Actualizar mis datos

Todo el contenido está en **`src/data/profile.json`**. Para sumar una skill, un proyecto o una certificación:

1. Edita `src/data/profile.json` (desde GitHub: abre el archivo y toca el lápiz ✏️).
2. Cambia `updatedAt` a la fecha de hoy (`AAAA-MM-DD`).
3. Guarda con **Commit changes** en `main`.

GitHub Actions valida el archivo, corre todas las pruebas y publica el sitio en unos 3 minutos. Si algo está mal escrito (un enlace que no es `https://`, un correo inválido, una skill repetida), el despliegue se detiene y el error dice exactamente qué corregir. El sitio publicado no se rompe.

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
