# SPEC 22 — Artículo con cómic interactivo: ¿Y el pan de Pascua?

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, en el chat el 2026-12-24 a las 08:36
> **Depende de:** SPEC 08 (blog), SPEC 16 (imagen para compartir, `src/styles/blog-diagramas.css`), SPEC 17 (vistas Visual y Analítica)
> **Fecha:** 2026-12-24
> **Versión prevista:** 1.9.0
> **Objetivo:** publicar el artículo "Decidir con lo que hay" completo, con una tercera vista, Juego, que es un cómic donde quien lee decide y llega a uno de 17 finales. La idea que queda: lo mismo ocurre en las pruebas.

---

## Por qué existe este spec

Manuel escribió el artículo y pidió el 2026-12-24 en el chat convertirlo en un cómic con decisiones, "como una matriz de prueba", donde cada camino tenga un resultado distinto. El artículo explica cómo se diseña una prueba con controles. El juego lo hace vivir: cambiar una sola condición cambia lo que se puede concluir.

El diseño y el guion están en la propuesta "Juego en el blog" (privada), revisada con Manuel línea por línea.

## Alcance

### 1. El artículo

- `content/investigacion/decidir-con-lo-que-hay.md`, con el texto completo de Manuel en la vista Analítica.
- Vista Visual con el resumen, las tres lecturas de la simulación y la decisión.
- Aviso de escenario ficticio visible en las tres vistas.
- Preguntas frecuentes, fuentes de las cifras físicas (velocidad de las ondas en el hielo y del sonido en el aire frío) e imagen para compartir. Una cifra sin fuente que la respalde se corrige o se quita.

### 1.1. Sección "Cómo se hizo" (vista Analítica)

Pedida por Manuel el 2026-12-24. Va escrita en texto y en tablas, sin depender del juego. En la vista Visual queda un resumen corto.

- **El proceso de creación**, como línea de tiempo, con lo que cambió en cada etapa y por qué:
  1. *El texto:* el artículo de Manuel sobre decidir con lo que hay.
  2. *La matriz:* cuatro decisiones de dos opciones dan 16 combinaciones; bajar a pie suma la 17. Cada una tiene su resultado.
  3. *El estilo:* de un cómic en rojo a blanco y negro, para que se vea como parte del sitio.
  4. *Las ilustraciones:* imágenes con IA, separadas en capas para mover cada viñeta por su cuenta.
  5. *La historia:* no se entendía el origen del problema, así que se rehízo el prólogo. Llegaron los personajes, el humor y la Navidad.
  6. *Los personajes:* Clintongs finge saberlo todo por miedo a equivocarse y Wilssoons se burla con cariño. Los dos cambiaron con cada lectura.
  7. *El contraste:* dos agentes de otras IA propusieron guiones. Se tomó una parte y se descartó lo que rompía la lógica.
  8. *La edición:* Manuel leyó frase por frase y pidió quitar, cambiar o acortar. Varios de los mejores chistes son suyos, como "No se me ocurrió".
  9. *El final:* el ¡PLOP!, el paracaídas y el pingüino.
  10. *Las pruebas:* los 17 caminos recorridos después de los cambios de guion y de dibujo.
- **Lo que salió mal y cómo se arregló:** ejemplos con imagen de antes y después, como las rayas de la nube o los anteojos dobles de una ilustración.
- **Tres formas de contar lo mismo:** resumen visual, análisis completo y juego. Para quién sirve cada una y qué se pierde en cada una.
- **Otras soluciones que se evaluaron:** una imagen fija por escena, un video generado con IA, ilustrar todo a mano en SVG y usar completo el guion de otra IA. De cada una se dice por qué se descartó o qué parte se aprovechó.
- **Método agéntico:** la persona define el objetivo, el tono y los personajes, y decide. El agente propone, construye, prueba y corrige. Ciclo: pedido, borrador, prueba automática, revisión de la persona y corrección. Dos agentes de otras IA propusieron versiones del guion, que se compararon línea por línea.
- **Quién hizo qué:** tabla de persona y agente, sin adornar. Incluye los defectos que encontró la persona y las pruebas no vieron, como las rayas en la nube de pensamiento.
- **Herramientas:** cada una con su uso real en este trabajo.

| Herramienta | Para qué se usó |
| --- | --- |
| Claude, como agente | Código, guion, revisión de propuestas y pruebas |
| Otras dos IA | Propuestas alternativas de guion; Manuel confirma cuáles fueron |
| Higgsfield (Soul 2.0 y Muse Image 2.0) | Ilustraciones |
| Python, Pillow y OpenCV | Recortes y capas para animar |
| SVG y CSS | Viñetas, globos, letras y movimiento |
| Playwright | Recorrer los 17 finales en dos tamaños de pantalla |
| Git y GitHub Actions | Spec, ramas, revisión y publicación |

- **Límites:** qué no hizo la IA, qué hubo que rehacer y qué no se midió. No se inventan tiempos ni porcentajes de ahorro.

### 2. La vista Juego

- Tercer botón del selector: Visual, Analítica, Juego. Los demás artículos siguen con dos.
- Prólogo, cinco decisiones y 17 finales: 16 combinaciones más el camino a pie.
- Cada decisión pregunta a quien lee qué debería hacer Clintongs o Wilssoons. Quien lee no es ninguno de los dos.
- Cada final muestra qué se escuchó, qué se puede concluir y qué cambia si se modifica una sola decisión. Hay una matriz con los finales ya descubiertos.
- Cierre con el ¡PLOP! y la reflexión sobre las pruebas.
- Las probabilidades se calculan en el código sobre los 70 mensajes posibles. No van escritas a mano.

### 2.1. Decisiones como cartas (mejora del 2026-12-24)

Pedida por Manuel en el chat el 2026-12-24 a las 16:45, con la 1.9.0 ya publicada: que las opciones sean cartas que se mueven y no ocupen tanto espacio, que haya menos scroll y que la respondida se oculte para dejar su lugar a las dos siguientes.

- Hay una sola decisión en pantalla. Al elegir, la carta sale y entran las dos de la decisión siguiente.
- En el celular las dos cartas van en una fila que se desliza. La segunda asoma por el borde, y dos botones debajo sirven para ver una carta y, cuando ya está al frente, para elegirla. También se elige tocando la carta.
- En el celular, el botón «Elegir» de adentro de la carta no se muestra, porque repetía los de abajo (pedido por Manuel en el chat el 2026-12-24 a las 21:30). En una pantalla ancha se mantiene.
- En una pantalla ancha se ven las dos a la vez.
- Arriba queda el avance (`Decisión 2 de 5`) y un botón para cambiar la anterior. Al final se lista el camino completo.
- Con `prefers-reduced-motion` las cartas cambian sin animación.
- Medido a 390 px de ancho: cada decisión pasa de entre 1.232 y 1.736 px de alto a entre 706 y 858 px, y ya no se acumulan.

### 3. Tono

- Clintongs, el hermano mayor, habla en serio y no nota el sarcasmo. Wilssoons, el menor, es quien bromea y quien pregunta por el pan de Pascua.
- Los garabatos van solo con símbolos.
- El texto respeta las palabras prohibidas del blog.

### 4. Código

- Todo en `src/comic/`, separado por responsabilidad: reglas (puras y síncronas), guion (solo datos, congelados), dibujo (SVG) y control de la página.
- Clases con una responsabilidad, camelCase, campos privados y tipos en JSDoc. Se exporta solo lo que otro archivo usa.
- El build genera `blog/comic.js` y `blog/comic.css`, que se cargan solo en este artículo.
- Un guion incompleto detiene el build con un mensaje en español: falta un final, una decisión o una imagen.

### 5. Imágenes

- Las 30 imágenes de la propuesta, en blanco y negro, en `public/blog/decidir-con-lo-que-hay/`. Suman 1,2 MB.
- Se descargan solo al abrir la vista Juego.
- El artículo dice que las ilustraciones se hicieron con IA (Higgsfield) y se editaron.

## Fuera de alcance

- Sonido, video, puntaje o ranking.
- Guardar el avance entre visitas.
- Traducir el cómic.
- Cambiar los artículos ya publicados.

## Datos personales y confidencialidad

- No trata datos personales. Los finales descubiertos viven en memoria y se pierden al recargar: sin `localStorage`, cookies ni red.
- Sin eventos nuevos de analítica.
- Los personajes, la estación y las lecturas son inventados.

## Derechos de las imágenes

- Los términos de uso de Higgsfield (sección 4.4, revisados el 2026-12-24) dicen que la empresa no reclama la propiedad de lo generado ni restringe su uso comercial.
- Su tabla de precios marca el uso comercial como no incluido en el plan gratuito, según fuentes de terceros. El artículo no vende nada. Manuel decide si publica con esa diferencia a la vista.
- Los personajes son propios y ninguna imagen lleva marca de agua.

## Seguridad y accesibilidad

- CSP sin cambios: sin estilos en línea, sin scripts en línea y sin recursos de otros dominios. La propuesta usa estilos en línea; aquí pasan a clases.
- Se juega completo con teclado y con lector de pantalla: el foco y el anuncio pasan al final nuevo.
- Botón para pausar. Con `prefers-reduced-motion` las viñetas aparecen quietas.
- Sin JavaScript no aparece el juego: se lee una tabla con las 17 combinaciones y su resultado.

## Plan de pasos

1. Reglas y guion, con sus pruebas unitarias.
2. Dibujo, estilos e imágenes.
3. Artículo, tercera vista y build.
4. E2E: los 17 caminos, móvil, teclado, movimiento reducido, sin JavaScript y CSP.
5. Imagen para compartir y evidencia.

## Criterios de aceptación

- [x] El artículo se lee completo en la vista Analítica.
- [x] La sección "Cómo se hizo" nombra las soluciones evaluadas, el método, las herramientas y los límites, y se entiende sin abrir el juego.
- [x] Los 17 caminos llegan a 17 finales distintos, a 390 y 1000 px, sin scroll horizontal ni errores en consola.
- [x] Las probabilidades del juego coinciden con las del artículo.
- [x] Ninguna imagen del cómic se descarga antes de abrir la vista Juego.
- [x] Sin violaciones de CSP ni estilos en línea en el HTML servido.
- [x] Se completa un camino entero solo con teclado.
- [x] Los artículos anteriores no cambian.
- [x] Las decisiones van de a una, en cartas que se deslizan en el celular, y la respondida deja su lugar a la siguiente (mejora 2.1).
- [x] El título de cada final se lee: tinta oscura sobre papel claro.
- [x] Cobertura de 100 %, sin archivos excluidos; lint y build sin errores.
