# SPEC 07 — Privacidad, cookies seguras y derechos de los usuarios

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-16 ("ok adelante" a las 5 recomendaciones, después de las pruebas en navegador)
> **Depende de:** SPEC 02 (prerender) y SPEC 03 (consentimiento y GA4)
> **Fecha:** 2026-12-16
> **Objetivo:** Que quien entre al portafolio sepa, en el mismo sitio y en lenguaje claro, qué datos se tratan, dónde, por cuánto tiempo y **qué derechos tiene y cómo ejercerlos**, según la ley de su región. Además, las cookies deben quedar con la configuración más estricta que permite un sitio estático, alineada con OWASP Top 10.

---

## Por qué existe este spec

Manuel pidió estas tres cosas:

- cookies que caduquen al cerrar el sitio y que no se puedan alterar;
- cumplir la ley chilena vigente y el RGPD para visitas desde Europa, también para visitas desde EE. UU.;
- dejar claros los derechos de los usuarios.

Hoy el aviso de privacidad vive en GitHub (`docs/privacidad.md`). Además, menciona solo tres derechos y dice que las cookies `_ga` duran 2 años.

### Marco legal verificado (2026-12-16; orientación, no asesoría legal)

| Región | Norma | Estado hoy | ¿Aplica a Manuel? |
|---|---|---|---|
| Chile | **Ley 19.628** | **Vigente** | Sí: tratamiento con fines profesionales; el consentimiento debe ser expreso (art. 4) |
| Chile | **Ley 21.719** (reforma la 19.628) | Rige desde el **15-oct-2027** (postergada por la **Ley 21.855**, DO 23-nov-2026) | Sí: cubre a personas naturales y jurídicas |
| UE/EEE | **RGPD** | Vigente | Sí, art. 3(2)(b): GA4 supervisa el comportamiento de quienes visitan desde la UE |
| EE. UU. (California) | CCPA/CPRA | Vigente | **No**: aplica solo a empresas con fines de lucro que superan sus umbrales (ingresos > USD 26,6 M, 100.000 o más residentes, o 50 % o más de ingresos por datos) |

Se elige el **estándar del RGPD**, el más exigente, para cumplir con un solo banner y un solo aviso en todas las regiones.

### Lo que no se hará, y por qué

| Pedido | Decisión | Razón |
|---|---|---|
| Cifrar las cookies | No | En un sitio estático, la clave quedaría en el JavaScript público. Las cookies no guardan datos personales: `cc_cookie` guarda la elección y `_ga` un identificador al azar. |
| Que no se puedan modificar | No es posible | Viven en el navegador del propio usuario. Si las altera, a lo más se excluye a sí mismo de la analítica. La integridad del **sitio** la dan HTTPS, la CSP y la firma/SRI (spec 06). |
| `HttpOnly` en `_ga`, `_ga_*` y `cc_cookie` (pedido por Manuel el 2026-12-16, con captura de DevTools) | No es posible en GitHub Pages | El navegador **no deja que JavaScript cree ni lea** una cookie HttpOnly: solo la puede fijar un servidor con la cabecera `Set-Cookie`. `gtag.js` y el banner crean y leen estas cookies desde JavaScript; si fueran HttpOnly, GA4 no podría contar visitas y el banner no recordaría la elección. La única vía es el **etiquetado del lado del servidor** (GTM server-side con la cookie `FPID` HttpOnly), que requiere dominio propio y un servidor pagado: ver la pregunta abierta 4. |

---

## Alcance

**Dentro:**

1. **Cookies de analítica de sesión** (OWASP A02/A05/A07). Estado en producción el 2026-12-16, según la captura de Manuel: `_ga` y `_ga_SRH9KVL93Y` llevan `Secure=false`, sin SameSite y caducan en enero de 2028; `cc_cookie` lleva `Secure=true` y `SameSite=Lax`, con 6 meses de duración. Se corrige así:
   - `gtag('config', id, { cookie_domain: location.hostname, cookie_expires: 0, cookie_flags: 'SameSite=Strict;Secure', allow_google_signals: false, allow_ad_personalization_signals: false })`.
   - `_ga` y `_ga_SRH9KVL93Y` caducan al cerrar el navegador.
   - Con `cookie_domain: location.hostname` (`monthorum.github.io`) se evitan los rechazos en Firefox que reportó Manuel el 2026-12-16. En modo `auto`, GA intenta primero fijar la cookie en `github.io`. Ese dominio es un sufijo público (Public Suffix List), así que el navegador lo rechaza ("dominio no válido") antes de que GA pruebe con el subdominio. Ver el issue de la consola.
   - Con `cookie_expires: 0` también desaparece el aviso "el atributo expires ha sido sobrescrito". Firefox recorta las cookies de 2 años a 400 días como máximo.
2. **Cookie de elección (`cc_cookie`):** `sameSite: 'Strict'`, `secure: true`. Su duración depende de la **pregunta abierta 1**.
3. **Página `/privacidad.html` dentro del portafolio**, prerenderada como en la spec 02, sin JavaScript obligatorio y en español con resumen en inglés. Se enlaza desde:
   - el banner y el panel de preferencias de cookies;
   - el pie de página, junto a "Preferencias de cookies";
   - `sitemap.xml` y `llms.txt`.
   - `PRIVACY_URL` pasa a apuntar a esta página, no a GitHub.
4. **Bloque "Tus derechos" visible**, primero un resumen y luego el detalle. Cada derecho incluye qué es, cómo pedirlo y el plazo:

   | Derecho | Chile 19.628 (hoy) | Chile 21.719 (oct-2027) | RGPD |
   |---|---|---|---|
   | Información sobre el tratamiento | ✓ | ✓ | arts. 13-14 |
   | Acceso | ✓ | ✓ | art. 15 |
   | Rectificación | ✓ | ✓ | art. 16 |
   | Cancelación / supresión | ✓ | ✓ | art. 17 |
   | Bloqueo / limitación | ✓ | ✓ | art. 18 |
   | Oposición | — | ✓ | art. 21 |
   | Portabilidad | — | ✓ | art. 20 |
   | Retirar el consentimiento en cualquier momento | ✓ | ✓ | art. 7(3) |
   | Reclamar ante la autoridad | Tribunales (habeas data, art. 16) | Agencia de Protección de Datos Personales | Autoridad de control del país UE |

   - **Cómo ejercerlos:** se escribe a `manuelmendozatapia02@gmail.com` con el asunto "Derechos de datos". Es **gratis**, con respuesta en un **máximo de 2 días hábiles** (Ley 19.628, art. 16). Para ubicar los datos en GA4 basta con la fecha aproximada de la visita: no se pide nada más.
   - **Atajo inmediato:** el botón "Preferencias de cookies" retira el consentimiento y borra `_ga` al instante.
5. **Aviso de privacidad completo** (la página y `docs/privacidad.md` con el mismo contenido):
   - responsable y contacto;
   - base legal: el consentimiento (19.628 art. 4; RGPD art. 6(1)(a));
   - finalidades y eventos;
   - tabla de cookies con la duración real;
   - encargado: Google;
   - transferencia internacional a EE. UU. y su garantía (Marco de Privacidad de Datos UE-EE. UU. y cláusulas contractuales de Google);
   - retención en GA4 de **2 meses**, que Manuel debe configurar;
   - ninguna venta de datos ni publicidad;
   - respeto de la señal GPC;
   - qué pasa con menores;
   - cambios al aviso con fecha y versión;
   - sección por región: Chile, UE/EEE y EE. UU.
6. **SEO y AEO de la página de privacidad**, para que sea transparente y se pueda encontrar (regla `.claude/rules/seo.md`):
   - `<title>` "Privacidad y derechos de datos — Manuel Mendoza Tapia"; `meta description` con los derechos; `canonical` propio; `lang="es-CL"` y `hreflang` para el resumen en inglés; `robots: index, follow`.
   - JSON-LD `WebPage` (`about`: protección de datos), con `dateModified` y `version`, enlazado al `Person`/`WebSite` de la spec 02.
   - JSON-LD `FAQPage` con preguntas que responden los buscadores con IA: "¿Qué datos recoge este sitio?", "¿Cómo ejerzo mis derechos?", "¿Dónde se procesan mis datos?", "¿Qué ley aplica?" y "¿Cuánto duran las cookies?".
   - En el HTML: encabezados claros (`h2` por sección y por derecho), anclas (`#derechos`, `#cookies`, `#chile`, `#rgpd`, `#ee-uu`) y una tabla de cookies en HTML real.
   - Entradas en `sitemap.xml` (con `lastmod`) y en `llms.txt` ("Privacidad y derechos").
   - En el pie del portafolio, la página de privacidad aparece como enlace normal (`<a href>`) para que se pueda rastrear.
   - `@seo-auditor` la revisa antes del PR a qa.
7. **Textos del banner** con una línea fija: "Tienes derecho a acceder, corregir, eliminar y oponerte al uso de tus datos. Ver tus derechos →".
8. **Gobernanza de datos**: el sitio y el repositorio son públicos.
   - **`docs/gobernanza-datos.md`**, el registro de actividades de tratamiento, con:
     - cada dato, su finalidad, base legal, encargado, ubicación y plazo;
     - una revisión semestral, con la fecha de la última.
   - **Privacidad desde el diseño:** cada spec nueva tiene la sección "Datos personales", que dice qué datos toca o "ninguno". Se agrega a la plantilla de `/spec` y al checklist del PR.
   - **Repo público sin datos personales de visitas:**
     - nunca se suben exportaciones de GA, capturas con datos ni correos de solicitudes;
     - `.gitignore` bloquea `*.csv` y `exports/`;
     - secret scanning con push protection (tarea de Manuel).
   - **Respuesta a incidentes:**
     - ante una brecha (por ejemplo, un script alterado o un ID de GA usado por terceros) se sigue un procedimiento en `SECURITY.md`: contener, evaluar, avisar a las personas afectadas y a la autoridad cuando corresponda (RGPD: 72 h; Chile 21.719: sin dilación indebida, desde oct-2027) y dejar un issue con la causa;
     - un registro de solicitudes de derechos (fecha, tipo y respuesta, sin el contenido) se guarda fuera del repo.
   - **Forks y adaptaciones (MIT):** el README y el aviso de privacidad aclaran que quien adapte el proyecto pasa a ser responsable de sus propios datos. Deben cambiar el ID de GA, el responsable y el contacto. La plantilla trae marcadores `TU_NOMBRE` y `TU_CORREO` para que no queden datos de Manuel.
   - **Transparencia pública:** la página `/privacidad.html` enlaza:
     - el registro de gobernanza;
     - el historial de cambios del aviso (commits a `docs/privacidad.md`).
9. **Plan de contingencia para la Ley 21.719** (pedido por Manuel el 2026-12-16): las adecuaciones quedan listas y se activan solas en la fecha de la ley.
   - **Una sola fuente de la fecha:** `src/config/legal.js` exporta `LEY_21719_VIGENCIA = '2027-10-15'` y `REVISION_CONSENTIMIENTO`. Si hay otra postergación o un adelanto, basta cambiar esa línea en un PR `fix-*`, con el enlace a la norma en el Diario Oficial.
   - **La elección vence antes que la ley:** `cc_cookie` dura `min(duración elegida, días que faltan para el 15-oct-2027)`, así ningún consentimiento dado con la 19.628 sigue vivo cuando cambie la ley. Las cookies de Google ya son de sesión.
   - **Nuevo consentimiento automático:** desde esa fecha, el navegador sube la `revision` de vanilla-cookieconsent. El banner vuelve a aparecer con el texto de la 21.719, sin depender de un nuevo despliegue.
   - **Aviso preparado de antemano:** la página de privacidad muestra "Hoy rige la Ley 19.628" y, debajo, "Desde el 15-oct-2027 rige la Ley 21.719", con los derechos nuevos (oposición y portabilidad) y la Agencia de Protección de Datos Personales como autoridad. En la fecha se invierte el orden, con un cálculo en el navegador sin JS obligatorio: el HTML prerenderado trae ambos bloques con su fecha.
   - **Recordatorios en GitHub:** el workflow `ley-21719.yml` corre el día 1 de cada mes. A los 90, 30 y 7 días de la fecha abre un issue con la etiqueta `legal` y este checklist:
     - [x] confirmar en BCN y en el Diario Oficial que la fecha no cambió;
     - [x] revisar si hay reglamentos o instrucciones nuevas de la Agencia;
     - [x] actualizar `docs/gobernanza-datos.md` (el registro de actividades según la 21.719);
     - [x] probar el procedimiento de brechas de `SECURITY.md`, con aviso sin dilación indebida;
     - [x] probar una solicitud de cada derecho de punta a punta, incluidas oposición y portabilidad (GA4 → exportación de datos del usuario);
     - [x] ajustar los textos si el reglamento exige algo más.
   - **Pruebas con fecha simulada** (`vi.setSystemTime` y `page.clock` en Playwright):
     - el 14-oct-2027 rige el texto 19.628;
     - el 15-oct-2027 el banner reaparece y muestra el texto 21.719;
     - `cc_cookie` nunca vence después de la fecha;
     - si se cambia `LEY_21719_VIGENCIA`, todo se mueve con ella.
10. **Términos de uso y normas aplicables** (pedido por Manuel el 2026-12-16): la página pasa a llamarse **"Privacidad y términos de uso"** (`/privacidad.html`) y suma dos secciones.
    - **Términos de uso:**
      - qué es el sitio (portafolio personal sin fines de lucro);
      - el contenido personal de Manuel no está cubierto por la licencia MIT;
      - el código está bajo MIT, con enlace a `LICENSE` y `CREDITS.md`;
      - el sitio se entrega "tal cual", sin garantías;
      - los enlaces externos son responsabilidad de cada sitio;
      - los términos se rigen por las leyes de Chile;
      - fecha y versión, con su historial.
    - **"Normas que protegen tus datos"** (`#normas`), con enlaces oficiales que se abren en una pestaña nueva (`rel="noopener noreferrer"`), cada uno con una línea que explica qué regula y su estado:

      | Norma | Enlace oficial | Estado |
      |---|---|---|
      | Ley 19.628, protección de la vida privada | https://www.bcn.cl/leychile/navegar?idNorma=141599 | Vigente hoy |
      | Ley 21.719, nueva ley de datos personales | https://www.bcn.cl/leychile/navegar?idNorma=1209272 | Rige desde el 15-oct-2027 |
      | Ley 21.855, posterga la 21.719 | https://www.bcn.cl/leychile/navegar?idLey=21855 (se verifica el enlace definitivo al implementar) | Vigente desde el 23-nov-2026 |
      | Constitución de Chile, art. 19 N° 4 (vida privada y datos personales) | https://www.bcn.cl/leychile/navegar?idNorma=242302 | Vigente |
      | RGPD, Reglamento (UE) 2016/679, texto oficial | https://eur-lex.europa.eu/eli/reg/2016/679/oj | Vigente, para visitas desde la UE/EEE |
      | RGPD, versión navegable por artículo | https://gdpr-info.eu/ | Referencia |
      | CCPA/CPRA de California | https://oag.ca.gov/privacy/ccpa | Referencia: no aplica a este sitio, y se explica por qué |
      | Cómo usa Google los datos de sitios asociados | https://policies.google.com/technologies/partner-sites | Encargado |

    - Cada derecho de la tabla del punto 4 enlaza al artículo de su norma.
    - Los enlaces están en `src/config/legal.js`, junto a la fecha de vigencia, para que haya una sola fuente.
    - **Revisión de enlaces:** `ley-21719.yml` revisa cada mes que todos respondan. Si alguno falla, abre un issue con la etiqueta `legal`. El enlace queda visible igual, porque un enlace caído a una norma no se oculta.
    - El pie del sitio dice "Privacidad y términos", con un `<a href>` rastreable.
11. **Pruebas:**
   - **Unitarias**, con 100 % de cobertura: parámetros de `config`, opciones de `cc_cookie`, `buildPrivacyPage` y presencia de cada derecho.
   - **E2E:** que las cookies tras aceptar no tengan `expires` (son de sesión) y lleven `SameSite=Strict` y `Secure`; que `/privacidad.html` cargue sin JS y liste los derechos; que el enlace aparezca en el banner y en el pie; que no haya peticiones a Google antes de aceptar.

**Fuera:**

- Servidor o backend.
- Un formulario web para ejercer derechos: el correo basta y no agrega datos nuevos.
- Representante en la UE (art. 27 RGPD): no aplica a un tratamiento ocasional y no a gran escala. Queda anotado para revisarlo si cambia el uso.

---

## Tareas de Manuel (fuera del código)

- En GA4: Administrar → Recopilación y modificación de datos → **Retención de datos → 2 meses**.
- En GA4: confirmar que **Google Signals** esté desactivado.

---

## Criterios de aceptación

- [x] Tras aceptar, `_ga` y `_ga_*` son cookies de sesión con `SameSite=Strict` y `Secure`.
- [x] `cc_cookie` lleva `SameSite=Strict` y `Secure`, con la duración elegida.
- [x] `/privacidad.html` existe, funciona sin JavaScript y lista todos los derechos de la tabla, con cómo ejercerlos y el plazo.
- [x] El banner, el panel de preferencias y el pie enlazan a la página de privacidad.
- [x] El aviso identifica la norma vigente en Chile (19.628) y anuncia la 21.719 desde el 15-oct-2027.
- [x] `/privacidad.html` tiene title, description, canonical y JSON-LD `WebPage` + `FAQPage` válidos, y aparece en `sitemap.xml` y `llms.txt`.
- [x] Existen `docs/gobernanza-datos.md` y el procedimiento de incidentes en `SECURITY.md`; la plantilla de spec y el checklist del PR tienen la sección "Datos personales"; el README explica la responsabilidad de quien hace un fork.
- [x] El consentimiento vence antes del 15-oct-2027; ese día el banner pide un nuevo consentimiento con el texto de la 21.719, probado con fecha simulada.
- [x] `ley-21719.yml` abre los issues de recordatorio a los 90, 30 y 7 días.
- [x] La página "Privacidad y términos de uso" tiene la sección de términos y la de normas con todos los enlaces oficiales de la tabla; la prueba E2E verifica cada `href`, y la revisión mensual de enlaces está activa.
- [x] Sin consentimiento no sale ninguna petición a Google; GPC sigue respetándose.
- [x] 100 % de cobertura unitaria; la E2E completa en verde.

---

## Decisiones de la persona (2026-12-16, tras pruebas en Chrome real)

Pruebas hechas: perfil persistente de Chrome, cerrar y reabrir, HTTPS local y vanilla-cookieconsent 3.3.1.

| Prueba | Resultado |
|---|---|
| `expiresAfterDays: 0` | Cookie sin `expires`. Al reabrir el navegador, el banner vuelve a salir. |
| `expiresAfterDays: 30` | Vence en 30 días y el banner no vuelve. |
| Tope de la ley con fecha simulada 2027-10-01 | Dura 13 días y vence antes del 15-oct-2027. |
| Último día antes de la ley (E2E, 2027-10-14 12:00) | Con días enteros daba 0 y la elección no se guardaba. **Corregido:** se usan fracciones de día y la elección vence justo al empezar la ley. |
| Tope de la ley con fecha simulada 2027-10-15 | Duraba 0 días: el banner salía en cada visita después de la ley. **Corregido:** el tope solo aplica antes de la fecha. |
| `document.cookie` con `HttpOnly` | **El navegador la rechaza**: queda confirmado que HttpOnly no es posible sin servidor. |
| `SameSite=Strict` y `Secure` | Se aplican en los tres casos. |
| Contenido de `cc_cookie` | Categorías, revisión, fechas del consentimiento, idioma y un UUID al azar: ningún dato personal. |

1. **Duración de la elección:** 30 días, con tope en la fecha de la Ley 21.719, solo mientras esa fecha no llegue.
2. **Plazo de respuesta:** **2 días hábiles**. Es el plazo del art. 16 de la Ley 19.628 (vigente). La 21.719 lo amplía a 30 días corridos, prorrogables, y el RGPD da 1 mes: se mantienen los 2 días porque es el más estricto. (Corrige la propuesta anterior de 15 días hábiles, que no cumplía la ley vigente.)
3. **Cookies:** `Secure` y `SameSite=Strict`, sin servidor. HttpOnly no es posible (ver la prueba).
4. **Pedido de "cifrar los valores":** no se cifra, porque la clave quedaría en el JavaScript público (OWASP A02: no dejar claves en el código). En su lugar, **la elección se guarda en `localStorage`** (`useLocalStorage: true`): deja de viajar en cada petición a los servidores de GitHub y sigue venciendo con el tope de la ley. Las cookies de Google son de sesión.
5. **Resumen en inglés:** sí, en la misma página (`#english`, con `hreflang`).

Ajuste en la implementación: en el aviso, el bloque de la Ley 19.628 y el de la 21.719 se muestran **los dos, cada uno con su fecha**. No se usa JavaScript para invertir el orden, porque la página de privacidad no carga JS.
