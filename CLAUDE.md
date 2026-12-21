# CLAUDE.md

Guía para Claude (claude.ai/code) cuando trabaja en este repositorio. **Habla siempre en español con la persona.**

## Proyecto

UserCard es el portafolio de **Manuel Mendoza Tapia** (QA Automation Engineer): una credencial 3D colgada de una cinta, con física, que se arrastra y se da vuelta para mostrar un QR a su LinkedIn, junto a su perfil (skills, proyectos, experiencia y certificaciones). Se publica en GitHub Pages: https://monthorum.github.io/UserCard/.

Stack:
- React 19 con Vite 8 (`base: './'`).
- React Three Fiber 9, drei 10 y `@react-three/rapier` 2 (WASM; por eso la CSP permite `'wasm-unsafe-eval'`).
- three 0.187.
- Vitest 5 con 100 % de cobertura y Playwright 1.66.

Las reglas de detalle se cargan solas al tocar ciertos archivos, desde `.claude/rules/`:
- `cinta-3d.md`: la cinta y la tarjeta.
- `perfil.md`: `profile.json`.
- `seo.md`: SEO y AEO.

## Comandos

```bash
npm ci                 # dependencias exactas
npm run dev            # servidor local
npm run lint           # ESLint, 0 advertencias
npm run test:coverage  # Vitest, exige 100 % en todo
npm run build          # valida profile.json y genera dist/
npm run test:e2e       # Playwright sobre el build (escritorio + móvil)
npm run check          # lint + cobertura + build
npm run version:check  # package.json = CHANGELOG = version.json = pie de cada página (después del build)
```

En el entorno de Claude, Playwright usa el Chrome del sistema: `CI=true CHROME_PATH=/usr/bin/google-chrome npx playwright test`.

## Flujo Spec Driven Design (igual que arcade-vault)

1. `/spec <feature>` escribe `specs/NN-slug.md` con estado `Borrador`. No escribe código.
2. La persona cambia el estado a `Aprobado`. **El agente nunca lo hace por su cuenta.** Si la persona lo pide en el chat, el agente lo cambia y deja escrito `Aprobado por: … pedido en el chat el <fecha>`.
3. `/spec-impl NN-slug`:
   - rechaza lo que no esté Aprobado;
   - trabaja en la rama `spec-NN-slug` y hace commit de cada paso como `spec-NN-step-MM` (`specs/.spec-config.yml`);
   - termina con `docs: spec NN implementado`.

Se implementa lo que dice la spec aprobada. Si algo cambia, primero se cambia la spec. Lo que queda fuera de alcance va a una spec futura.

**Ramas (spec 01):**
- Las ramas `spec-NN-*`, `fix-*` y las de Dependabot salen de `qa`, y su PR va a `qa` (`--base qa`).
- `main` solo recibe el PR `qa → main`.
- `qa` y `main` están protegidas con los rulesets de `.github/rulesets/`, también para la administradora:
  - sin push directo;
  - solo *merge commit*.
- Checks obligatorios:
  - en `qa`: `Lint, pruebas, auditoría y build` (strict);
  - en `main`: ese mismo más `Origen qa`, sin strict.
- `main` es la rama por defecto y la única que publica en Pages.
- **Claude no mergea** si la persona no lo pide en el chat.

**Multiagente:**
- Si hay varias specs aprobadas que no tocan los mismos archivos, se puede lanzar un agente por spec, cada uno en su propio *worktree* y su rama `spec-NN-*`.
- Sus PR a `qa` se mergean de a uno.
- Si dos specs tocan los mismos archivos (`index.html`, `App.jsx`), van una después de la otra.

## Reglas que no se negocian

- **Blanco y negro.** Solo grises, sin celeste ni rosado. `tests/unit/blackAndWhite.test.js` lo vigila.
  - **Única excepción (spec 16):** los diagramas y las insignias del blog usan rojo `#e5484d` (siempre con trazo segmentado) y verde `#3fb950` (siempre con trazo continuo), solo en `src/styles/blog-diagramas.css`. La misma prueba admite en ese archivo solo grises y esos dos tonos.
- **100 % de cobertura** en sentencias, ramas, funciones y líneas. No se baja el umbral ni se excluyen archivos para llegar.
- **Nunca se salta, desactiva ni pone en cuarentena una prueba** para tener CI en verde. "Flaky" no es una causa: se busca la raíz.
- **`src/data/profile.json` es la única fuente del contenido.** Nada de cargos, fechas, empresas ni skills inventadas. Ver `.claude/rules/perfil.md`.
- **Sin recursos de otros dominios.** La CSP es `default-src 'self'`. La única excepción permitida es Google Analytics después del consentimiento (spec 03).
- **Sin secretos en el repo ni en el chat.** Las claves (por ejemplo `GA_API_SECRET`) las guarda la persona en los Actions secrets.
- **Datos personales (spec 07):** cada spec nueva tiene la sección "Datos personales" (qué datos toca o "ninguno"). Si trata datos nuevos, se actualizan `docs/gobernanza-datos.md` y `src/lib/privacy.js`. Las fechas, normas y plazos legales viven solo en `src/lib/legal.js`.
- Los errores que reporta la persona se documentan como issue en GitHub, con la causa medida. Se arreglan en una rama y se cierran con un comentario que explica la solución.

## Hooks

`.claude/settings.json` pasa Prettier y `eslint --fix` sobre:
- cada archivo que Claude edita (`PostToolUse`);
- todo lo modificado al final de cada respuesta (`Stop`, que bloquea una sola vez).

`.prettierrc.json` usa el estilo que ya tenía el código (comillas simples y 140 columnas), así no se reescribe todo el repo. Edita y crea archivos con Edit / Write; usa `sed` solo para reemplazos mecánicos masivos.

## Skills y agentes

- **Skills de spec:** `/spec` y `/spec-impl` vienen de `Klerith/fernando-skills`, fijadas por commit en `skills-lock.json`. Viven en `.agents/skills/` y se enlazan desde `.claude/skills/`. Si hay que cambiarlas, se editan en `.agents/skills/`.
- **`@cinta-estres`:** prueba de estrés de la cinta con Playwright y `?debug=cinta`. Deja un informe y no arregla.
- **`@versionador`** (spec 06): prepara el PR de versión con `npm run version:prepare` y verifica la firma y los SHA-256 después de publicar. Nunca etiqueta ni mergea.
- **`@seo-auditor`:** revisa el HTML generado (meta, canonical, JSON-LD, sitemap, robots). Deja issues con la etiqueta `seo`.
