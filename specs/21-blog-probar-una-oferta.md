# SPEC 21 — Artículo: probé una oferta de trabajo antes de firmarla

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-24 ("Ok adelante agrega imagenes oh iconos cuando inicies el blog"), sobre la propuesta de diseño. La sección de la red de antecedentes la pidió el mismo día.
> **Depende de:** SPEC 08 (blog), SPEC 16 (imagen para compartir, `src/styles/blog-diagramas.css`), SPEC 17 (vistas Visual y Analítica)
> **Fecha:** 2026-12-24
> **Objetivo:** contar cómo se analiza una oferta laboral con técnicas de QA y mostrar que el trabajo de un QA no termina en automatizar: también conecta el negocio, las cifras, el marketing, la presencia en buscadores y el contrato.

---

## Por qué existe este spec

El caso muestra pensamiento crítico y análisis de riesgos, que las notas actuales explican pero no aplican fuera del software. También le sirve a quien busca trabajo.

## Alcance

1. **Artículo** `content/investigacion/probar-una-oferta-laboral.md`, con las dos vistas de la spec 17, preguntas frecuentes, fuentes e imagen para compartir.
2. **Vista de informe** (`visual.tipo: informe`): oferta marcada, decisión, requisitos, casos de prueba, red de antecedentes, hipótesis, bloques de tarjetas y lista. Los artículos sin `tipo` siguen igual.
3. **Red de antecedentes:** un dibujo SVG hecho con los datos del artículo. Cada antecedente es un nodo y cada pregunta nace donde se unen dos o tres. Debajo, una lista numerada dice lo mismo con palabras.
4. **Íconos propios** en SVG, en el color del texto, sin recursos de otros dominios.
5. **Lista de verificación** con contador, copiar y borrar. Las marcas no se guardan ni se envían. Sin JavaScript, las casillas igual se pueden marcar.

## Fuera de alcance

- Nombrar a la empresa, mostrar capturas o citar textualmente su sitio o su contrato.
- Medir el SEO, las visitas o las ventas de la empresa: el artículo dice que no se midieron.
- Opinión legal sobre el contrato.

## Datos personales y confidencialidad

- La empresa, el rubro, las fechas y todas las cifras están cambiados, y el artículo lo avisa en las dos vistas. "Acme Solar" es ficticia.
- El nombre real no aparece en el repositorio, en los commits ni en los PR.
- El artículo no afirma que la empresa engañe a nadie: distingue lo que falla de lo que no concluye.
- La lista no usa `localStorage`, cookies ni red.

## Criterios de aceptación

- [x] El artículo de agentes de IA conserva su vista sin cambios.
- [x] Un campo mal escrito, un ícono inexistente o una conexión a un nodo que no existe detienen el build con un mensaje en español.
- [x] El resultado de cada caso se lee en texto, no solo en color o ícono.
- [x] Sin scroll horizontal en móvil, sin errores en consola y sin violaciones de CSP.
- [x] Cobertura de 100 %, lint y build sin errores.
