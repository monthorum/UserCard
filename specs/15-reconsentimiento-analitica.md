# SPEC 15 — Volver a aceptar la analítica en la misma visita

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-20 ("Aprobado", en respuesta a la aprobación de la spec 15)
> **Depende de:** SPEC 03 (Google Analytics con consentimiento) y SPEC 07 (datos personales y cookies de sesión)
> **Fecha:** 2026-12-20
> **Issue:** #87
> **Objetivo:** que quien acepta, rechaza y vuelve a aceptar la analítica sin recargar quede medido igual que quien acepta una vez, sin que nunca salga un hit con el consentimiento denegado; y que ese flujo quede automatizado como escenario E2E.

---

## Por qué existe este spec

El 2026-12-20 Manuel probó en producción la v1.3.1 con Firefox 162, con un perfil nuevo y un script de Playwright. Así cerró el #50: al aceptar, las cookies `_ga` quedan de sesión, con `Secure` y `SameSite=Strict`.

En la misma prueba apareció un caso nuevo (issue #87):

| Paso                                                      | Cookies `_ga`                                |
| --------------------------------------------------------- | -------------------------------------------- |
| 1. "Aceptar todo" en el banner                            | ✅ se crean                                   |
| 2. "Preferencias de cookies" → "Rechazar todo"            | ✅ se borran                                  |
| 3. "Preferencias de cookies" → "Aceptar todo", sin recargar | ❌ no se crean y no sale ninguna petición a Google |
| 4. Recargar                                               | ✅ vuelven                                    |

**Causa medida:**

- `grant()` en `src/lib/analytics.js` envía `consent update` (granted) y, como GA ya estaba cargado, termina ahí (`if (loaded) return;`).
- gtag.js solo escribe sus cookies cuando envía un hit.
- `revoke()` las había borrado a mano.

Por eso, hasta recargar, la visita no se mide aunque la persona aceptó. Con `gtag('event', 'page_view')` después del paso 3 las cookies aparecen al instante, con los atributos correctos.

La prueba E2E actual no lo cubría: el gtag.js falso solo hace una petición al cargarse y nunca escribe cookies.

---

## Alcance

**Dentro:**

1. **`grant()`, cuando GA ya estaba cargado** (un segundo consentimiento en la misma visita), envía un `page_view` justo después de `consent update` (granted). Así gtag.js vuelve a escribir las cookies con la configuración de la spec 07.
2. **Nunca sale un hit sin consentimiento.**
   - El `page_view` va solo después del `granted`.
   - `revoke()` sigue sin enviar nada.
   - Los eventos de `track()` siguen bloqueados mientras el consentimiento está denegado.
3. **Se mantiene el `gtag('set', …)` global del #84.** Solo se envía en la primera carga, porque la configuración global no cambia dentro de la visita.
4. **Escenario E2E automatizado "aceptar → rechazar → aceptar"**, en escritorio y en móvil.
   - **Un gtag.js falso que se porta como el real en lo que importa aquí:**
     - lee el `dataLayer`, incluidos los comandos que lleguen después de cargarse;
     - respeta el estado del consentimiento;
     - por cada hit con la analítica concedida, hace una petición a `g/collect` y escribe `_ga` y `_ga_<id>` con los atributos del `set` (dominio, vencimiento y `Secure`/`SameSite`).
   - Así la prueba verifica el contrato del sitio con GA: con la analítica concedida, cada hit escribe las cookies; sin ella, no sale nada.
   - **El escenario, paso a paso:**
     1. Banner → "Aceptar todo": hay `_ga` y `_ga_<id>` de sesión, `Secure` y `Strict`, y una petición a `g/collect`.
     2. "Preferencias de cookies" → "Rechazar todo": las cookies se borran y no sale ninguna petición nueva.
     3. "Preferencias de cookies" → "Aceptar todo", sin recargar: las cookies vuelven con los mismos atributos y sale exactamente una petición nueva (el `page_view`).
     4. Sin consentimiento, dar vuelta la tarjeta no envía ningún evento. Con consentimiento, sí lo envía.
   - **Sin datos personales:** la prueba nunca muestra ni compara el valor de una cookie, solo sus atributos.
5. **Unitarias:**
   - el orden exacto del `dataLayer` en grant → revoke → grant;
   - un solo `set` por visita;
   - ningún `page_view` en el primer consentimiento (lo envía el `config`).

**Fuera:**

- **La prueba con el GA real.** Esta sesión no puede cargar `googletagmanager.com`. Después de publicar, se repite en Firefox con el script de Playwright de Manuel (`repro-reaceptar.js`), que sí usa el GA real. Es el criterio para cerrar el #87.
- Cambios en el banner o en los textos del consentimiento.

---

## Decisiones

- **Sí: `page_view` en el segundo consentimiento.** Es el evento que GA espera al empezar a medir una página, y la prueba de Manuel mostró que crea las cookies.
  - Ese flujo cuenta la página dos veces en la misma visita. Es raro, porque exige aceptar, rechazar y volver a aceptar, y es preferible a no medir lo que la persona aceptó.
- **No: repetir `gtag('config', …)`.** También envía un `page_view`, pero vuelve a registrar la configuración entera. El `page_view` hace lo mismo con menos.
- **No: un evento nuevo** (por ejemplo, `consentimiento_aceptado`). Sería un dato nuevo en `docs/gobernanza-datos.md`, sin que aporte nada para medir.
- **Sí: un gtag.js falso más fiel.** El falso actual solo hacía una petición al cargarse, y por eso ni el #50 ni este error se veían en CI.

---

## Criterios de aceptación

- [x] Grant → revoke → grant deja en el `dataLayer`, en orden: `set` (una sola vez), `consent update` granted, `js`, `config`, `consent update` denied, `consent update` granted, `event page_view`.
- [x] El escenario E2E "aceptar → rechazar → aceptar" pasa en escritorio y en móvil. En el paso 3, las cookies vuelven de sesión, con `Secure` y `Strict`, y sale exactamente una petición nueva a `g/collect`.
- [x] Con el consentimiento denegado no sale ninguna petición a Google, ni al cargar ni al dar vuelta la tarjeta.
- [x] Las pruebas existentes de cookies y GA siguen pasando.
- [x] Lint sin advertencias, Vitest al 100 % y Playwright en verde.
- [ ] (Pendiente, al publicar) Después de publicar, el script de Manuel con el GA real en Firefox muestra las `_ga` en el paso 3. Ahí se cierra el #87.

---

## Datos personales

Ninguno nuevo: son las mismas cookies de sesión y los mismos eventos que ya están en `docs/gobernanza-datos.md`. El cambio solo hace que se midan cuando la persona vuelve a aceptar, nunca cuando rechaza.

---

## Notas de implementación

- **El gtag.js falso del escenario escribe las cookies solo con los valores del `set`.** Es lo que hizo el real en el #50, que ignoró los del `config`. Por eso el escenario también protege el arreglo del #84: si se quita el `set`, el paso 1 falla.
- **Mutación:** sin el `page_view`, el paso 3 falla porque las `_ga` no vuelven.
- **Resultados:** Vitest con 457 pruebas al 100 %, y Playwright con 148 pruebas en escritorio y móvil.
- **Lo que queda:** el último criterio se verifica después de publicar, con el GA real en Firefox, usando el script `repro-reaceptar.js` de Manuel.

