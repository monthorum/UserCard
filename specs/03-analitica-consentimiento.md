# SPEC 03 — Google Analytics 4 con aviso de consentimiento

> **Estado:** Borrador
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

**Fuera de alcance:**

- Google Tag Manager, Ads o remarketing.
- Un panel propio de estadísticas dentro del sitio.
- Medir el uso de la prueba de estrés `?debug=cinta`.

---

## Criterios de aceptación

- [ ] Sin aceptar, la pestaña Red no muestra ninguna petición a Google.
- [ ] Al aceptar, GA4 en *Tiempo real* muestra la visita y los eventos `copiar_skills`, `dar_vuelta_tarjeta` y `contacto`.
- [ ] Search Console se verifica con la etiqueta de GA4 (spec 02).
- [ ] Lint, cobertura 100 % y E2E en verde.

## Preguntas abiertas para la persona

1. Falta el ID de medición `G-…`. Lo obtienes al terminar de crear la propiedad en analytics.google.com.
