---
proyecto: Arcade Vault
titulo: 'Arcade Vault: QA con Spec-Driven Development y subagentes de Claude Code'
descripcion: 'Cómo se construyó y probó Arcade Vault: 30 specs, subagentes, E2E, huellas de píxel, FPS medidos en Docker, SonarCloud y sus límites conocidos.'
rol: 'Partí de la base del curso de Claude Code de Fernando Herrera y la extendí con rendimiento, seguridad, móvil y 3D. Pedí y aprobé cada spec, decidí qué medir, creé 5 de los 7 subagentes y probé y revisé cada resultado. Claude Code implementó código y pruebas a partir de las specs aprobadas.'
estado: prototipo
repositorio: https://github.com/p8751771-hue/arcade-vault
fecha: 2026-12-18
blog:
  - agentes-ia-en-qa
  - niveles-y-defectos
  - estimacion-y-riesgos
metricas:
  - nombre: Cruce en el emulador Android
    valor: '40–47 → 59,5–59,7 FPS'
    como: 'Antes y después de deshacer la caché de sprites (spec 28, 10-dic-2026), misma GPU y AVD, media de los segundos 20 a 34.'
  - nombre: Renders de la cabina durante la partida
    valor: '~2,3/s → 0,03–0,15/s'
    como: 'Contador de renders de React medido por Playwright (spec 28).'
  - nombre: Cruce en contenedor (CPU ×4, 1920×1080, DPR 2)
    valor: '34,4 y 40,3 FPS'
    como: 'Informes de /perf del 10 y del 14 de diciembre de 2026 (specs/perf/informes/*.json). La spec 30 registró la diferencia como ruido de máquina, no como mejora.'
  - nombre: Criterios del spec 01 verificados
    valor: '122 de 122'
    como: 'Playwright MCP, 22-nov-2026: una carpeta por ejecución con capturas por bloque, consola y un README del resultado.'
  - nombre: Pruebas unitarias del motor (spec 32)
    valor: '48 · 100 % de líneas'
    como: 'Vitest con cobertura V8 sobre lib/arcade/engine.ts, 18-dic-2026: 100 % de líneas y funciones, 99,4 % de sentencias y 97,8 % de ramas.'
  - nombre: CRUCE en 18 tamaños de pantalla
    valor: '0 desbordes'
    como: 'Playwright con táctil y ratón, 7-dic-2026: 11 tamaños de la ficha y 7 de la partida, sin scroll horizontal, sin ranking cortado y con botones táctiles de 48 px o más.'
  - nombre: Huellas de píxel
    valor: '5 de 5 juegos idénticos'
    como: 'SHA-256 de cuadros fijos con semilla y reloj controlado (e2e/pixel.spec.ts) antes y después de cada arreglo.'
  - nombre: Vulnerabilidades en imágenes Docker
    valor: '0 críticas · 0 altas'
    como: 'Trivy en el informe de /perf del 14-dic-2026.'
  - nombre: Respuesta HTTP (k6)
    valor: 'p95 709 ms · 0 errores'
    como: 'k6 en Docker contra el build de producción, informe del 14-dic-2026.'
evidencia:
  - tipo: video
    archivo: orquestacion.mp4
    portada: orquestacion-portada.png
    subtitulos: orquestacion.vtt
    duracion: PT52S
    ancho: 660
    alto: 1020
    titulo: Un spec de punta a punta con agentes en paralelo
    descripcion: 'Grabación del spec 32, de 21 minutos resumidos en 52 segundos: el prompt, el plan, los dos subagentes en paralelo, el resumen de decisiones y los PR a qa y a main.'
  - tipo: imagen
    archivo: fps-antes-y-despues.png
    ancho: 1200
    alto: 640
    titulo: FPS por juego en dos informes
    descripcion: 'Gráfico de barras con los FPS de los cinco juegos y de Cruce sin capa CRT, el 10 y el 14 de diciembre de 2026, con CPU ×4 a 1920×1080. El segundo informe da más FPS en todos (Cruce, 34,4 y 40,3), pero la spec 30 lo registró como ruido de máquina, no como mejora.'
  - tipo: video
    archivo: teclado-al-terminar-emulador.mp4
    portada: teclado-al-terminar-emulador-portada.png
    subtitulos: teclado-al-terminar-emulador.vtt
    duracion: PT20S
    ancho: 328
    alto: 720
    titulo: Defecto encontrado en el emulador Android
    descripcion: 'Al terminar una partida en un teléfono, el campo "Tu nombre" tomaba el foco solo y abría el teclado. El agente @mobile-porter lo grabó en el emulador; el spec 22 lo corrigió.'
  - tipo: video
    archivo: cruceta-tactil-bloques.mp4
    portada: cruceta-tactil-bloques-portada.png
    subtitulos: cruceta-tactil-bloques.vtt
    duracion: PT19S
    ancho: 360
    alto: 800
    titulo: Cruceta táctil a 360 × 800
    descripcion: 'Playwright con puntero táctil: en BLOQUES el brazo de abajo de la cruceta no hacía nada. Es la evidencia "antes" del spec 21, que agregó la bajada rápida.'
  - tipo: imagen
    archivo: contacto-estados.png
    ancho: 1200
    alto: 242
    titulo: Estados del formulario de contacto
    descripcion: 'Tres de los estados verificados con Playwright MCP a 1280 px: mensaje enviado, correo no válido (código CONTACT-400-EMAIL) y servicio no disponible (CONTACT-500), con el texto del usuario conservado.'
  - tipo: imagen
    archivo: contrato-vista-3d.png
    ancho: 1200
    alto: 1022
    titulo: Contrato de la vista 3D
    descripcion: 'Diagrama del spec 16: el juego, el motor y la escena 3D, la carga diferida de three.js y la vuelta a 2D sin reiniciar si falla WebGL.'
  - tipo: imagen
    archivo: rebaja-automatica.png
    ancho: 1200
    alto: 594
    titulo: La rebaja automática cuando faltan cuadros
    descripcion: 'CULEBRA 3D con WebGL por software (unos 12 FPS). A la izquierda, el escenario completo; a la derecha, la rebaja llegó sola: sin montañas, árboles ni almenas y con aristas de 1 px, y la partida sigue igual.'
  - tipo: imagen
    archivo: culebra-cuatro-camaras.png
    ancho: 1200
    alto: 1060
    titulo: La misma jugada desde cuatro cámaras
    descripcion: 'CULEBRA en 2D y en 3D con las cámaras general, tercera persona, primera persona y libre. La lógica y la puntuación son las mismas en todas.'
  - tipo: imagen
    archivo: gamepad-tactil.png
    ancho: 1200
    alto: 554
    titulo: Gamepad táctil en horizontal
    descripcion: 'Propuesta del spec 20: cruceta, botones A, B y X, pausa y pantalla completa para jugar en teléfonos y tablets.'
---

## El problema

Una plataforma de juegos arcade con ranking tiene riesgos que un QA tradicional prueba tarde: cuadros lentos que solo se notan en ciertos equipos, cambios visuales que nadie revisa cuadro a cuadro, controles táctiles que fallan en un tamaño de pantalla y dependencias con vulnerabilidades. El objetivo fue construir el producto con un flujo donde cada cambio nace de una especificación y pasa por pruebas automáticas antes de llegar a producción.

**De dónde viene:** la base es el proyecto del curso [Claude Code: Guía completa para desarrolladores de software](https://www.udemy.com/course/claude-code-guia-completa/), de Fernando Herrera (DevTalles, Udemy), donde se construye Arcade Vault con sus juegos, Supabase, el ranking y los controles táctiles. Las skills `/spec` y `/spec-impl` también vienen de él (`Klerith/fernando-skills`). Lo tomé como punto de partida por tres razones: practicar QA sobre un producto propio, probar hasta dónde llega Claude Code con Spec-Driven Development y tener algo jugable en el portafolio.

## Mi rol

Diseñé el flujo de QA y de trabajo con agentes de Claude Code. Pedí y aprobé cada una de las 30 specs, creé 5 de los 7 subagentes, probé en el celular y en el emulador Android y revisé cada resultado antes de mergearlo.

**Lo que agregué sobre la base del curso:** rendimiento (FPS por juego y carga con k6), seguridad y calidad (Trivy y la quality gate de SonarCloud que bloquea el merge), móvil y emulador Android (gamepad táctil y evidencia en video) y las vistas 3D, junto con un juego nuevo, CRUCE. Claude Code implementó el código y las pruebas a partir de las specs aprobadas: la decisión de qué construir, cómo medirlo y cuándo algo está terminado fue mía.

## Cómo trabajé: metodología agéntica y decisiones

**El flujo de cada cambio (Spec-Driven Development):**

1. **Spec:** `/spec <tema>` escribe `specs/NN-slug.md` en estado Borrador, con por qué existe, alcance, criterios de aceptación y riesgos. No escribe código.
2. **Aprobación humana:** yo cambio el estado a Aprobado. El agente nunca lo hace.
3. **Implementación:** `/spec-impl NN` trabaja en la rama `spec-NN-*` y hace un commit por paso.
4. **Puerta de `qa`:** el PR a `qa` corre el humo E2E en Docker y la quality gate de SonarCloud.
5. **Publicación:** `main` solo acepta PR desde `qa` (check `Origen qa`).

**Cómo orquesté a los agentes:** cada spec seguía la misma secuencia: planificar, ejecutar y probar. Un agente orquestador planificaba y repartía el trabajo, y de 3 a 4 agentes trabajaban en paralelo, cada uno en su propio _worktree_, sincronizados por el orquestador (el patrón orquestador/trabajador del curso). Al final, yo probaba el resultado en el celular o en el emulador antes de mergear.

**Algo que salió mal:** con varios agentes en paralelo, más de uno se quedó pegado repitiendo la misma palabra, intentando copiarla y pegarla una y otra vez. El agente se autocorrigió, pero ese bucle cuesta tiempo y tokens. Por eso hoy pediría cambios más chicos: menos trabajo por agente y menos riesgo de que uno se trabe.

**Un spec de punta a punta, grabado (spec 32, 18-dic-2026):** le pedí a Claude Code pruebas unitarias para `lib/arcade/engine.ts` sin cambiar una línea del motor. El video de la evidencia resume la sesión de 21 minutos:

1. **Plan:** en modo plan, el orquestador escribió el spec en Borrador con 41 criterios (7 generales, 14 de entrada y 20 del ciclo) y una tabla de qué archivo escribe cada subagente y cuáles no puede tocar. Esperó a que yo lo aprobara.
2. **Base:** el orquestador dejó Vitest, las utilidades de prueba y los dos archivos de pruebas con una prueba mínima en un primer commit, para que los subagentes no se pisaran.
3. **Paralelo:** el subagente A probó la entrada (14 criterios) y el B el ciclo del juego (20), cada uno en su _worktree_.
4. **Integración:** el orquestador juntó los commits, corrió lint, `tsc`, las pruebas y la cobertura, y comprobó que `engine.ts` no cambió.
5. **PR:** abrió el PR a `qa` y después el de `qa` a `main`, sin mergear. Los mergeé yo cuando pasaron SonarCloud y e2e.

Lo que salió mal en esa sesión: el spec volvió a Borrador a mitad de camino y tuve que aprobarlo dos veces; el _worktree_ del subagente B salió de un commit anterior al de la base, y lo corrigió él mismo; los dos chocaron con `tsc` porque en un _worktree_ faltan los tipos que genera Next (A lo resolvió con `npx next typegen`). Las pruebas también encontraron cuatro comportamientos raros del motor, como que `keyup` suelte una tecla aunque haya Ctrl pulsado. Quedaron documentados tal cual: arreglarlos es otro spec.

**Los subagentes y para qué sirven:** `@perf-tester` y un `@perf-juego` por juego (rendimiento), `@mobile-porter` (auditoría en teléfonos y emulador Android), `@skin-designer-3d` (vistas 3D), `@scan-sonarqube` (hallazgos de Sonar), `@game-planner` y `/game-jam` (proponer juegos).

**Decisiones importantes:**

- **Cuando la medición no mostraba el problema, cambié la medición, no la conclusión.** El contenedor daba 59,6 a 60 FPS en los cinco juegos, pero en una pantalla real Cruce tenía tirones. En vez de declarar que no había problema, el spec 28 ajustó la medición para parecerse a esa pantalla (1920 × 1080 a DPR 2, CPU ×4). Con eso, la línea base bajó a 34–36 FPS y el problema se pudo reproducir.
- **Un arreglo que la medición no respalda se deshace.** La hipótesis era guardar los sprites en una caché con `ImageBitmap`. Medida en el emulador, empeoró Cruce a 40–47 FPS. Se deshizo y volvió a 59,5–59,7. Las huellas SHA-256 de cada cuadro garantizaron que el dibujo quedara idéntico al píxel en ambos casos.
- **Paralelizar sin contaminar la medición.** Un `@perf-juego` por juego trabaja en paralelo, pero todos miden por una cola de un solo turno (`scripts/perf/turno.sh`). Si midieran a la vez compartirían la CPU, y los FPS no se podrían comparar con la línea base.
- **Validar a Sonar antes de corregir.** `@scan-sonarqube` contrasta cada hallazgo con el código y las reglas del proyecto, porque Sonar también se equivoca (el PR #40 fue un falso positivo). Después de que un arreglo rompió la quality gate sin que nada lo frenara (#128), el spec 24 hizo que la gate bloquee el merge.
- **Separar un fallo de la app de un fallo de la prueba.** En la verificación del spec 01, dos de las 122 comprobaciones fallaron por el propio test: un clic en coordenadas fuera de la ventana y un color medido en mitad de una transición de 120 ms. Se corrigió la prueba, no la app, y quedó documentado en el informe de esa ejecución.
- **En móvil, la evidencia es un video.** Cada defecto táctil se graba en Playwright (`.webm`) y en el emulador (`screenrecord`), para que cualquiera pueda ver el "antes" y el "después".

## Cómo funciona

Next.js 16 con TypeScript y Supabase. El motor de juegos (`lib/arcade/engine.ts`) separa la lógica de cada juego de su dibujo: un juego nuevo se registra sin tocar el motor. La vista 3D es opcional por juego: three.js se carga solo al activarla, comparte la lógica y la puntuación con la vista 2D y, si WebGL falla, vuelve a 2D sin reiniciar la partida. Si los cuadros por segundo bajan de 30, la vista 3D se rebaja sola por escalones (resolución, grosor de aristas, escenario y, al final, animaciones) sin tocar el juego. El entorno de pruebas corre en Docker con imágenes fijadas por versión y digest, y el contenedor final no usa root.

## Cómo lo probé

- **Humo E2E** (`e2e/humo.spec.ts`): páginas, los cinco juegos, errores de consola y 404 reales. Corre en cada PR a `qa` y a `main`, con un video por escenario.
- **Regresión visual determinista** (`e2e/pixel.spec.ts`): semilla fija, reloj controlado y huellas SHA-256 de cuadros elegidos.
- **Rendimiento** (`e2e/rendimiento.spec.ts`): FPS, p95 del cuadro, LCP, CLS, LoAF y renders de React con CPU ×4, más k6 para HTTP y Trivy para vulnerabilidades.
- **Verificación de cada spec con el MCP de Playwright:** cada ejecución deja su propia carpeta con fecha y hora, capturas por resolución, métricas, consola y un README con qué se verificó y el resultado. Las anteriores nunca se sobrescriben.
- **Reglas de cada juego sin navegador:** un script de Node carga la lógica del juego con un lienzo falso y el azar controlado. En BLOQUES comprobó 22 de 22 reglas (puntos por línea, niveles, velocidad de caída, paredes y giros).
- **Gamepad táctil equivalente al teclado:** la misma secuencia de entradas, con reloj y azar fijos, da la misma puntuación y el mismo fin con el teclado y con los botones táctiles en los cuatro juegos; además, ningún botón mide menos de 48 px a 360×740 ni a 740×360.
- **Móvil:** Playwright con puntero táctil y el Chrome del emulador Android, en varios tamaños.
- **Cobertura del navegador:** V8 durante el humo E2E, con monocart (spec 29).

## Evidencia

Las imágenes y los videos vienen del repositorio (specs y auditorías), convertidos a escala de grises y comprimidos. Los videos son la evidencia "antes" de los defectos que encontraron los agentes.

## Resultados medidos

Cada número dice cómo se midió. Las fuentes son los informes de `/perf` y las propuestas versionadas en el repositorio.

## Limitaciones conocidas

Las detectó una evaluación externa y las confirmé en el código (commit `af10b5a`, 18-dic-2026):

- **La autenticación es simulada:** `login()` en `lib/api.ts` descarta la contraseña. Está declarado en la documentación del proyecto, pero la interfaz parece un inicio de sesión real.
- **Los puntajes no se validan en el servidor:** la política de Supabase permite insertar puntajes desde el navegador. Solo se limita el rango (0 a 99 999 999), no que la partida haya existido, así que un ranking competitivo se podría manipular.
- **Las pruebas unitarias solo cubren el motor** (`lib/arcade/engine.ts`, spec 32). Los cinco juegos no tienen, Vitest todavía no corre en CI y `sonar.coverage.exclusions=**/*` sigue dejando la cobertura fuera de Sonar. Sí hay cobertura V8 de las pruebas E2E.
- **El formulario de contacto** no tiene un límite propio de solicitudes ni de tamaño del cuerpo: solo traduce el límite del proveedor de correo.

## Qué haría distinto

Llevaría la seguridad del producto al mismo nivel que el proceso: autenticación real con Supabase Auth, puntajes validados en el servidor con una firma de la partida, y pruebas unitarias desde el inicio: llegaron recién en el spec 32 y solo para el motor. Faltan las de cada juego, correrlas en CI y llevar su cobertura a Sonar. También pediría cambios más chicos a cada agente. Esos serían los siguientes specs.
