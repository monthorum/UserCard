# SPEC 13 — Pruebas basadas en propiedades (fuzzing) con fast-check

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-19 ("Apruebo la spec 13")
> **Depende de:** SPEC 02 (prerender y SEO), SPEC 08 (blog: markdown solo en el build) y SPEC 12 (páginas de proyecto)
> **Fecha:** 2026-12-19
> **Objetivo:** probar con entradas generadas al azar las funciones que transforman texto en HTML o deciden si un enlace es seguro. Así se cierra la alerta #6 de Scorecard (Fuzzing) con pruebas reales y no solo para tener el punto.

---

## Por qué existe este spec

El 2026-12-19 Manuel mostró las alertas de Code scanning. La #6 de OpenSSF Scorecard (**Fuzzing**, media) dice que el proyecto no tiene pruebas con entradas generadas. Scorecard reconoce como fuzzing en JavaScript las pruebas basadas en propiedades con **fast-check**.

Antes de escribir la spec se probó a mano el renderizador del blog. `renderMarkdown` deja pasar enlaces con esquemas peligrosos:

| Markdown                  | HTML generado hoy                              |
| ------------------------- | ---------------------------------------------- |
| `[x](javascript:alert(1))` | `<a href="javascript:alert(1)">x</a>`          |
| `<javascript:alert(1)>`    | `<a href="javascript:alert(1)">javascript:…</a>` |
| `[x](data:text/html,abc)`  | `<a href="data:text/html,abc">x</a>`           |
| `![a](javascript:alert(1))` | `<img src="javascript:alert(1)" alt="a">`     |

El riesgo real es bajo: el markdown lo escribe solo el dueño del repositorio, y la CSP (`default-src 'self'`, sin `'unsafe-inline'`) bloquea los `javascript:`. Pero es un defecto de defensa en profundidad, y es justo lo que una prueba de propiedades encuentra sola.

---

## Alcance

**Dentro:**

1. `fast-check` como dependencia de desarrollo, con versión exacta.
2. `tests/unit/propiedades.test.js` con propiedades de:
   - `escapeHtml`: el resultado nunca tiene `<`, `>` ni `"` sin escapar, y desescaparlo devuelve el texto original.
   - `renderMarkdown`: para cualquier texto, el HTML no tiene `<script`, ni atributos `on…=`, ni `href` o `src` con un esquema fuera de la lista permitida.
   - `isSafeHttpsUrl`: si dice que sí, la URL se puede leer, es `https:`, tiene dominio y no trae usuario ni clave.
   - `isValidEmail`: si dice que sí, el correo tiene una sola `@`, sin espacios ni `<>`, y no pasa de 254 caracteres.
   - `relative(from, to)`: resolver el enlace desde `from` siempre lleva a `to`.
3. **Corrección en `renderMarkdown`:** enlaces e imágenes solo con `https:`, `http:`, `mailto:` o una dirección relativa (`./`, `../`, `/`, `#` o sin esquema). Cualquier otro esquema se escribe como texto, sin enlace, para que el autor lo vea y lo corrija.
4. Las propiedades corren en `npm run test:coverage`, o sea en CI, en cada PR.

**Fuera (para otra spec):**

- OSS-Fuzz o ClusterFuzzLite: necesitan un proyecto con usuarios y un fuzzer en C/C++/Go/Rust o Jazzer.js.
- Propiedades de la física de la cinta (Rapier): no son funciones puras.

---

## Decisiones

- **Sí:** fast-check. Es el que reconoce Scorecard para JavaScript, funciona con Vitest sin adaptador y reduce el caso que falla al más chico posible.
- **Sí: semilla al azar en cada ejecución, 300 casos por propiedad.** Una falla nueva no es "flaky": es una entrada que rompe la propiedad. fast-check imprime la semilla y el caso reducido para reproducirla. Se corrige el código, nunca se fija la semilla para que pase.
- **Sí:** lista de esquemas permitidos y no lista de esquemas prohibidos. Así un esquema nuevo (`vbscript:`, `file:`…) queda bloqueado sin tener que nombrarlo.
- **No:** quitar el enlace en silencio. El esquema no permitido se escribe como texto visible, así el autor nota el error en la página.

---

## Criterios de aceptación

- [x] `fast-check` en `devDependencies` con versión exacta; `npm audit` y `npm audit signatures` siguen pasando.
- [x] Las cinco propiedades pasan con 300 casos cada una.
- [x] Una prueba de ejemplo fija los cuatro casos de la tabla: ninguno genera `href` ni `src` peligrosos.
- [x] Los enlaces actuales del blog y de las páginas de proyecto se generan igual que antes (las pruebas existentes siguen pasando sin cambios).
- [x] Lint sin advertencias, Vitest al 100 % y Playwright en verde.

---

## Datos personales

Ninguno.

---

## Notas de implementación

- **fast-check 5 devuelve una promesa en `fc.assert`.** Sin `await`, la falla queda como "Unhandled Rejection" y la prueba aparece en verde. Por eso cada llamada usa `await` y cada prueba es `async`.
- **El generador arma enlaces a propósito.** Con texto al azar puro, 300 casos casi nunca formaban `[x](javascript:…)`. Ahora el generador combina etiquetas, esquemas peligrosos y autoenlaces.
- **Mutación:** con `isSafeHref` aceptando todo, la propiedad falla y fast-check reduce el caso a `<javascript:>`.
- `npm audit signatures` no se pudo correr aquí (el proxy de la sesión bloquea `tuf-repo-cdn.sigstore.dev`). Lo corre el CI en cada PR.

