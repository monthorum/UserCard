# SPEC 18 — Certificados en 3D: los documentos reales, colgados de una cinta

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-22 ("Ok", en respuesta a la solicitud de aprobar el spec con lo recomendado)
> **Depende de:** SPEC 03 y 15 (consentimiento y analítica), SPEC 08 (formación), SPEC 14 (tipos de formación y CV en PDF), SPEC 16 (primera excepción al blanco y negro)
> **Fecha:** 2026-12-22
> **Objetivo:** que quien visita el sitio pueda ver los certificados de Manuel tal como son, uno por uno, en una sección 3D con el mismo lenguaje de la tarjeta, y comprobar los que tienen verificación en línea.

---

## Por qué existe este spec

Manuel pidió el 2026-12-22 en el chat "algo parecido en 3D con los certificados al igual que las tarjetas". Hoy la sección "Certificaciones y formación" es una lista de texto: nombra 7 certificados y solo uno tiene enlace para comprobarlo.

Sobre la propuesta de diseño pidió además:

- el logo de cada institución y el certificado "tal como está en los documentos";
- mejor calidad de imagen;
- el brillo de la tarjeta, para simular la luz;
- una mejor unión entre la argolla y la cinta;
- cobertura de código, pruebas de regresión y pruebas E2E, incluida la integración con Google Analytics.

El diseño está en la propuesta "Certificados en 3D" (privada). La propuesta no va al repo.

## Alcance

### 1. La sección

Va dentro de "Certificaciones y formación", encima de la lista actual. **La lista se queda**: es lo que leen los buscadores, los lectores de pantalla y quien no tiene WebGL.

- Un certificado al centro y los vecinos a los lados, colgados de la cinta.
- Cada lámina tiene la forma de su documento, horizontal o vertical.
- Controles: anterior, siguiente, **Ver reverso** / **Ver frente**, **Ver en grande** y, si existe, **Abrir la verificación**.
- También se arrastra para girar, se toca para dar vuelta, se toca un vecino para ir a él y se usan las flechas del teclado.
- **Reverso:** nombre, institución, fecha, duración si el documento la dice, código y QR si hay enlace de verificación. El QR se genera desde `url`, no se copia del documento.
- **Ver en grande:** un `<dialog>` nativo con la imagen completa. Se cierra con Escape y devuelve el foco al botón.

### 2. La escena 3D

- Componentes nuevos en `src/components/certificados/`, cargados con `lazy()` cuando la sección se acerca a la pantalla. No se cargan al abrir el sitio.
- **No toca** `src/components/badge/**`: la tarjeta principal queda igual.
- **Unión de la cinta:** la cinta da la vuelta en una argolla en D y se cierra con un remate metálico. Un giratorio une la argolla con la pinza.
- **Brillo:** la misma capa brillante de la tarjeta (`clearcoat`) con franjas de luz alrededor. Las franjas solo se reflejan: no aclaran el papel, para que el texto se siga leyendo.
- Solo se cargan las texturas de la lámina actual y sus vecinas. Las lejanas se liberan.
- Se dibuja solo cuando algo se mueve y la sección está a la vista.
- Con `prefers-reduced-motion` no hay balanceo ni transición.
- Sin WebGL, o si la escena falla, se ve la lista de siempre con el botón "Ver en grande".

### 3. Los documentos

Recomendación: publicar los 13 que apoyan el trabajo en QA.

| # | Documento | Tipo | Institución | Fecha | En `profile.json` |
|---|---|---|---|---|---|
| 1 | Técnico de Nivel Superior en Programación Computacional | título | Instituto Profesional AIEP | 2020-01-03 | No |
| 2 | Scrum Master | certificación | Scrum Manager | 2021-11-15 | Sí |
| 3 | Scrum Foundation Professional Certificate (SFPC) | certificación | CertiProf | 2020-10-28 | Sí |
| 4 | Diplomado en Gestión de Proyectos TI (Magna Cum Laude) | diplomado | Universidad Andrés Bello | 2021-02-18 | Sí |
| 5 | Claude 101 | curso | Anthropic | 2026-04-23 | Sí |
| 6 | Performance Testing en NodeJS con k6 | curso | Platzi | 2024-12-09 | Sí, con otro nombre |
| 7 | Desarrollo web: Control de calidad automatizado | curso | LinkedIn Learning | 2025-05-03 | Sí |
| 8 | Seguridad defensiva: OWASP como framework | curso | LinkedIn Learning | 2025-05-10 | Sí |
| 9 | Seguridad ofensiva: Bash para pentesting | curso | LinkedIn Learning | 2025-05-22 | No |
| 10 | Introducción al pentesting | curso | Platzi | 2025-01-18 | No |
| 11 | Domina Go: Test de código | curso | LinkedIn Learning | 2025-05-02 | No |
| 12 | Docker: Fundamentos | curso | Platzi | 2024-12-17 | No |
| 13 | Docker avanzado | curso | Platzi | 2025-01-02 | No |

Quedan fuera: Terminal, Backend Developer, Visualización de datos, SEO, IA con Python, ChatGPT y las dos asistencias de Desafío Latam. La captura de IBM no se usa: es la página del curso, no una credencial emitida a su nombre.

### 4. Los datos

`src/data/profile.json` sigue siendo la única fuente. Cada certificación suma campos opcionales que valida `validateProfile`:

- `image`: ruta del WebP dentro del sitio, con `width` y `height`.
- `date` (`AAAA-MM-DD`): tiene que coincidir con `year`.
- `code`: código o folio impreso en el documento.
- `duration`: solo si el documento la dice.

Se suma el tipo `título`, que va primero en el orden. El CV en PDF, el JSON-LD y `llms.txt` salen de los mismos datos, así que también cambian. `updatedAt` se actualiza.

### 5. Las imágenes

- Van en `public/certificados/` como WebP, hechas desde el PDF original cuando existe.
- Cada imagen se carga cuando hace falta. Peso máximo: 300 KB cada una.
- Sin metadatos.

### 6. Color

Segunda excepción a la regla de blanco y negro: **solo las imágenes de `public/certificados/`** llevan color, porque un certificado se muestra como es. Controles, cinta, metal, fondo y reversos siguen en grises, y la prueba de blanco y negro suma los archivos nuevos.

### 7. Analítica

Con `track()`, que no envía nada sin consentimiento:

| Evento | Cuándo | Parámetros |
|---|---|---|
| `ver_certificado` | la lámina queda al centro por una acción de la persona. La primera, cuando media sección está a la vista (una vez por visita) | `certificado` (identificador), `tipo` |
| `dar_vuelta_certificado` | se ve el reverso o el frente | `certificado`, `lado` |
| `ampliar_certificado` | se abre "Ver en grande" | `certificado` |
| `verificar_certificado` | se abre la verificación | `certificado` |

Manuel confirmó en el chat el 2026-12-22 que **cada una de las tarjetas** tiene que quedar medida. Se usa la propiedad de Google Analytics que el sitio ya tiene.

Los parámetros son categorías fijas. Nunca llevan el código del certificado ni texto libre. La página de privacidad suma estos eventos si hoy los enumera.

## Datos personales

**Los PDF originales de AIEP y UNAB traen impreso el RUT de Manuel, y el QR de UNAB también lo lleva dentro.** El repo es público y su historial no se borra, así que:

- Los PDF originales **nunca** entran al repo. Solo las imágenes ya limpias.
- En AIEP y UNAB se borra el RUT impreso. En UNAB se tapa el QR, con la leyenda "QR oculto".
- Antes del primer commit con imágenes se revisa cada una a la vista, y se decodifican sus QR.
- Una prueba automática lee los QR de todas las imágenes publicadas y falla si alguno contiene algo con forma de RUT.
- Las firmas manuscritas de AIEP y UNAB se difuminan: son de terceros y, a esa resolución, se podrían copiar.

## Pruebas

**Unitarias (100 % de líneas, ramas, funciones y sentencias, sin excluir archivos):** validación de los campos nuevos, orden con `título`, datos del reverso, navegación circular, giro, carga y liberación de texturas, eventos y respaldo sin WebGL.

**Regresión:**

- La tarjeta principal: sus pruebas de cinta, giro, QR y estrés pasan sin cambios.
- El panel de cookies se abre, se cierra con Escape y sigue por encima de la sección nueva.
- La lista de certificados, el CV en PDF, el JSON-LD y `llms.txt` dicen lo mismo que `profile.json`.
- Blanco y negro en todo, salvo las imágenes de certificados.
- Cero violaciones de CSP.

**E2E, en escritorio y móvil:**

- Recorrer todos los certificados con botones, teclado, toque y arrastre.
- Dar vuelta y leer el QR del reverso desde la pantalla: tiene que llevar a la dirección de `profile.json`.
- "Ver en grande": abrir, cerrar con Escape y recuperar el foco.
- Movimiento reducido, sin WebGL y sin desborde horizontal a 390 px.
- La escena no se descarga hasta que la sección se acerca.

**E2E de Google Analytics** (con las peticiones interceptadas, sin enviar datos reales):

- Sin responder al panel, o al rechazar: ninguna petición a Google al usar los certificados.
- Al aceptar: se mide cada una de las tarjetas, y cada acción envía su evento una sola vez, con los parámetros de la tabla y nada más.
- Al retirar el consentimiento: se deja de enviar.

## Fuera de alcance

- Cambiar la cinta o la tarjeta principal.
- Una página propia para cada certificado.
- Comprobar en cada build que las verificaciones externas respondan.

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Publicar el RUT por error | Revisión a la vista antes del commit, prueba automática de los QR y originales fuera del repo. |
| Dos escenas 3D en un teléfono modesto | La segunda se carga tarde, se dibuja solo a la vista y libera las texturas lejanas. |
| Un certificado con alias o sin nombre no convence | Se intenta reemplazar antes de publicar (pregunta 2). El sitio no afirma nada que el documento no diga. |
| Que un curso parezca una certificación | El tipo se ve siempre junto al nombre (spec 14). |

## Preguntas (decididas al aprobar: se toma lo recomendado)

1. ¿Se publican los 13 de la tabla o los 21? **Recomendado: los 13.**
2. Los 4 de Platzi (6, 10, 12 y 13) dicen "Monthorum MC", y tres de LinkedIn Learning (7, 8 y 11) no llevan nombre. ¿Manuel los descarga de nuevo antes de publicar? **Recomendado: sí.** Si no, se publican como están y se reemplazan después. **Decidido por Manuel en el chat el 2026-12-23:** se publican así, porque "Monthorum" es su alias.
3. ¿Se difuminan las firmas de AIEP y UNAB? **Recomendado: sí.**

## Hallazgos durante la implementación

Ninguno llegó al sitio publicado: todos aparecieron antes del merge.

| # | Hallazgo | Cómo se detectó | Causa | Arreglo |
|---|---|---|---|---|
| 1 | El CV en PDF pasó de 2 a 3 páginas | Prueba unitaria "el PDF es A4, de 1 o 2 páginas" | El CV escribe un renglón por certificado, y el perfil pasó de 7 a 13 | Los cursos van juntos, un renglón por institución. No se cambió el límite de la prueba. El CV vuelve a 2 páginas |
| 2 | Los PDF originales de AIEP y UNAB traen el RUT impreso, y el QR de UNAB lo lleva dentro | Revisión de cada documento a la vista y lectura de sus QR | Los emite así cada institución | Se borró de las imágenes antes del primer commit. Una prueba E2E lee los QR publicados y falla si alguno contiene un RUT |
| 3 | El brillo quemaba el papel blanco y borraba el texto | Captura de pantalla de la propuesta | Las franjas de luz también sumaban luz pareja a la lámina | Las franjas solo se reflejan. Una prueba unitaria revisa el sombreador |
| 4 | La primera tarjeta no se medía si la persona solo miraba | Manuel pidió en el chat que cada tarjeta quede medida | El evento salía solo al cambiar de tarjeta | Se mide cuando media sección está a la vista, una vez por visita |
| 5 | Las E2E nuevas fallaban por tiempo y por memoria | Primera ejecución de la suite | Sin tarjeta gráfica cada cambio tarda unos 2 s, y el lector de QR de la prueba copiaba la captura como una lista de números | Más tiempo en esas pruebas y lectura en grises. La app no cambió |
| 6 | Sin WebGL quedaba un lienzo 3D vacío en la página | Regresión: la E2E "sin WebGL muestra un aviso y el perfil sigue visible", en escritorio y móvil | El visor creaba el lienzo oculto aunque no se fuera a usar | El lienzo solo existe si hay WebGL. No se cambió la prueba |
| 7 | Un arrastre largo y rápido daba la vuelta completa y dejaba la misma cara | CI del PR #107, E2E "en la escena…" en móvil | Al soltar se sumaba el impulso aunque el dedo ya hubiera dado vuelta la lámina | Si el arrastre ya cambió de cara, el impulso no suma. Prueba unitaria con varias velocidades |
| 8 | En un equipo lento la animación se veía en cámara lenta | Tres E2E del CI (sin tarjeta gráfica) fallaron o agotaron su tiempo en el PR #107 | Cada cuadro avanzaba como máximo 33 ms, aunque hubiera pasado más tiempo. La causa explica las fallas, pero no se pudieron repetir en local | La animación sigue el tiempo real, en pasos cortos. Prueba unitaria a 60, 10 y 2 cuadros por segundo |
| 9 | Las E2E nuevas esperaban a ciegas, y leer el QR en otra pestaña empeoró la prueba | Segunda corrida del CI del PR #107 | Una pausa fija supone cuánto tarda el equipo. Abrir otra pestaña puede dejar en pausa la animación de la principal | La escena avisa cuándo está quieta (`data-moving`) y la prueba espera esa señal. El QR se lee en la misma página |
| 10 | Cuatro defectos menores: fecha imposible aceptada, imagen pintada dos veces, Alt+← no volvía atrás, impulso conservado tras una pausa (issue #111) | Revisión de código del PR #110 | Una por defecto, en el issue | Los cuatro corregidos, cada uno con su prueba, y una comprobación nueva: la cinta no se quiebra al girar |

## Criterios de aceptación

- La sección muestra los documentos aprobados, con su forma, su color y su reverso.
- Ninguna imagen, dato ni archivo del repo contiene el RUT.
- La lista de texto sigue visible y completa.
- Las cuatro interacciones se miden solo con consentimiento.
- Lint, cobertura al 100 %, build, E2E en escritorio y móvil, y `version:check` en verde.
