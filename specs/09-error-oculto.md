# SPEC 09 — "El error oculto": convertir el zigzag de la cinta en un juego

> **Estado:** Borrador
> **Aprobado por:** —
> **Depende de:** SPEC 03 (eventos con consentimiento) y SPEC 07 (datos personales)
> **Fecha:** 2026-12-16
> **Objetivo:** Que el zigzag de la cinta, que aparece cuando la tarjeta gira muy rápido, sea un **easter egg**: quien lo provoca suma puntos según la velocidad del giro y, cuando la tarjeta se calma, ve **fuegos artificiales** y su **puntaje** con un "¡Congratulations! Encontraste el error oculto". Es un guiño de QA: encontrar el bug es el premio.

---

## Por qué existe este spec

Manuel grabó la pantalla el 2026-12-16 (20 s, Chrome en escritorio). Al lanzar la tarjeta con fuerza, sale disparada hacia arriba, gira varias vueltas y la cinta se retuerce en **picos en zigzag**: más picos y más largos cuanto más rápido gira. Manuel pidió **no arreglarlo**, sino crear una interacción con él, siguiendo el estilo visual del sitio.

Es el mismo fenómeno que mide `strapStats` (quads torcidos o invertidos y saltos del vector lateral). Dentro del rango normal de uso sigue sin aparecer: las pruebas de estrés de la cinta (3000 poses) no cambian. Solo aparece con un giro extremo.

---

## Alcance

**Dentro:**

1. **Medir antes de diseñar** (agente `@cinta-estres`):
   - reproducir el lanzamiento del video con Playwright (arrastre rápido y soltar) y registrar por frame `strapStats` (`twisted`, `reversed`, `maxSideJump`) y la velocidad angular de la tarjeta (`angvel` de Rapier);
   - con esos datos se fijan dos umbrales:
     - `ZIGZAG_ON`: velocidad angular desde la que el zigzag es visible;
     - `CALMA`: velocidad bajo la cual la tarjeta está quieta.
   - Los números medidos quedan en esta spec antes de implementar.
2. **Detector `src/lib/hiddenBug.js`**, con lógica pura y probada al 100 %:
   - estados `inactivo → girando → terminado`;
   - **puntos:** mientras el zigzag está activo, se suma `velocidad angular × tiempo × 10`, redondeado. Girar más rápido o por más tiempo da más puntos;
   - **fin:** la tarjeta queda en `CALMA` durante 1,2 s seguidos;
   - un giro corto, de menos de 0,5 s en zigzag, no cuenta, para que no se active por accidente.
3. **Contador en vivo:** mientras gira aparece una píldora con el texto "🐞 +123", en el estilo de los botones del sitio: borde gris, fondo negro, texto blanco y la misma tipografía. Usa `aria-live="polite"` con un anuncio cada vez que sube de a 100, no en cada frame.
4. **Al terminar:**
   - **Fuegos artificiales en blanco y negro**, dibujados en un `<canvas>` 2D encima de la escena: partículas blancas y grises, con estelas que se desvanecen, durante unos 2,5 s. Sin colores, como exige la regla del blanco y negro. Si hay `prefers-reduced-motion`, no hay animación, solo un destello estático.
   - **Tarjeta de puntaje** con el estilo de `.card`:
     - título "¡Congratulations!";
     - "Encontraste el error oculto";
     - el puntaje en grande;
     - "Tu mejor puntaje en esta visita: N";
     - botones "Otra vez" (cierra y deja jugar de nuevo) y "Cerrar". Se cierra también con Escape, y el foco queda dentro mientras está abierta.
   - Una línea de QA: "Lo encontraste como lo haría un tester: llevando el sistema al extremo."
5. **Analítica:** evento `error_oculto` con `{ puntos }`, solo con consentimiento (spec 03).
6. **Rendimiento:** el detector corre dentro del `useFrame` que ya existe en `Band.jsx` y no crea objetos por frame. El canvas de fuegos se monta solo al terminar y se desmonta al cerrar.
7. **Pruebas:**
   - unitarias del detector: umbrales, el giro corto, la suma de puntos, el fin por calma y el reinicio;
   - unitarias de los componentes: el contador, la tarjeta de puntaje, Escape, el foco y el modo de movimiento reducido;
   - unitarias de la analítica;
   - E2E: un lanzamiento simulado activa el contador, al calmarse aparecen los fuegos (el canvas existe) y la tarjeta con un puntaje mayor que 0, "Otra vez" reinicia, y en móvil se ve sin desbordes. Las pruebas de la cinta en uso normal siguen en verde.

**Fuera:**

- **Arreglar el zigzag.** Por decisión de Manuel, queda como parte del juego.
- Un ranking global o compartir el puntaje en redes, porque necesitaría un servidor y datos personales.
- Sonido.

---

## Datos personales

Ninguno. El puntaje vive en memoria mientras dura la visita: no se guarda en `localStorage` ni en cookies, así que no hace falta pedir consentimiento ni cambiar el aviso de privacidad. El evento `error_oculto` lleva solo un número.

---

## Criterios de aceptación

- [ ] Los umbrales `ZIGZAG_ON` y `CALMA` están medidos con `@cinta-estres` y anotados aquí.
- [ ] Un giro extremo suma puntos según su velocidad; al calmarse salen fuegos artificiales en blanco y negro y la tarjeta "¡Congratulations! Encontraste el error oculto" con el puntaje.
- [ ] Un movimiento normal o un giro corto no activan nada.
- [ ] Con `prefers-reduced-motion` no hay animación de fuegos.
- [ ] Accesible: anuncio por `aria-live`, foco dentro de la tarjeta de puntaje y cierre con Escape.
- [ ] Blanco y negro, 100 % de cobertura y E2E en verde, incluidas las de la cinta en uso normal.

---

## Preguntas abiertas para la persona

1. **Contador en vivo** mientras gira: ¿lo mostramos (recomendado, da pistas de que hay algo) o el puntaje aparece solo al final, como sorpresa?
2. **Pista para descubrirlo:** ¿lo dejamos 100 % oculto o agregamos una pista discreta? Por ejemplo, en la consola del navegador: "🐞 Hay un error oculto en la cinta. ¿Lo encuentras?". Sería un guiño para otros QA y desarrolladores.
3. **Texto de la tarjeta:** ¿"¡Congratulations!" en inglés, como lo pediste, o "¡Felicitaciones!"?
