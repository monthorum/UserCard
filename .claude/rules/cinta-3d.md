---
paths:
  - "src/components/badge/**"
  - "tests/unit/strap*.js"
  - "tests/unit/band.test.jsx"
  - "tests/unit/cardFlip.test.js"
  - "src/assets/card.glb"
---

# La cinta y la tarjeta 3D

**La malla de la cinta** está en `strapPath.js` (puntos y vectores laterales) y `ribbonGeometry.js` (los cuadros):

- Es una tira de cuadros, nunca una línea que mira a la cámara: meshline dibujaba triángulos en la unión.
- El lateral se lleva por **transporte paralelo** desde el cuello hacia abajo. Nunca uses `tangente × eje de la cámara`: se da vuelta cuando la cinta apunta a la cámara y dibuja moños de dos triángulos (issue #34).
- `curve.updateArcLengths()` va en **cada cuadro**. Los puntos de control se mueven en su lugar, y con la tabla vieja `getSpacedPoints()` devuelve tramos disparejos.
- La torsión se reparte pareja a lo largo de la cinta. Su rama de ±2π se elige con `yawHint`, que es el giro continuo de la tarjeta.
- **El límite de curva de lado** (`limitInPlaneBend`) va antes y después del suavizado. Una tela no se dobla de canto.

**El lazo cosido** (variantes a y c):

- Abraza la barra **medida en el GLB**:
  - `BAR_CENTER` en y 1,553 y z −0,049;
  - el tubo tiene radio 0,013;
  - la barra está girada 21° (`BAR_YAW`).
  - Si cambia `card.glb`, se vuelve a medir.
- La bisagra (`hingeLoop`) gira el lazo hacia la cinta, hasta 100° de inclinación y 70° de ladeo. Esto evita el pico cuando se empuja la tarjeta hacia arriba.
- El pespunte negro en caja con X sale de `createStitchMap`. Va sobre las dos capas.

**Pruebas:**

- `?debug=cinta` publica en `window.__strapStats` lo peor que tuvo la malla en cada cuadro: `maxTwisted`, `maxReversed` y `maxSideJump`.
- La E2E "Cinta llevada al extremo" exige `maxTwisted` 0 y `maxReversed` como máximo 1.
- La prueba unitaria de estrés usa 3000 poses con semilla fija.
- **Nunca se suben los umbrales para que pase una prueba.**

**QR y giro:**

- El QR del reverso apunta a `profile.contact.linkedin`. `tests/unit/cardQr.test.js` lo decodifica desde la textura del GLB.
- La E2E lo decodifica desde el render 3D, tras dar vuelta la tarjeta.
