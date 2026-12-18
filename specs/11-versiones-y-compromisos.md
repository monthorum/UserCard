# SPEC 11 — Versión nueva en cada despliegue, página de versiones y tres compromisos verificables

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-18. Respondió con alternativas y agregó: "crear una página con las versiones que sea trascendental a los cambios y fechas y número de versión, e incluir 3 tipos de archivos compromisos donde la versión debe concordar de manera encriptada con los estándares que pide hoy la industria".
> **Depende de:** SPEC 06 (versiones firmadas), SPEC 07 (aviso de privacidad) y SPEC 10 (rutas limpias)
> **Fecha:** 2026-12-18
> **Objetivo:**
> - que cada despliegue a `main` tenga un número de versión nuevo;
> - que todas las páginas muestren la misma versión, el commit y la fecha;
> - que exista una página `/versiones/` con la historia de cambios;
> - que cada versión publique tres archivos de compromiso cuya versión y hashes coincidan, verificables con estándares de la industria.

---

## Por qué existe este spec

El 2026-12-18 Manuel revisó el sitio publicado (v1.0.0) y encontró que la versión no se veía igual en todas las páginas:

- El portafolio muestra `v1.0.0 · fc47be3` en el pie.
- `/privacidad/`, el blog (16 páginas en total) y la línea de tiempo no muestran la versión. El pie lo dibuja React y las páginas estáticas se arman con su propio HTML.
- La privacidad muestra "Versión 2.0", que es la versión del **aviso legal** y no la del sitio. Se confunde con la otra.

Manuel pidió que estos valores cambien en cada despliegue. Además eligió estas opciones:

1. subir el número en cada despliegue;
2. un pie con versión, commit y fecha en todas las páginas;
3. renombrar la versión del aviso;
4. una página de versiones y tres archivos de compromiso.

**Sobre "encriptada":** lo que piden los estándares no es cifrar sino **comprometer** los archivos con hashes y firmas. Un hash SHA-256 cambia si cambia un solo byte, y una firma demuestra quién construyó el archivo y desde qué commit. Así cualquiera puede verificar que la versión y el contenido concuerdan, y nada queda oculto.

---

## Alcance

**Dentro:**

### A. Versión nueva en cada despliegue

1. **Nuevo comando** `node scripts/version.js bumped <versión de main>`. Falla si en el PR `qa → main` pasa algo de esto:
   - `package.json` no es mayor (SemVer) que la versión de `main`;
   - `CHANGELOG.md` no empieza en esa versión con fecha;
   - ya existe la etiqueta `v<versión>`.
2. **Dónde corre:** en el job `Origen qa`, que ya es obligatorio en `main`, así que no hay que tocar los rulesets.
3. **Si falla:** el mensaje dice qué hacer: ejecutar `@versionador` o `npm run version:prepare` en un PR a `qa`.
4. **Lo que no cambia:** la subida la sigue preparando `@versionador` (MAJOR, MINOR o PATCH según los títulos de los PR). Nadie hace commits automáticos a ramas protegidas.

### B. El mismo pie en todas las páginas

1. **Qué muestra:** `v1.1.0 · fc47be3 · 18 de diciembre de 2026`.
   - La versión enlaza a `/versiones/`.
   - El commit enlaza al commit en GitHub.
   - La fecha es la del commit, en hora de Santiago, así que el mismo commit siempre da el mismo pie.
2. **Dónde:** el portafolio, la privacidad, el blog (índice, artículos y etiquetas), la línea de tiempo y `/versiones/`. Todos usan la misma función `versionFooter(desde)` de `src/lib/version.js`.
3. **Cómo se vigila:** `npm run version:check` revisa **cada** HTML de `dist/`, salvo las redirecciones. Si alguno no muestra la misma versión y el mismo commit que `version.json`, falla.

### C. Aviso de privacidad

- "Versión 2.0 · actualizada el …" pasa a **"Versión del aviso 2.0 · actualizada el …"**.
- Esa versión cambia solo cuando cambia el texto legal (art. 14 ter a, Ley 21.719), nunca por un despliegue.

### D. Página `/versiones/`

1. **De dónde sale:** se genera en el build desde `CHANGELOG.md`, que sigue siendo la única fuente de las notas. No necesita JavaScript.
2. **Qué muestra cada versión:**
   - número y fecha;
   - Nuevo, Correcciones y Cambios incompatibles;
   - enlaces a la etiqueta, al Release y a sus tres compromisos.
3. **La versión actual** además muestra el commit, la fecha del build y un enlace a `/version.json`.
4. **"Cómo verificar":** los tres comandos, explicados.
5. **SEO:** canonical, `noindex` no (se indexa), JSON-LD `CollectionPage` con cada versión, sitemap y `llms.txt`.

### E. Tres compromisos por versión, en el Release

| Archivo | Estándar | Qué compromete |
|---|---|---|
| `SHA256SUMS` | SHA-256 (FIPS 180-4) | El hash de cada archivo publicado y de `sitio.zip`, incluido `version.json` |
| `sbom.cdx.json` | CycloneDX (ECMA-424) | El inventario de dependencias. Su `metadata.component.version` es la versión |
| `atestacion.sigstore.json` | SLSA v1 Provenance en in-toto, firmado con Sigstore (paquete Sigstore, registro público Rekor) | Quién construyó, con qué workflow y desde qué commit; cubre los SHA-256 de `sitio.zip`, `SHA256SUMS` y `sbom.cdx.json` |

**Concordancia antes de firmar:** `node scripts/version.js release-check`, en `release.yml`, falla si algo de esto no coincide:
- la etiqueta;
- `package.json`;
- `version.json` (versión y commit = el commit publicado);
- la versión del SBOM;
- las líneas de `version.json` y `sitio.zip` en `SHA256SUMS`.

**El paquete de la atestación** se adjunta al Release. Con él se puede verificar sin conexión:

```bash
gh attestation verify sitio.zip -R monthorum/UserCard --bundle atestacion.sigstore.json
```

**Notas del Release:** agregan una tabla con el SHA-256 de cada compromiso.

### F. Pruebas

- **Vitest, 100 %:** `bumped`, `release-check`, la concordancia de todas las páginas, `versionFooter`, la página de versiones (que lea el changelog) y el aviso renombrado.
- **Playwright:** el pie igual en cada página y `/versiones/` sin JavaScript. El recorrido de enlaces internos ya incluye `/versiones/`.

**Fuera:**

- Firmar los commits o las etiquetas con GPG o SSH. Necesita una llave de Manuel, que él guarda; puede ir en una spec futura.
- Cambiar el contenido de los Release que ya existen. La v1.0.0 queda tal cual y la página dice que su atestación está en GitHub, sin un paquete adjunto.

---

## Datos personales

**Ninguno.**

- Las páginas son estáticas.
- Los compromisos describen archivos y dependencias, no visitas.
- No cambian `docs/gobernanza-datos.md` ni el contenido del aviso. Solo cambia el rótulo "Versión del aviso".

---

## Criterios de aceptación

- [x] Un PR `qa → main` sin subir la versión, o con una etiqueta que ya existe, hace fallar el check `Origen qa` con un mensaje claro.
- [x] Las páginas de `dist/` (portafolio, privacidad, blog, etiquetas, línea de tiempo y versiones) muestran la misma versión y el mismo commit que `version.json`, y `npm run version:check` lo verifica.
- [x] La privacidad dice "Versión del aviso 2.0".
- [x] `/versiones/` muestra cada versión del `CHANGELOG.md` con su fecha, cambios y enlaces a los tres compromisos, y se lee sin JavaScript.
- [x] `release.yml` verifica la concordancia antes de firmar y publica `SHA256SUMS`, `sbom.cdx.json` y `atestacion.sigstore.json`.
- [x] Lint, Vitest al 100 % y Playwright en verde.
