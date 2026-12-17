# Changelog

Todas las versiones del portafolio. La versión de `package.json` es la única fuente, y este archivo, la etiqueta `vX.Y.Z`, el Release de GitHub, el pie de la página y `/version.json` dicen lo mismo (spec 06). Formato: [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/), [SemVer](https://semver.org/lang/es/).

## [1.0.0] - 2026-12-16

Primera versión firmada. Reúne todo lo publicado hasta ahora.

### Nuevo

- Credencial 3D con física, cinta tejida con costura negra, reverso con QR a LinkedIn y perfil desde `profile.json` (base Vercel / Paul Henschel, ver `CREDITS.md`).
- Spec 01: flujo Spec Driven Design, ramas protegidas `qa → main`, agentes y hooks.
- Spec 02: SEO técnico y AEO (prerender, JSON-LD, FAQ, sitemap, llms.txt).
- Spec 03: Google Analytics 4 con Consent Mode v2 y banner de cookies; monitoreo del sitio.
- Spec 04: botón **Copiar skills** con analítica.
- Spec 06: versiones firmadas (SHA256SUMS, atestación Sigstore, SBOM, SRI y `/version.json`).
- Spec 07: página **Privacidad y términos de uso**, cookies de sesión seguras, derechos según la Ley 19.628, la Ley 21.719 y el RGPD, y plan de contingencia para la Ley 21.719.
- Spec 08: **blog de investigación QA** con 6 artículos ISTQB.
- Spec 09: easter egg **El error oculto**.
- Licencia MIT con créditos.

### Correcciones

- Cinta sin polígonos al mover la tarjeta: tabla de longitudes, transporte paralelo y limitador de curvatura.
- #54: las cookies `_ga` que quedaron se borran si no hay un consentimiento válido.
- Spec 09: la tarjeta ya no puede quedar girando para siempre después de un giro extremo.
