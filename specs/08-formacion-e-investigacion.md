# SPEC 08 — Sección "Formación e investigación" (ISTQB y caso Ariane 5)

> **Estado:** Borrador
> **Aprobado por:** —
> **Depende de:** SPEC 02 (SEO/AEO y prerender) y SPEC 03 (eventos)
> **Fecha:** 2026-12-16
> **Objetivo:** Mostrar en una sección aparte la formación ISTQB de Manuel y su investigación propia. Como primer caso va el fallo del Ariane 5, con un resumen hecho con IA y marcado como tal, para demostrar criterio de QA más allá del CV.

---

## Por qué existe este spec

Manuel pidió agregar una sección con el curso ISTQB que hizo y su investigación propia, enlazando su presentación en Gamma: https://ariane-5-cuando-un-simpl-wk4qx1q.gamma.site/

La presentación cuenta:

- el vuelo 501 del 4 de junio de 1996, que se destruyó a los 37 segundos;
- la causa, que fue software reutilizado del Ariane 4;
- las lecciones de pruebas de integración;
- material de estudio del ISTQB CTFL: niveles, técnicas, riesgos, defectos y normas ISO/IEC/IEEE 29119 y 25000.

Hoy `profile.json` menciona "ISTQB" solo como skill de metodología. No hay un curso ISTQB en `certifications`.

---

## Revisión de calidad del material (antes de publicarlo)

Un portafolio de QA no puede publicar errores. Se revisó la presentación contra fuentes primarias, en particular el informe oficial de la comisión investigadora (ESA/CNES, 19-jul-1996), y hay que corregir dos cosas:

| En la presentación | Lo correcto | Fuente |
|---|---|---|
| "Una variable de 16 bits **sin signo** (máx. 65.535) se desbordó" | La conversión de un número de punto flotante de **64 bits** a un **entero de 16 bits con signo** (máx. 32.767) de la variable *horizontal bias* (BH) lanzó una excepción (Operand Error) no protegida en el SRI. Los dos SRI fallaron igual, y el computador de vuelo interpretó datos de diagnóstico como datos de vuelo. | Informe de la comisión investigadora del Ariane 501 |
| "Cuadrantes de Brian **Merrick**" | Brian **Marick** (*agile testing quadrants*) | Marick, 2003 |

Además:

- La cifra de "más de 370 millones de dólares" se presenta como estimación. Las fuentes varían entre 370 y 500 millones de dólares, según si suman la carga útil (los 4 satélites Cluster).
- La sección cita sus fuentes. La presentación de Gamma no menciona ninguna.

---

## Alcance

**Dentro:**

1. **Datos en `profile.json`**, que sigue siendo la única fuente:
   - En `certifications` (o en un nuevo arreglo `training`), el curso ISTQB con su nombre, institución y año exactos, según las respuestas de Manuel. **No se escribe "certificado ISTQB" si no rindió el examen**: se escribe "Curso preparación ISTQB CTFL".
   - Un arreglo nuevo `research` con cada investigación: `title`, `summary`, `lessons[]`, `url`, `sources[]`, `aiAssisted: true`, `year`.
   - Se valida en el build, igual que el resto (`validate-profile`).
2. **Sección "Formación e investigación"**, después de Certificaciones:
   - Una tarjeta en blanco y negro, igual que las demás, para el caso Ariane 5:
     - un resumen de 3 o 4 líneas escrito por Manuel o revisado por él;
     - las lecciones de QA: integración en condiciones reales, análisis de impacto al reutilizar software, manejo de excepciones y pruebas con rangos reales (partición de equivalencia y valores límite);
     - la relación con ISTQB: niveles de prueba, técnicas de caja negra y gestión de riesgos.
   - Una **etiqueta visible "Resumen asistido con IA · revisado por Manuel"**, por transparencia con la IA (en línea con la spec 05).
   - Botones "Ver presentación" (Gamma) y "Fuentes" (lista con enlaces oficiales). Usan `ExternalLink` y se abren en una pestaña nueva.
   - Evento GA `ver_investigacion` con el id del caso, solo con consentimiento (spec 03).
3. **SEO/AEO:**
   - JSON-LD `CreativeWork` o `ScholarlyArticle` con `author` = el `Person` de la spec 02, `about` "Ariane 5 Flight 501" y `citation` con las fuentes. El certificado o curso se marca como `EducationalOccupationalCredential` en el `Person`.
   - Una pregunta en el FAQ: "¿Qué formación en testing tiene Manuel?".
   - Una entrada en `llms.txt`.
4. **Pruebas:**
   - unitarias para el esquema `research`, la tarjeta, la etiqueta de IA, los enlaces y el evento, con 100 % de cobertura;
   - E2E: la sección se ve en escritorio y móvil, el enlace a Gamma tiene `rel="noopener noreferrer"` y el contenido aparece sin JS en el HTML prerenderado.

**Fuera:**

- Incrustar la presentación de Gamma (iframe): rompería la CSP `default-src 'self'` y cargaría otro dominio sin consentimiento. Solo se enlaza.
- Copiar el material de estudio ISTQB completo. El syllabus tiene derechos del ISTQB y aquí solo se resume.

---

## Datos personales

Ninguno nuevo. El evento `ver_investigacion` lleva solo el id del caso.

---

## Criterios de aceptación

- [ ] `profile.json` trae el curso ISTQB con su nombre, institución y año confirmados por Manuel, y el caso Ariane 5 en `research`.
- [ ] La sección muestra el resumen corregido (64 bits → 16 bits con signo), las lecciones, la etiqueta de IA, el enlace a Gamma y las fuentes.
- [ ] JSON-LD válido, el FAQ y `llms.txt` actualizados.
- [ ] Blanco y negro, 100 % de cobertura y E2E en verde.

---

## Preguntas abiertas para la persona

1. **El curso ISTQB** (Manuel, 2026-12-16: "fue hecho en Udemy pero perdí el acceso"). Mientras no recupere el acceso, se publica sin enlace de verificación: "Curso de preparación ISTQB CTFL · Udemy · <año>", sin la palabra "certificado". Si recupera la cuenta, se agrega la URL del certificado de finalización (`udemy.com/certificate/UC-…`). Falta saber:
   - el año aproximado;
   - el nombre del curso o del instructor, si lo recuerda;
   - si rindió el examen oficial CTFL. Udemy no entrega esa certificación: la da ISTQB o una entidad acreditada.
2. **Corregir la presentación en Gamma** (64 bits → 16 bits con signo, y Marick): ¿la corriges tú en Gamma o en el portafolio solo dejamos el texto corregido?
3. **¿Habrá más investigaciones?** Por ejemplo, Therac-25 o el Mars Climate Orbiter. Si es así, la sección se diseña como lista desde el principio.
