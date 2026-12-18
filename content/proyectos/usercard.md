---
proyecto: Tarjeta 3D de presentación
titulo: 'UserCard: portafolio 3D con QA al 100 %, versiones firmadas y privacidad por ley'
descripcion: 'Cómo se construyó este portafolio con agentes: specs aprobadas, física 3D medida, 100 % de cobertura, E2E, versiones firmadas con Sigstore y la Ley 21.719.'
rol: 'Definí cada requisito y decisión en el chat, aprobé cada spec y cada merge, y validé los resultados. Claude Code implementó el código y las pruebas; la base de la credencial 3D viene de un artículo de Vercel (ver CREDITS.md).'
estado: en producción
repositorio: https://github.com/monthorum/UserCard
fecha: 2026-12-18
blog:
  - tecnicas-caja-negra
  - caja-blanca-y-experiencia
metricas:
  - nombre: Tiempo de la tarjeta en volver al frente (CPU ×4)
    valor: '16,9 s → 8,3 s'
    como: 'Medido con Playwright y ?debug=cinta, antes y después del arreglo del issue #60. Con CPU ×1, ×4 y ×8 ahora da 8,5, 8,3 y 8,4 s.'
  - nombre: Pruebas unitarias
    valor: '438 · 100 % de cobertura'
    como: 'Vitest con umbral del 100 % en sentencias, ramas, funciones y líneas; el CI falla si baja.'
  - nombre: Pruebas E2E
    valor: '144 en escritorio y móvil'
    como: 'Playwright sobre el build de producción (Desktop Chrome y Pixel 7), en cada PR.'
  - nombre: Release v1.1.0
    valor: '67 de 67 hashes SHA-256 OK'
    como: 'sha256sum -c sobre sitio.zip descargado del Release, más el SBOM y la atestación Sigstore con sus 3 hashes coincidentes.'
  - nombre: Versión en todas las páginas
    valor: '31 de 31 páginas iguales'
    como: 'npm run version:check compara versión y commit de cada HTML publicado con version.json.'
  - nombre: Reglas de las ramas
    valor: '0 → 2 rulesets activos'
    como: 'API de GitHub: rulesets de main y qa con checks obligatorios, verificados el 18-dic-2026.'
evidencia:
  - tipo: video
    archivo: arrastre-y-giro.mp4
    portada: arrastre-y-giro-portada.png
    subtitulos: arrastre-y-giro.vtt
    duracion: PT22S
    ancho: 960
    alto: 600
    titulo: Arrastrar la tarjeta y darla vuelta
    descripcion: 'Playwright arrastra la credencial, la suelta para que el resorte la devuelva al frente y la da vuelta para mostrar el QR. Es la misma interacción que cubren las pruebas E2E.'
  - tipo: imagen
    archivo: resorte-antes-y-despues.png
    ancho: 1200
    alto: 600
    titulo: 'El arreglo del issue #60, medido'
    descripcion: 'Gráfico de barras: con el resorte por cuadro la tarjeta tardaba 12,9 s con CPU ×1 y 16,9 s con CPU ×4; con el resorte por paso de la física tarda 8,5, 8,3 y 8,4 s con CPU ×1, ×4 y ×8.'
  - tipo: imagen
    archivo: reverso-qr.png
    ancho: 426
    alto: 720
    titulo: Reverso con el QR
    descripcion: 'El reverso de la credencial con el código QR a LinkedIn. La prueba E2E lo lee con jsQR desde el render 3D real.'
  - tipo: imagen
    archivo: versiones-movil.png
    ancho: 800
    alto: 1776
    titulo: Página de versiones en un teléfono
    descripcion: 'La página /versiones/ sin JavaScript, a 412 de ancho: cada versión con su fecha, sus cambios y sus tres compromisos verificables.'
  - tipo: imagen
    archivo: linea-de-tiempo-movil.png
    ancho: 800
    alto: 1776
    titulo: Línea de tiempo de la protección de datos
    descripcion: 'La línea de tiempo de las leyes 19.628 y 21.719 en un teléfono, sin JavaScript, con la tarjeta de la Ley 21.719 abierta y su fuente en la Biblioteca del Congreso Nacional.'
---

## El problema

Un portafolio suele ser una página bonita sin evidencia de cómo trabaja quien lo hizo. Este se pensó como una muestra de QA en sí mismo: una credencial 3D con física que se arrastra, pero también un sitio con pruebas al 100 %, publicación controlada, versiones verificables, SEO técnico y cumplimiento de la ley chilena de datos personales.

## Mi rol

Definí los requisitos y las decisiones desde el chat, muchas veces desde el teléfono: qué construir, qué aceptar y qué rechazar. Aprobé cada spec y cada merge, y revisé cada resultado. Claude Code escribió la mayor parte del código y las pruebas (79 de los últimos 100 commits de `main` son de la cuenta `claude`). La base de la credencial 3D viene de un artículo de Vercel y Paul Henschel, como dice `CREDITS.md`.

## Cómo trabajé: metodología agéntica y decisiones

**El flujo de cada cambio:**

1. **Pedido en el chat**, en lenguaje natural. El agente responde con preguntas de alternativas y una recomendación.
2. **Spec en Borrador** (`specs/NN-*.md`): por qué existe, alcance, datos personales que toca y criterios de aceptación.
3. **Aprobación:** yo la apruebo en el chat y queda escrito quién y cuándo.
4. **Implementación** en una rama `spec-NN-*`, en su propio worktree, con un commit por paso.
5. **PR a `qa`:** lint, 100 % de cobertura, build, E2E, CodeQL, revisión de dependencias y título del PR. Los checks son obligatorios.
6. **PR `qa → main`:** exige una versión nueva. Al mergear se publica en GitHub Pages y se crea un Release firmado.
7. **Errores que reporto:** se documentan como issue con la causa medida y se cierran con un comentario que explica la solución.

**Decisiones importantes:**

- **Medir antes de corregir (#60).** El CI de `main` fallaba solo en un runner lento. Se midió que la tarjeta tardaba 16,9 s en volver al frente con CPU ×4 y 12,9 s con CPU ×1: el resorte dependía de los cuadros por segundo. Un primer arreglo (escalar por tiempo) rompió la lectura del QR y se deshizo. El definitivo aplica el resorte en cada paso de la física y da 8,5, 8,3 y 8,4 s con CPU ×1, ×4 y ×8. Nunca se desactivó una prueba para pasar el CI.
- **Lo que no se puede hacer, se dice.** Pedí cookies cifradas y HttpOnly. Las de Google Analytics las crea un script en el navegador, así que HttpOnly no es posible y cifrarlas no tiene sentido. Se aplicó lo que sí protege (`Secure`, `SameSite=Strict`, cookies de sesión y consentimiento previo) y se explicó lo demás.
- **Una ley que cambia de fecha no puede estar escrita a mano.** La vigencia de la Ley 21.719 (15-oct-2027, postergada por la Ley 21.855) vive en un solo archivo. Una prueba falla si la línea de tiempo no coincide, y la página dice "situación al generar la página" en vez de "hoy".
- **Cada despliegue es una versión verificable (spec 11).** Detecté que las páginas estáticas no mostraban la versión. Ahora todas la muestran, cada despliegue a `main` exige un número nuevo y cada Release publica tres compromisos que deben coincidir antes de firmarse.
- **Comprobar, no suponer.** Una evaluación externa encontró que las reglas de las ramas no estaban activas, aunque el repositorio tenía sus archivos. Se verificó con la API, se importaron y se volvió a verificar.

## Cómo funciona

React 19 con Vite. La credencial y la cinta usan React Three Fiber y Rapier: la cinta es una cadena de cuerpos físicos y la tarjeta mira hacia el frente con un resorte aplicado en cada paso de la simulación. El contenido sale de un solo archivo, `profile.json`, validado antes de cada build. Las páginas de privacidad, blog, proyectos, versiones y la línea de tiempo se generan como HTML estático, sin depender de JavaScript. Seguridad: CSP `default-src 'self'`, integridad SRI en cada script y hoja de estilo, y Google Analytics solo después del consentimiento.

## Cómo lo probé

- **Vitest al 100 %:** lógica de la cinta, privacidad, consentimiento, SEO, blog, versiones y páginas de proyecto.
- **Playwright (escritorio y Pixel 7):**
  - arrastrar la tarjeta y darla vuelta;
  - leer el QR del reverso con jsQR;
  - inyección bloqueada por la CSP y vuelta a 2D sin WebGL;
  - integridad SRI y páginas sin JavaScript;
  - redirecciones desde las direcciones `.html` antiguas;
  - un recorrido de todos los enlaces internos sin ningún 404.
- **Concordancia de versiones:** `npm run version:check` en cada build.
- **Cadena de suministro:** CodeQL, revisión de dependencias, OpenSSF Scorecard, acciones fijadas por SHA y Release con SBOM y atestación Sigstore.

## Evidencia

Grabada con Playwright por `e2e/evidencia/grabar-usercard.js`, que cualquiera puede volver a ejecutar sobre el build, y convertida a escala de grises.

## Resultados medidos

Cada número dice cómo se midió. Las mediciones se pueden repetir con los comandos del repositorio.

## Limitaciones conocidas

- **Gran parte del código lo escribió un agente.** Mi aporte está en las decisiones, las specs, la revisión y la validación. Eso es lo que esta página documenta y lo que puedo defender en una entrevista.
- **Las pruebas 3D corren sin GPU real** (SwiftShader en el CI): demuestran que la física y el QR funcionan, pero no miden el rendimiento en teléfonos reales.
- **Core Web Vitals y Lighthouse todavía no se miden** en el CI.
- **GitHub Pages no permite cabeceras HTTP propias:** la CSP va en una etiqueta meta y las redirecciones son `meta refresh`, no 301.
- **La v1.0.0 no adjunta el paquete de la atestación:** su firma solo está listada en GitHub.

## Qué haría distinto

Activaría las reglas de las ramas desde el primer día y las verificaría con la API, sin confiar en los archivos del repositorio. Aplicaría el resorte por paso de la física desde el inicio. Y agregaría al CI una medición de Core Web Vitals en un teléfono real o emulado con GPU.
