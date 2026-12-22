---
slug: agentes-ia-en-qa
title: 'Agentes de IA en QA: casos reales, técnicas y límites'
description: 'Cómo uso agentes de IA para probar en móvil emulado, medir rendimiento y cazar pruebas intermitentes: técnicas, defectos reales y qué decide la persona.'
date: 2026-12-22
tags: [ia, agentes, automatizacion, mobile, rendimiento]
aiAssisted: true
image: og.png
visual:
  resumen:
    - cifra: 4
      texto: casos reales en dos proyectos propios
    - cifra: 15
      texto: técnicas de prueba, cada una con su evidencia
    - cifra: 8
      texto: pasos de método, de la spec al PR, con la persona decidiendo
  reparto:
    agente: [Ejecuta las pruebas, Mide y compara, Graba la evidencia, Propone el arreglo]
    persona: [Define qué se prueba, Aprueba cada spec, Revisa la evidencia, Decide qué se fusiona]
  metodologia:
    - nombre: Spec en borrador
      texto: Qué se hace, por qué, criterios de aceptación y datos personales. Sin código.
    - nombre: Aprobación de la persona
      texto: Ningún agente aprueba una spec por su cuenta.
    - nombre: Pruebas según el riesgo
      texto: Probabilidad × impacto y técnicas ISTQB para elegir qué probar primero.
    - nombre: Rama y un commit por paso
      texto: El agente implementa en su rama, paso a paso, para revisar cada diferencia.
    - nombre: Evidencia antes del PR
      texto: Informe, video o trace. El agente propone; no da nada por bueno.
    - nombre: CI que no se salta
      texto: Pruebas y análisis estático en cada PR. Si fallan, no se fusiona.
    - nombre: PR a qa y después a main
      texto: La persona fusiona. main es lo único que se publica.
    - nombre: Error, issue y causa medida
      texto: Cada error queda en un issue, se arregla en una rama y se cierra explicando la solución.
  casos:
    - kicker: Caso 1 · Móvil
      proyecto: Arcade Vault
      titulo: Probar en móvil sin un cajón de teléfonos
      cifra: '18 · 0'
      cifraTexto: tamaños probados en CRUCE, sin scroll horizontal
      filas:
        - [Defecto 1, 'En BLOQUES, el brazo de abajo de la cruceta táctil no hacía nada.']
        - [Defecto 2, 'Al terminar una partida, el campo del nombre tomaba el foco y abría el teclado.']
        - [Arreglo, 'Specs 21 y 22, con video antes y después.']
      detalle: '@mobile-porter recorre cada página con Playwright y puntero táctil, y con el Chrome de emuladores Android conectados con adb reverse: un emulador por franja de ancho, en vertical y horizontal. Quedan 3 hallazgos móviles abiertos (ver Errores conocidos).'
    - kicker: Caso 2 · Intermitente
      proyecto: Arcade Vault
      titulo: '"Flaky" no es una causa'
      cifra: '3 s'
      cifraTexto: de gracia que la página no alcanzaba a cumplir
      conocido: true
      filas:
        - [Síntoma, 'culebra 3d fallaba a veces sin medir.']
        - [Causa, 'A 1080p, DPR 2 y CPU ×4, la carga superaba los 3 s de gracia.']
        - [Arreglo, 'Propuesto en la prueba, sin tocar la app. Todavía sin aplicar.']
      detalle: Un reintento la habría puesto en verde y habría escondido el motivo. Cuando volvió a fallar, otra ejecución borró la evidencia antes de leerla y esa segunda causa no se pudo confirmar.
    - kicker: Caso 3 · Rendimiento
      proyecto: Arcade Vault
      titulo: La optimización que empeoraba el juego
      cifra: '59,0 → 45,2'
      cifraTexto: FPS de Cruce en el emulador, con la caché nueva
      filas:
        - [Hipótesis, 'Guardar los sprites en una caché haría cada cuadro más liviano.']
        - [Medición, 'En el contenedor no se notaba. En el emulador, con GPU real, bajaba los FPS.']
        - [Decisión, 'Se deshizo la caché y Cruce volvió a 59,5–59,7 FPS.']
      detalle: 'Spec 28. Un @perf-juego por juego trabaja en paralelo, pero miden de uno en uno, con una cola de un solo turno: si midieran a la vez compartirían la CPU. Entre dos informes, Cruce pasó de 34,4 a 40,3 FPS en el contenedor y quedó registrado como ruido de máquina, no como mejora.'
    - kicker: Caso 4 · Navegador
      proyecto: Este sitio
      titulo: Chrome 161 rompió el cierre con Escape
      cifra: '160 / 160'
      cifraTexto: pruebas E2E en verde después del arreglo
      filas:
        - [Síntoma, 'El panel de cookies no se cerraba con Escape.']
        - [Causa, 'Chrome 161 no terminaba la transición que lo ocultaba.']
        - [Arreglo, 'En el CSS. La prueba no se tocó.']
      detalle: 'Apareció al subir Playwright de 1.66.0 a 1.66.1. La causa salió del trace del CI (issue #98). En el mismo cambio, el lock que generaba Dependabot rompía npm ci (issue #96) y se regeneró con el npm del proyecto.'
  comandos:
    - nombre: /spec y /spec-impl
      texto: Escriben la spec en borrador e implementan solo la aprobada, paso a paso.
    - nombre: /mobile-port
      texto: Lanza @mobile-porter, que audita páginas y juegos en móvil y tablet.
    - nombre: /perf
      texto: Prepara el entorno y lanza un @perf-juego por juego, que miden de uno en uno.
    - nombre: /scan-sonarqube
      texto: Lee los hallazgos de SonarCloud y los valida contra el código.
    - nombre: /game-jam
      texto: Tres agentes en paralelo inventan un juego cada uno sobre un tema.
    - nombre: /spec-impl-game
      texto: Implementa un juego y lanza los agentes de revisión uno detrás de otro, nunca en paralelo.
  tecnicas:
    - E2E escritorio y móvil
    - Emulador Android
    - Unitarias con cobertura
    - Propiedades (fast-check)
    - Huellas de píxel
    - FPS · p95 · LoAF
    - Carga con k6
    - SonarCloud · CodeQL
    - Trivy
    - Estrés de la física
    - Cero violaciones de CSP
    - Teclado y foco
    - Cobertura de la E2E
    - Valores límite
    - Transición de estados
  fallas:
    - titulo: Inventan fuentes
      texto: 8 errores registrados en un análisis redactado con IA, enlaces incluidos.
    - titulo: Pueden cambiar la prueba para que pase
      texto: 'Es un riesgo previsto, no un caso registrado. Por eso hay una regla escrita y se revisa cada diferencia.'
    - titulo: Pierden la evidencia
      texto: Ejecuciones en paralelo que se pisan los resultados.
  errores:
    - titulo: culebra 3d, intermitente (Arcade Vault)
      texto: Causa medida y arreglo propuesto en la prueba, todavía sin aplicar. Registrado en specs/perf/vista-3d/propuesta.md.
    - titulo: 3 hallazgos móviles abiertos (Arcade Vault)
      texto: Uno es la portada, que se desborda a 360 px. Tienen propuesta, pero al 18 de diciembre no estaban en main.
    - titulo: Estrés de la cinta (este sitio)
      texto: Falló una vez en la suite completa y pasó sola 12 de 12 veces. La causa sigue abierta.
  empezar:
    - Un agente por encargo, con su propia carpeta de resultados.
    - Que proponga y no fusione.
    - 'Que siempre deje evidencia: informe, video o trace.'
    - CI con reglas que el agente no pueda saltarse.
faq:
  - q: '¿Un agente de IA reemplaza al QA?'
    a: 'No. En estos proyectos el agente ejecuta pruebas, mide y graba evidencia, pero la persona define qué se prueba, aprueba cada spec, revisa la evidencia y decide qué se fusiona. Ningún agente aprueba una spec por su cuenta ni fusiona sin que la persona lo pida.'
  - q: '¿Qué hago si una prueba falla solo a veces?'
    a: 'Buscar la causa antes de reintentar, porque un reintento que pasa esconde el motivo. En Arcade Vault la prueba de culebra 3d fallaba porque la página tardaba más que los 3 segundos de gracia de la modalidad; el arreglo propuesto cambia la prueba, no la aplicación.'
  - q: '¿Cómo pruebo en móvil sin teléfonos físicos?'
    a: 'Con dos capas: Playwright con puntero táctil para recorrer muchos tamaños rápido, y el Chrome de emuladores Android conectados con adb reverse para ver el comportamiento real. Conviene crear un emulador por cada franja de ancho del sitio y probar en vertical y en horizontal.'
  - q: '¿Qué metodología se usó para trabajar con los agentes?'
    a: 'Spec-Driven Development: cada cambio parte de una spec que la persona aprueba, el agente implementa paso a paso en su rama, deja evidencia y abre un PR que pasa por el CI. Las pruebas se eligen según el riesgo, con técnicas del ISTQB, y cada error queda en un issue con su causa medida.'
sources:
  - title: 'Arcade Vault: README, skills y comandos'
    url: https://github.com/p8751771-hue/arcade-vault
  - title: 'Arcade Vault: guía de pruebas mobile con emuladores Android'
    url: https://github.com/p8751771-hue/arcade-vault/blob/main/docs/pruebas-mobile-android.md
  - title: 'Arcade Vault: pruebas de rendimiento'
    url: https://github.com/p8751771-hue/arcade-vault/blob/main/docs/pruebas-performance.md
  - title: 'Arcade Vault: propuesta sobre la prueba intermitente de la vista 3D'
    url: https://github.com/p8751771-hue/arcade-vault/blob/main/specs/perf/vista-3d/propuesta.md
  - title: 'Arcade Vault, spec 28: la caché que se midió y se deshizo'
    url: https://github.com/p8751771-hue/arcade-vault/blob/main/specs/28-perf-arreglos-2d.md
  - title: 'Arcade Vault, spec 30: un subagente por juego y la cola de medición'
    url: https://github.com/p8751771-hue/arcade-vault/blob/main/specs/30-perf-subagentes-por-juego.md
  - title: 'Arcade Vault: auditoría de la versión móvil'
    url: https://github.com/p8751771-hue/arcade-vault/blob/main/specs/mobile/auditoria.md
  - title: 'UserCard, issue #98: con Chrome 161 el panel de cookies no se cerraba con Escape'
    url: https://github.com/monthorum/UserCard/issues/98
  - title: 'UserCard, issue #96: el lock de Dependabot rompía npm ci'
    url: https://github.com/monthorum/UserCard/issues/96
  - title: 'Klerith/fernando-skills: skills /spec y /spec-impl'
    url: https://github.com/Klerith/fernando-skills
  - title: 'Syllabus ISTQB CTFL v4.0'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
---

> **Para quién es:** QA, desarrolladores y líderes técnicos que quieren usar agentes de IA en sus pruebas sin perder el control de qué se prueba y qué se publica.

Este artículo junta lo que aprendí usando agentes de IA en dos proyectos propios: [Arcade Vault](../../proyectos/arcade-vault/), una plataforma de juegos arcade, y este mismo sitio. Cada caso remite a un archivo, un issue o un informe que se puede abrir.

## Qué es un agente en QA (y qué no)

Un agente recibe un encargo, usa herramientas (un navegador, la terminal, un emulador) y deja un informe. En estos proyectos el reparto es fijo:

| El agente | La persona |
|---|---|
| Ejecuta las pruebas | Define qué se prueba |
| Mide y compara | Aprueba cada spec |
| Graba la evidencia: video, trace, informe | Revisa la evidencia |
| Propone el arreglo | Decide qué se fusiona |

La regla está escrita en los dos repositorios: **ningún agente aprueba una spec por su cuenta ni fusiona un PR sin que la persona lo pida.**

## Metodología de trabajo

El método es **Spec-Driven Development**, con las skills `/spec` y `/spec-impl` de [Klerith/fernando-skills](https://github.com/Klerith/fernando-skills), y pruebas elegidas **según el riesgo**, con las técnicas del ISTQB.

1. **Spec en borrador.** Qué se hace, por qué, criterios de aceptación y qué datos personales toca. Todavía sin código.
2. **Aprobación de la persona.** En Arcade Vault solo la persona cambia el estado a Aprobado. En este sitio también puede pedirlo en el chat, y queda escrito quién y cuándo.
3. **Pruebas según el riesgo.** Probabilidad × impacto para decidir qué se prueba primero, y técnicas de caja negra para diseñar los casos: valores límite en los anchos donde cambia el diseño y transición de estados en paneles y modalidades.
4. **Rama y un commit por paso.** El agente implementa en su rama y deja un commit por paso, para revisar cada diferencia.
5. **Evidencia antes del PR.** Un informe, un video o un trace. El agente propone; no da nada por bueno.
6. **CI que no se salta.** En este sitio: lint, 100 % de cobertura, build, E2E y CodeQL. En Arcade Vault: pruebas de humo en Docker y la quality gate de SonarCloud. Ninguna prueba se salta, se desactiva ni se pone en cuarentena para ver todo en verde.
7. **PR a `qa` y después a `main`.** La persona fusiona; `main` es lo único que se publica.
8. **Error, issue y causa medida.** Cada error queda en un issue con la causa medida, se arregla en una rama y se cierra con un comentario que explica la solución.

En Arcade Vault hay una regla más: un cambio que afecte a la versión móvil debe revisarse a mano en emuladores antes de darlo por terminado, y quien lo haga, persona o agente, siempre pregunta si se hace esa revisión.

## Un comando por encargo

Cada agente se lanza con una skill, que es un comando con sus instrucciones:

| Comando | Qué hace |
|---|---|
| `/spec` y `/spec-impl` | Escriben la spec en borrador e implementan solo la aprobada, paso a paso. |
| `/mobile-port` | Lanza `@mobile-porter`, que audita páginas y juegos en móvil y tablet. |
| `/perf` | Prepara el entorno y lanza un `@perf-juego` por juego: trabajan en paralelo, pero miden de uno en uno. |
| `/scan-sonarqube` | Lee los hallazgos de SonarCloud y los valida contra el código. |
| `/game-jam` | Tres agentes en paralelo inventan un juego cada uno sobre un tema. |
| `/spec-impl-game` | Implementa un juego y lanza los agentes de revisión uno detrás de otro, nunca en paralelo. |

Un panel en el README de Arcade Vault, generado cada hora y en cada merge, muestra los issues, los hallazgos de SonarCloud, las pruebas, el estado de las specs y el rendimiento por juego.

## Caso 1: probar en móvil sin un cajón de teléfonos

En Arcade Vault, el agente `@mobile-porter` revisa todas las páginas y los juegos con el dedo. Trabaja en dos capas:

- **Playwright con puntero táctil**, para recorrer muchos tamaños de pantalla rápido.
- **El Chrome de emuladores Android**, conectados con `adb reverse`, para ver el comportamiento real: un emulador por cada franja de ancho del sitio, en vertical y en horizontal, eligiendo la GPU (NVIDIA o SwiftShader) según el equipo.

En el juego CRUCE se midieron **18 tamaños de pantalla sin scroll horizontal**: 11 en su ficha y 7 en la partida. En otras revisiones aparecieron **2 defectos reales**, grabados en video y corregidos (specs 21 y 22): en BLOQUES el brazo de abajo de la cruceta táctil no hacía nada, y al terminar una partida el campo del nombre tomaba el foco y abría el teclado.

No todo está cerrado: la auditoría dejó 3 hallazgos con propuesta abierta, y uno es la portada, que se desborda a 360 px. Están en [Errores conocidos](#errores-conocidos).

## Caso 2: "flaky" no es una causa

La prueba de rendimiento `culebra 3d` fallaba a veces. Reintentarla la habría puesto en verde y habría escondido el motivo.

1. **Síntoma:** al pulsar V aparecía un diálogo y el botón VISTA 3D nunca quedaba pulsado.
2. **Causa medida:** a 1080p, DPR 2 y con la CPU 4 veces más lenta, la página tardaba más que los 3 segundos de gracia de la modalidad (`MODE_GRACE_MS`). La prueba asumía que no.
3. **Arreglo propuesto:** cambiar la prueba para que deje de depender del tiempo de carga, sin tocar la aplicación. Todavía no está aplicado: ver [Errores conocidos](#errores-conocidos).

La lección más útil vino después: la prueba volvió a fallar igual, pero otra ejecución borró la evidencia antes de que se pudiera leer, y esa segunda causa no se pudo confirmar. Mi conclusión: **cada agente necesita su propia carpeta de resultados.**

## Caso 3: la optimización que empeoraba el juego

La spec 28 buscaba que Cruce y Culebra dibujaran cada cuadro con menos trabajo. La hipótesis era razonable: guardar los sprites ya dibujados en una caché y copiarlos.

| Cruce en el emulador Android | FPS |
|---|---|
| Sin la caché (línea base) | 59,0 |
| Con la caché | 45,2 |
| Después de deshacerla | 59,5 y 59,7 |

En el contenedor, que dibuja por software, la caché no mejoraba ni empeoraba. En el emulador, con una GPU real, bajaba los FPS. **Se deshizo**, y el criterio de la spec cambió de "menos llamadas de dibujo" a "no más lento que la línea base". Las huellas de píxel comprobaron que los 5 juegos se siguieran viendo idénticos.

Para medir se usa un `@perf-juego` por cada juego. **Trabajan en paralelo, pero miden de uno en uno**, con una cola de un solo turno: si midieran a la vez compartirían la CPU y las cifras no se podrían comparar. Cada uno mide los FPS con la CPU 4 veces más lenta a 1920 × 1080, el percentil 95 del tiempo por cuadro, los cuadros largos (LoAF) y el LCP. Aparte corren k6 para la respuesta HTTP y Trivy para las imágenes.

Una advertencia sobre las cifras: entre dos informes, Cruce pasó de 34,4 a 40,3 FPS en el contenedor. Parece una mejora, pero la spec 30 la registró como **ruido de máquina**. Un número que sube no prueba nada si no se sabe por qué subió.

## Caso 4: la versión nueva del navegador

En este sitio, al subir Playwright de 1.66.0 a 1.66.1, el navegador de pruebas pasó de Chrome 160 a Chrome 161. La E2E detectó que el panel de cookies **ya no se cerraba con Escape** ([issue #98](https://github.com/monthorum/UserCard/issues/98)).

La causa salió del trace del CI: la clase que abre el panel se quitaba bien, pero Chrome 161 no terminaba la transición que lo ocultaba. El arreglo fue en el CSS y **la prueba no se tocó**: es la que demuestra la corrección.

En el mismo cambio apareció otro problema: el `package-lock.json` que generaba Dependabot borraba dependencias y rompía `npm ci` ([issue #96](https://github.com/monthorum/UserCard/issues/96)). Pedirle que lo rehiciera daba el mismo lock, así que se regeneró con el npm del proyecto.

## Técnicas de prueba que se usaron

| Técnica | Herramienta | Proyecto |
|---|---|---|
| E2E en escritorio y móvil emulado | Playwright | ambos |
| Pruebas en dispositivo emulado | Emulador Android + adb | Arcade Vault |
| Unitarias con cobertura | Vitest: 100 % en este sitio; 100 % de las líneas del motor en Arcade Vault | ambos |
| Basadas en propiedades | fast-check | UserCard |
| Regresión visual con huellas de píxel | SHA-256 de cuadros fijos | Arcade Vault |
| Rendimiento de renderizado | FPS, p95, LoAF, LCP | Arcade Vault |
| Carga HTTP | k6 | Arcade Vault |
| Análisis estático | SonarCloud, CodeQL | ambos |
| Imágenes de contenedor | Trivy | Arcade Vault |
| Estrés de la física | `@cinta-estres` | UserCard |
| Cero violaciones de CSP | Playwright | UserCard |
| Teclado y accesibilidad | Playwright | UserCard |
| Cobertura de la E2E | V8 + monocart | Arcade Vault |
| Valores límite | cabecera a 840 y 841 px, y a 1199 y 1200 px | Arcade Vault |
| Transición de estados | panel de cookies abierto y cerrado; juego en 2D y 3D | ambos |

Las dos últimas son técnicas de caja negra del ISTQB: las explico con ejercicios en [Técnicas de caja negra](../tecnicas-caja-negra/).

## Otros proyectos con agentes

- **Simulador 3D de usuarios con IA para e-commerce:** agentes que navegan y compran en una tienda como distintos perfiles de usuario, reproduciendo errores humanos para encontrar fallas antes que los clientes reales.
- **Agente de pruebas mobile en emuladores Android:** recibe en lenguaje natural qué probar, genera los casos y los ejecuta: versiones, FPS, GPU y rendimiento con quality gates.
- **Agente local de monitoreo para Linux:** un modelo local revisa un equipo Ubuntu y reporta problemas de rendimiento, logs de error y señales de rootkits, sin enviar datos a la nube.

## Dónde fallan los agentes

- **Inventan fuentes.** En el [análisis de Dynatrace y la ley de IA](../dynatrace-ley-ia-chile/) quedaron registrados 8 errores de la IA que lo redactó, entre ellos tres enlaces a páginas que no había abierto.
- **Cuentan un número sin su contexto.** El primer borrador de este mismo artículo, escrito con IA, presentaba como mejora el paso de 34,4 a 40,3 FPS, que la spec 30 había registrado como ruido. Se corrigió al contrastar cada cifra con su archivo antes de publicar.
- **Pueden cambiar la prueba para que pase.** No tengo un caso registrado, pero es un riesgo previsto: por eso la regla está escrita y se revisa cada diferencia.
- **Pierden la evidencia.** Ejecuciones en paralelo que se pisan los resultados, como en el caso 2.
- **Parecen rigurosos.** Un informe largo y ordenado no prueba que esté bien. La persona revisa la evidencia, no el tono.

## Errores conocidos

Lo que todavía no está resuelto, dicho como está:

| Error | Qué se sabe | Qué falta | Dónde está |
|---|---|---|---|
| `culebra 3d` intermitente (Arcade Vault) | La carga supera los 3 s de gracia a 1080p, DPR 2 y CPU ×4 | Aplicar el arreglo propuesto en la prueba | `specs/perf/vista-3d/propuesta.md` |
| 3 hallazgos móviles (Arcade Vault) | La portada se desborda a 360 px, un aviso tapa el campo de juego y otro trata del aviso de lanzar de LADRILLOS en táctil | Al 18 de diciembre de 2026 no estaban en `main` | `specs/mobile/auditoria.md` |
| Estrés de la cinta (este sitio) | Falló una vez en la suite completa y pasó sola 12 de 12 veces | Encontrar la causa | PR #97 |

## Cómo empezar

1. Un agente por encargo, con su propia carpeta de resultados.
2. Que proponga y no fusione.
3. Que siempre deje evidencia: un informe, un video o un trace.
4. CI con reglas que el agente no pueda saltarse.

## Aplicarlo con IA, con criterio

- Pídele al agente la **causa medida** de cada falla, no solo que la prueba pase.
- Revisa el trace o el video antes de aceptar un arreglo.
- Si un arreglo cambia la prueba, pregunta qué defecto dejaría de detectar.
