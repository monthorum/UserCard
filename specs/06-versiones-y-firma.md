# SPEC 06 — Versiones que concuerdan con los Releases, y cada versión firmada

> **Estado:** Borrador
> **Depende de:** SPEC 01 (flujo `qa → main`) y SPEC 03 (monitoreo)
> **Fecha:** 2026-12-16
> **Objetivo:** Que cada publicación tenga un número de versión (SemVer) que **concuerde en todas partes**: `package.json`, la etiqueta `vX.Y.Z`, el *Release* de GitHub, el `CHANGELOG.md`, el pie de la página y `/version.json`. Que cada versión vaya **firmada**, para poder comprobar que lo publicado es exactamente lo que construyó GitHub Actions desde ese commit. De todo eso se encarga un agente.

---

## Por qué existe este spec

Hoy el repositorio no tiene ningún *Release* ni etiqueta, y `package.json` dice `1.0.0` desde el inicio. No hay forma de saber qué versión está en línea ni qué cambió entre una publicación y la siguiente.

Manuel pidió un agente que gestione la versión según las actualizaciones, que el número **concuerde con los releases** y que cada versión quede protegida.

En un sitio público "encriptado" se entiende como **firma e integridad**. La página no se cifra, porque es pública. Lo que se hace es dejar huellas criptográficas (SHA-256, SRI y una firma Sigstore) que demuestran que nadie la alteró.

---

## Alcance

**Dentro:**

- **Una sola fuente de verdad: `package.json` → `version`.** Todo lo demás se deriva de ahí en el build o en el release:
  - La etiqueta Git `vX.Y.Z` y el **Release de GitHub** con el mismo número y las notas del `CHANGELOG.md`.
  - El **pie de la página**, por ejemplo "v1.1.0 · a1b2c3d" con enlace al Release. Se inyecta con `define` de Vite.
  - **`/version.json`** publicado: `{ "version", "commit", "fecha" }`.
- **Prueba de concordancia (CI).** Un job falla si `package.json`, la primera entrada de `CHANGELOG.md`, `dist/version.json` y el pie no dicen la misma versión. En `main` también falla si la etiqueta `v<version>` ya existe con otro commit.
- **SemVer con Conventional Commits:**
  - `fix:` sube el PATCH;
  - `feat:` sube el MINOR (por ejemplo, una spec nueva implementada);
  - `feat!:` o `BREAKING CHANGE:` sube el MAJOR;
  - `docs:`, `test:` y `chore:` no publican una versión nueva solos.
  - Los commits `spec-NN-step-MM:` cuentan como `feat` de su spec.
  - Un check en los PR (`Commits convencionales`) revisa el título del PR, que es el mensaje del *merge commit*.
- **release-please** (Action de Google), acoplado al flujo de la spec 01:
  - corre sobre **`qa`** y mantiene abierto un PR "chore(qa): release vX.Y.Z" que sube `package.json` y escribe `CHANGELOG.md`;
  - Manuel lo mergea a `qa` y la versión llega a `main` con el PR `qa → main` de siempre;
  - al hacer push a `main`, el workflow de publicación crea la etiqueta y el Release **solo si** la versión de `package.json` todavía no tiene etiqueta.
  - Así nunca entra nada a `main` sin pasar por `qa`, y `Origen qa` sigue valiendo.
- **Firma e integridad de cada versión:**
  - **`SHA256SUMS`** de todos los archivos de `dist/`, adjunto al Release.
  - **Atestación de procedencia** (`actions/attest-build-provenance`, firmada con Sigstore por GitHub): certifica qué commit y qué workflow construyeron el sitio. Se comprueba con `gh attestation verify dist.zip -R monthorum/UserCard`.
  - **Subresource Integrity** (`integrity="sha384-…"` y `crossorigin`) en los `<script>` y `<link rel="stylesheet">` de `index.html`, calculado en el build después del prerender. Así el navegador rechaza un archivo alterado.
  - **Etiquetas firmadas** (opcional): Manuel puede firmar la etiqueta con su llave SSH de GitHub. Claude nunca usa llaves de Manuel.
- **Agente `@versionador`** (`.claude/agents/versionador.md`):
  - lee los commits y specs desde la última etiqueta y **propone** el tipo de subida, explicando por qué;
  - revisa que el PR de release-please tenga notas claras en español, con enlaces a specs, issues y PR, y que la concordancia pase;
  - después de publicar, verifica la firma y los SHA-256 del Release y que `/version.json` en línea sea la versión nueva;
  - **no crea etiquetas, no mergea ni aprueba.** Eso es de Manuel.
- **Monitoreo** (amplía `monitoreo.yml` de la spec 03): avisa con el issue `caida` si `/version.json` en línea no es la última versión de `main` 30 minutos después de publicar.
- **Pruebas:**
  - **Unitarias** (100 % de cobertura): lectura de la versión, formato del pie, generación de `version.json`, `SHA256SUMS` y SRI.
  - **E2E:**
    - el pie muestra la versión y enlaza al Release;
    - `version.json` responde;
    - cada script y hoja de estilo tiene `integrity`;
    - un archivo alterado a propósito hace que el navegador lo bloquee.

**Fuera de alcance:**

- Cifrar archivos o el sitio (no aplica: es público).
- Publicar en npm o en un registro de paquetes.
- Firmar commits con llaves de Claude.

---

## Primera versión

- **`v1.0.0`** = lo que se publique con el PR #46 (credencial 3D, cinta, QR, Copiar skills, SEO/AEO, Analytics con cookies y licencia). Coincide con el `1.0.0` que ya tiene `package.json`, así que la primera etiqueta y el primer Release concuerdan sin cambiar el número.
- **`v1.1.0`** = este spec, más el gemelo de la spec 05 cuando esté implementado.

---

## Criterios de aceptación

- [ ] La versión de `package.json`, la etiqueta, el Release, el CHANGELOG, el pie y `/version.json` coinciden. El job de concordancia falla si una no coincide.
- [ ] Cada Release trae `SHA256SUMS` y su atestación verificable con `gh attestation verify`.
- [ ] `index.html` publicado tiene SRI en todos sus scripts y estilos.
- [ ] `@versionador` propone y verifica, pero no etiqueta ni mergea.
- [ ] Lint, cobertura 100 % y E2E en verde.

## Preguntas abiertas para la persona

1. ¿"Encriptado" es firma e integridad, como se describe aquí? ¿O necesitas cifrar algo en particular?
2. ¿Te parece bien partir con **v1.0.0** para lo que se publica ahora y **v1.1.0** para lo siguiente?
3. ¿Quieres firmar tú las etiquetas con tu llave SSH (opcional)?
