# SPEC 03 — Google Analytics 4 con aviso de consentimiento

> **Estado:** Aprobado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-15
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-15
> **Objetivo:** Saber cuántas personas visitan el portafolio, desde dónde llegan y qué hacen (copiar skills, dar vuelta la tarjeta, abrir LinkedIn), sin medir a nadie que no lo haya aceptado.

---

## Por qué existe este spec

La persona quiere medir el portafolio con Google Analytics 4 y verificar Google Search Console con la misma etiqueta (spec 02). GA4 usa cookies e identificadores, y la ley chilena 21.719 de protección de datos pide consentimiento. La persona eligió mostrar un aviso para aceptar o rechazar.

Hoy el sitio tiene una CSP estricta (`default-src 'self'`) y una prueba E2E que exige que no se cargue nada de otros dominios. Ese principio se mantiene: **mientras la persona no acepte, no sale ninguna petición a Google.**

---

## Alcance

**Dentro:**

- **ID de medición** de GA4 (`G-…`):
  - Va en `src/config/analytics.js`. Es público por naturaleza, así que no es un secreto.
  - Sin ID, el aviso no aparece y no se mide nada.
- **Aviso de consentimiento:**
  - En blanco y negro, abajo de la pantalla, sin tapar la tarjeta en el S23.
  - Texto: "Uso Google Analytics para saber qué secciones del portafolio interesan. ¿Aceptas?", con los botones **Aceptar** y **Rechazar**, del mismo peso visual.
  - Accesible: rol `dialog`, foco en el primer botón, se navega con teclado y no bloquea el resto de la página.
  - La decisión se guarda en `localStorage` (`analitica: aceptada|rechazada`, con fecha), con `try/catch` por si el navegador lo bloquea.
  - Un enlace "Preferencias de analítica" en el pie vuelve a abrir el aviso.
  - Si el navegador envía *Global Privacy Control* (`navigator.globalPrivacyControl`), se trata como rechazo y el aviso no aparece.
- **Carga de GA4 solo después de aceptar:**
  - Un módulo propio (`src/lib/analytics.js`) crea `dataLayer` y `gtag` sin script en línea e inserta `https://www.googletagmanager.com/gtag/js?id=…` recién al aceptar.
  - Consent Mode v2: `analytics_storage: granted`; `ad_storage`, `ad_user_data` y `ad_personalization` siempre `denied`.
  - Al rechazar después de haber aceptado, se borran las cookies `_ga*` del dominio y se deja de enviar.
- **CSP**, ampliada solo con lo que GA4 necesita:
  - `script-src`: `https://www.googletagmanager.com`.
  - `connect-src` e `img-src`: `https://*.google-analytics.com`, `https://*.analytics.google.com` y `https://www.googletagmanager.com`.
  - Nada más: sin `unsafe-inline`.
- **Eventos medidos.** Ninguno lleva datos personales: los parámetros son solo categorías y números.
  - `page_view` (automático).
  - `copiar_skills`, con `alcance` (`todas` o el nombre de la categoría) y `cantidad`. Ver spec 04.
  - `dar_vuelta_tarjeta`, con `lado` (`qr` o `frente`).
  - `contacto`, con `destino` (`linkedin`, `github`, `correo` o `cv`).
  - `estilo_cinta`, si llega con `?cinta=`.
- **Aviso de privacidad** corto en `docs/privacidad.md`, enlazado desde el pie: qué se mide, para qué, que no se vende ni se usa para publicidad y cómo cambiar la decisión.
- **Pruebas:**
  - Unitarias del almacén de consentimiento y del módulo de analítica:
    - sin consentimiento no inserta el script ni envía eventos;
    - al aceptar carga y envía;
    - al rechazar borra las cookies;
    - con GPC no muestra el aviso;
    - sin ID no hace nada.
  - E2E:
    - antes de aceptar, **cero** peticiones a otros dominios (se mantiene la prueba actual);
    - al aceptar, el navegador pide `gtag/js`. La petición se intercepta con `page.route`, así las pruebas nunca envían datos reales a Google;
    - el aviso se puede usar solo con teclado;
    - la decisión se recuerda al recargar.
  - Cobertura 100 %.
- **Pruebas de integración con Google Analytics** (pedido de la persona):
  - **Formato real de los envíos:** E2E con el `gtag.js` real. Las peticiones a `…/g/collect` se interceptan con `page.route` y se responden `204`, así no llegan a GA. La prueba comprueba que cada evento sale con:
    - el ID correcto (`tid`);
    - su nombre (`en=copiar_skills`, `en=dar_vuelta_tarjeta`, `en=contacto`) y sus parámetros (`ep.alcance`, `epn.cantidad`, `ep.destino`);
    - el estado de consentimiento (`gcs`);
    - ningún dato personal (sin correo, sin nombre y sin URL con datos).
  - **Validación contra Google:**
    - Un job programado (semanal y manual) manda cada evento al **endpoint de validación del Measurement Protocol** (`https://www.google-analytics.com/debug/mp/collect`). Ese endpoint revisa el formato y no registra nada.
    - El job falla si Google devuelve `validationMessages`.
    - Usa el secreto `GA_API_SECRET`, que la persona crea en GA (*Administrar → Flujos de datos → Secretos de la API de Measurement Protocol*) y guarda en los Actions secrets. Nunca se imprime.
  - **Prueba con datos reales en DebugView:** una vez, a mano, la persona abre el sitio publicado con `?debug_mode=1`, acepta, copia skills y da vuelta la tarjeta. Los eventos deben aparecer en *Administrar → DebugView*. Los pasos quedan en `docs/analitica.md`.
- **Pruebas de caídas ocasionales** (pedido de la persona). El sitio debe seguir funcionando entero cuando algo de afuera falla. E2E que simulan, cada una por separado:
  - **Google Analytics caído:** `gtag.js` responde `503`, tarda más de 10 s o lo bloquea un bloqueador de anuncios (`route.abort`). La página, la tarjeta, el QR y el botón de copiar siguen funcionando, no aparecen errores sin capturar en la consola y los eventos se descartan en silencio.
  - **Envíos a GA que fallan:** `/g/collect` responde `500` o se corta. No hay reintentos infinitos ni errores visibles.
  - **Modelo 3D que no carga** (ya existe) y **pérdida del contexto WebGL** en medio del uso (`WEBGL_lose_context`): el perfil sigue visible y la tarjeta se recupera o muestra el aviso.
  - **Red lenta (3G) y sin conexión después de cargar:** el perfil sigue visible y el botón de copiar funciona.
  - **`localStorage` bloqueado:** el aviso de consentimiento funciona y simplemente no recuerda la decisión.
  - **Portapapeles rechazado:** aparece el respaldo del spec 04.
- **Monitoreo del sitio publicado:**
  - Un workflow programado (cada 6 horas y manual) revisa `https://monthorum.github.io/UserCard/`:
    - responde `200`;
    - trae el perfil en el HTML (spec 02);
    - `sitemap.xml`, `robots.txt` y `og.png` responden.
  - Si algo falla dos veces seguidas, abre un issue con la etiqueta `caida`, sin duplicar. Si vuelve a funcionar, lo cierra con un comentario.
  - No usa analítica ni envía nada a Google.

**Fuera de alcance:**

- Google Tag Manager, Ads o remarketing.
- Un panel propio de estadísticas dentro del sitio.
- Medir el uso de la prueba de estrés `?debug=cinta`.

---

## Criterios de aceptación

- [ ] Sin aceptar, la pestaña Red no muestra ninguna petición a Google.
- [ ] Al aceptar, GA4 en *Tiempo real* muestra la visita y los eventos `copiar_skills`, `dar_vuelta_tarjeta` y `contacto`.
- [ ] Search Console se verifica con la etiqueta de GA4 (spec 02).
- [ ] El job de validación del Measurement Protocol pasa sin `validationMessages`.
- [ ] Con GA caído, bloqueado o lento, la página funciona entera y sin errores en la consola.
- [ ] El monitoreo abre un issue `caida` cuando el sitio no responde y lo cierra cuando vuelve.
- [ ] Lint, cobertura 100 % y E2E en verde.

## Preguntas abiertas para la persona

1. Falta el ID de medición `G-…`. Lo obtienes al terminar de crear la propiedad en analytics.google.com.
2. Para la validación contra Google hace falta un **secreto de la API de Measurement Protocol** (`GA_API_SECRET`). Lo creas en GA y lo guardas tú en *Settings → Secrets and variables → Actions*. Nunca lo pegues en el chat.
