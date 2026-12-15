# SPEC 01 — Flujo como arcade-vault: specs, agentes, rama `qa` protegida

> **Estado:** Aprobado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-15
> **Depende de:** nada (es el primero)
> **Fecha:** 2026-12-15
> **Objetivo:** Que UserCard se trabaje igual que arcade-vault: cada cambio nace como spec en `specs/`, una persona lo aprueba, se implementa en una rama `spec-NN-*`, pasa por una rama `qa` protegida y recién después llega a `main`, que es lo único que se publica.

---

## Por qué existe este spec

Hasta hoy cada arreglo va directo de una rama a `main` y se publica. Funciona, pero:

- No queda escrito *qué* se pidió y *por qué* antes de programar. Solo quedan los issues que se escribieron al final.
- Nada impide un push directo a `main` o un merge sin pruebas.
- Claude no tiene en el repo las reglas del proyecto (cinta 3D, blanco y negro, 100 % de cobertura, español). Las reaprende en cada sesión.

arcade-vault ya resolvió esto con su flujo Spec Driven Design (SDD), sus agentes y su rama `qa` (su spec 27). Aquí se copia ese modelo y se adapta a un sitio estático en GitHub Pages.

---

## Alcance

**Dentro:**

- **`CLAUDE.md`** en la raíz, en el estilo de arcade-vault:
  - Qué es el proyecto, los comandos y que se habla en español.
  - El flujo SDD, el flujo de ramas y los checks.
  - Las reglas que no se negocian:
    - blanco y negro;
    - 100 % de cobertura;
    - `profile.json` es la única fuente del contenido;
    - nunca recursos de otros dominios, salvo los que permita el spec 03;
    - sin secretos en el repo.
- **`.claude/rules/`**, reglas que se cargan solo al tocar ciertos archivos:
  - `cinta-3d.md`: cómo se arma la malla, por qué hay transporte paralelo y bisagra, las mediciones del GLB y la prueba de estrés `?debug=cinta`.
  - `perfil.md`: `profile.json`, su validador y qué no se puede inventar (cargos, fechas, empresas).
  - `seo.md`: canonical, JSON-LD y sitemap generados desde `profile.json` (spec 02).
- **Skills `/spec` y `/spec-impl`**, las mismas de arcade-vault:
  - Vienen de `Klerith/fernando-skills`, fijadas por commit en `skills-lock.json`.
  - Viven en `.agents/skills/`, con enlace simbólico desde `.claude/skills/`.
  - Se usa la misma configuración `specs/.spec-config.yml` (`AutoCreateBranch: true`, `AutoCommitSteps: true`).
- **Agentes en `.claude/agents/`**, cada uno con límites escritos y sin permiso para aprobar specs ni mergear:
  - `@cinta-estres`: levanta el build, hace la prueba de estrés de la cinta con Playwright en escritorio y en el S23 (canvas, DPR, cuadros torcidos, bordes doblados, giro máximo) y deja un informe en `specs/cinta/informes/<fecha>.md`. Propone, no arregla.
  - `@seo-auditor`: revisa el HTML generado (meta, canonical, JSON-LD válido, sitemap, robots, enlaces y contraste) y deja hallazgos como issues con la etiqueta `seo`.
  - **Multiagente:** cuando hay varias specs aprobadas que no tocan los mismos archivos, la skill las reparte, una por agente, cada uno en su propio *worktree* y su rama `spec-NN-*`. Los PR a `qa` se mergean uno a la vez.
- **Hooks** (`.claude/settings.json`), como en arcade-vault:
  - `PostToolUse` con Prettier y `eslint --fix` en cada archivo editado.
  - `Stop` con lo mismo sobre todo lo modificado.
  - Se agrega Prettier como dependencia de desarrollo. *Ajuste durante la implementación:* `.prettierrc.json` usa `singleQuote: true` y `printWidth: 140`, el estilo que ya tenía el código. Con `{}` se reescribían 38 archivos; con este estilo cambian 10, y una sola vez.
- **Rama `qa`**, creada desde `main` cuando este spec ya esté en `main`.
- **Flujo de ramas:**
  - Las ramas `spec-NN-*`, `fix-*` y las de Dependabot salen de `qa`, y su PR va a `qa` (`--base qa`).
  - `main` solo recibe el PR `qa → main`.
  - `main` sigue siendo la rama por defecto y la única que publica en Pages.
- **Workflows:**
  - `ci-deploy.yml`:
    - el job de pruebas corre en los PR hacia `qa` y hacia `main`;
    - el despliegue sigue saliendo solo de `push` a `main`, como hoy.
  - `origen-qa.yml` (copiado de arcade-vault): job `Origen qa` que falla si un PR a `main` no sale de `qa`. Va sin checkout ni secretos.
  - `dependabot.yml`: `target-branch: qa`.
- **Protección de ramas (rulesets):**
  - Quedan como archivos para importar: `.github/rulesets/qa.json` y `.github/rulesets/main.json`.
  - **Los aplica la persona** en *Settings → Rules → Rulesets → New → Import a ruleset*. La cuenta de Claude es colaboradora sin permisos de administración, así que no puede configurarlos.
  - **`qa`:**
    - PR obligatorio, con 0 aprobaciones;
    - check obligatorio `Lint, pruebas, auditoría y build`, en modo *strict*;
    - solo *merge commit*;
    - sin force-push ni borrado;
    - sin excepciones, tampoco para la administradora.
  - **`main`:**
    - lo mismo que `qa`, más el check `Origen qa`;
    - `strict: false`, por la misma razón que el spec 27 de arcade-vault: cada merge `qa → main` crea un commit que `qa` no tiene.
  - El entorno `github-pages` solo acepta despliegues desde `main`.
- **Documentación:** `README.md` explica el flujo (cómo se pide un cambio, quién aprueba y dónde se ve el resultado).

**Fuera de alcance (para specs futuros):**

- Un entorno de vista previa de `qa` (por ejemplo, Pages de otra rama o Netlify).
- SonarCloud y el panel de estado del README que tiene arcade-vault.
- Cambiar la rama por defecto a `qa`.

---

## Arranque (orden obligatorio)

1. El PR de **este** spec va directo a `main`. Es el último que lo hace.
2. Claude crea la rama `qa` desde ese `main`.
3. La persona importa los dos rulesets.
4. Claude abre un PR de prueba con un cambio mínimo hacia `main` desde una rama que no es `qa`. Se comprueba que GitHub lo bloquea y se cierra.
5. Desde ahí todo entra por `qa`, empezando por las specs 02, 03 y 04.

---

## Criterios de aceptación

- [ ] `CLAUDE.md`, `.claude/rules/*`, `.claude/agents/*` y `.claude/settings.json` existen y los hooks formatean un archivo editado.
- [ ] `/spec` y `/spec-impl` funcionan y `skills-lock.json` fija su commit.
- [ ] Un PR a `main` desde una rama que no es `qa` queda bloqueado por `Origen qa`.
- [ ] Un push directo a `qa` o a `main` es rechazado, también para la administradora.
- [ ] El sitio sigue publicándose solo desde `main`.
- [ ] Lint, cobertura 100 % y E2E en verde.

## Preguntas abiertas para la persona

1. ¿Te parece bien que las ramas de Dependabot también pasen por `qa`, aunque eso signifique un paso más (merge a `qa` y luego `qa → main`) para cada actualización semanal?
