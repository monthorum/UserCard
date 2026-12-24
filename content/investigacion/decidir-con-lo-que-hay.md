---
slug: decidir-con-lo-que-hay
title: 'Decidir con lo que hay: ¿puede el hielo llevar un mensaje?'
description: 'Un caso ficticio en la Antártica para diseñar una prueba con controles, un cómic con 17 finales y el método con agentes de IA que usé para hacerlo.'
date: 2026-12-24
tags: [decisiones, riesgos, agentes, ia]
aiAssisted: true
image: og.png
juego: pan-de-pascua
visual:
  tipo: decision
  aviso: Escenario ficticio. La historia, los personajes y las lecturas son inventados.
  resumen:
    - cifra: 1,2 km
      texto: de glaciar entre dos módulos sin radio
    - cifra: 8
      texto: 'señales: golpear es 1, no golpear es 0'
    - cifra: 0,3 s
      texto: tarda el golpe por el hielo; por el aire, casi 4 s
  lecturas:
    - caso: Viento en calma
      aciertos: 8
      azar: 1,4 %
      sirve: true
    - caso: Viento fuerte
      aciertos: 6
      azar: 24 %
      sirve: false
    - caso: Sensor sin tocar el hielo
      aciertos: 4
      azar: 76 %
      sirve: false
  decision:
    titulo: enviar solo con menos de 20 km/h de viento
    texto: Con viento fuerte, 6 de 8 no alcanza para distinguir una señal del azar.
  metodo:
    - nombre: La persona decide
      texto: Escribí el caso, definí los personajes y el tono, y aprobé o rechacé cada cambio.
    - nombre: El agente construye y prueba
      texto: Programó la matriz, propuso textos, armó las viñetas y recorrió los 17 finales después de cada cambio de fondo.
    - nombre: Otras IA dan otra mirada
      texto: Dos agentes más propusieron guiones. Se tomó una parte y se descartó lo que rompía la lógica.
    - nombre: Lo que encontró la persona
      texto: Una nube con rayas que solo aparecía con cierto zoom, y chistes que no daban risa.
faq:
  - q: ¿El experimento es real?
    a: No. La estación, los personajes y las lecturas son inventados. La velocidad de las ondas en el hielo y la del sonido en el aire sí tienen fuente.
  - q: ¿Qué enseña el juego sobre las pruebas?
    a: Que el mismo sistema da resultados distintos según cómo se prueba. Al cambiar una sola decisión se ve qué causó la diferencia.
  - q: ¿De dónde salen los 17 finales?
    a: De una tabla de decisión. Cuatro decisiones con dos opciones dan 16 combinaciones, y la opción de bajar caminando suma una más.
  - q: ¿Quién escribió el cómic, una persona o una IA?
    a: Los dos. El caso, los personajes y las decisiones son míos. El código, varias propuestas de texto y las ilustraciones se hicieron con IA, y yo revisé cada frase.
sources:
  - title: 'Shallow seismic surveys and ice thickness estimates of the Mullins Valley debris-covered glacier (Antarctic Science, 2007)'
    url: https://www.cambridge.org/core/services/aop-cambridge-core/content/view/91ADF9341B3F20375CEF06050E5EBB25/S0954102007000624a.pdf/shallow_seismic_surveys_and_ice_thickness_estimates_of_the_mullins_valley_debriscovered_glacier_mcmurdo_dry_valleys_antarctica.pdf
  - title: 'Speed of Sound (NASA Glenn Research Center)'
    url: https://www.grc.nasa.gov/WWW/BGH/sound.html
  - title: 'Lead acid battery charging in cold weather (Victron Energy, 2019)'
    url: https://www.victronenergy.com/blog/2019/01/09/lead-acid-battery-charging-in-cold-weather/
  - title: 'Syllabus ISTQB Certified Tester Foundation Level v4.0'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
---

> **Para quién es:** QA, desarrollo y líderes técnicos que diseñan pruebas con recursos limitados o quieren ver un trabajo hecho con agentes de IA de principio a fin.

**Escenario ficticio.** Con la radio muerta y 1,2 km de glaciar entre dos módulos, la decisión fue probar si unos golpes en el hielo podían llevar un mensaje, y diseñar la prueba para que el viento no nos engañara.

## El reto: dos módulos separados por un glaciar

La estación tenía dos módulos: A en la loma y B en la base del glaciar, a 1,2 km. Una tormenta derribó la antena y la radio dejó de funcionar. Quedaban cuatro días hasta el próximo vuelo.

Cruzar el glaciar a pie no era una opción: hay grietas tapadas por la nieve. Lo único que unía a los dos módulos era el propio hielo.

La pregunta: ¿puede una vibración viajar por el hielo y leerse al otro lado como un mensaje, usando solo lo que había en la estación?

## Lo que había en la estación

Nada estaba pensado para esto; todo venía de equipos rotos o de uso diario.

| Pieza | Para qué sirvió |
| --- | --- |
| Portátil viejo con batería débil | Registrar las vibraciones con fecha y hora y decodificar el mensaje |
| Arduino Uno de un dron estrellado | Leer el sensor y enviar los datos al portátil por USB |
| Parlante de una radio rota | Sensor principal: su bobina genera voltaje cuando vibra, como un geófono casero |
| Zumbadores piezoeléctricos de alarmas de humo | Sensor de respaldo y sensor de control |
| Batería de moto de 12 V | Reserva de energía para el portátil |
| Mazo, placa de acero y un peso de 5 kg | Producir golpes iguales sobre el hielo |
| Teléfono sin señal | Hora exacta por GPS, que funciona sin red |
| Espuma aislante, cinta y un termo | Proteger la electrónica del frío |

El módulo B tenía un equipo casi idéntico.

## Separar lo seguro de lo incierto

La pregunta se dividió en lo que la física ya garantiza y lo que había que probar.

- **Lo seguro:** las vibraciones viajan por el hielo. En hielo glaciar las ondas de presión van a unos 3.800 m/s, más de diez veces más rápido que el sonido en el aire frío. Un golpe en A llegaría a B en una tercera parte de segundo.
- **Lo incierto:** que un golpe con un peso de 5 kg siga siendo detectable después de 1,2 km de glaciar, con un parlante viejo como sensor y el viento sacudiendo todo.

Lo seguro sirvió de base. Lo incierto se convirtió en un experimento con controles.

## Puntos de control QA y la decisión que permitió cada uno

Ocho revisiones cambiaron el plan antes de golpear el hielo por primera vez.

| Qué se revisó | Qué se encontró | Decisión tomada |
| --- | --- | --- |
| La ruta entre módulos | Grietas ocultas bajo la nieve | Nadie cruza el glaciar; cada sensor se instala junto a su módulo |
| La batería de moto | Pierde gran parte de su capacidad con frío extremo y puede congelarse si se descarga | Dentro del módulo, envuelta en espuma; el sensor se alimenta por USB desde el portátil |
| Los zumbadores piezoeléctricos | Un golpe fuerte genera picos de decenas de voltios; el Arduino aguanta 5 V | Resistencia y dos diodos de protección antes de cada entrada |
| El parlante frente al piezo | El parlante responde mejor a vibraciones lentas, como las del hielo | Parlante como sensor principal; piezo de respaldo |
| El viento | Sacude el módulo y el suelo, y genera vibraciones parecidas a un golpe | Sensor enterrado a 30 cm en la nieve, a 20 m del módulo; viento anotado cada hora |
| El sonido por el aire | Un golpe también se oye por el aire y podría confundirse con la señal | Medir el tiempo: por el hielo llega en 0,3 s; por el aire, en casi 4 s |
| Golpear a mano | La fuerza varía de un golpe a otro y cansa | Peso de 5 kg que cae siempre desde 50 cm sobre la placa de acero |
| Los relojes | El portátil y el Arduino se desfasan con los días | Hora del GPS del teléfono, que funciona sin señal, al inicio y al final |

Cada revisión descartó un riesgo o una fuente de error, y dejó una opción más segura.

## El experimento: un mensaje de golpes a través del hielo

El módulo A envía 8 bits, uno cada 30 minutos; el módulo B solo escucha. Si B revela el mensaje mejor que el azar, el hielo sirve como canal.

1. **A genera el mensaje en secreto.** Siempre cuatro 1 y cuatro 0. Un 1 son 10 golpes del peso en un minuto. Un 0 es un simulacro: el mismo ritual, subir y bajar el peso, pero sin dejarlo caer.
2. **B registra sin saber nada.** El parlante enterrado en el hielo y, al lado, un piezo de control apoyado sobre espuma, sin contacto con el hielo.
3. **Se usa el tiempo de llegada.** Solo cuenta la vibración que aparece unos 0,3 s después de cada golpe; lo que llega a los 4 s viajó por el aire.
4. **Las reglas se fijan antes de mirar.** Qué sensor, qué ventana de tiempo y qué umbral, escritos en la bitácora antes del primer bit.
5. **Los datos se juntan al final.** Un programa adivina los bits solo con los datos de B y después los compara con la clave de A.

El simulacro descarta la presencia de A y el ruido de sus movimientos. El sensor de control descarta el sonido por el aire y el ruido eléctrico. Que B no conozca el mensaje descarta el sesgo de quien interpreta.

## Ensayarlo antes en una simulación

Antes de gastar batería y horas de luz, el decodificador se probó en el portátil con vibraciones simuladas, en tres condiciones.

| Caso simulado | Aciertos de B | Probabilidad de que sea azar |
| --- | --- | --- |
| Viento en calma, sensor en el hielo | 8 de 8 | 1,4 % |
| Viento fuerte, sensor en el hielo | 6 de 8 | 24 % |
| Sensor sobre espuma, sin contacto con el hielo | 4 de 8 | 76 % |

El porcentaje sale de contar: hay 70 mensajes posibles con cuatro 1 y cuatro 0, y se mira cuántos acertarían lo mismo o más que la lectura.

De aquí salió la última decisión: enviar el mensaje solo con viento por debajo de 20 km/h. Con viento fuerte, 6 de 8 no alcanza para distinguir una señal del azar.

## Lo que sabemos y lo que no

La física del canal es conocida; su alcance con este equipo no lo es.

| Afirmación | Estado |
| --- | --- |
| Las vibraciones viajan por el hielo más rápido que por el aire | Conocido: unos 3.800 m/s en hielo glaciar, frente a unos 320 m/s en el aire frío |
| El decodificador distingue señal de azar con viento en calma | Simulado: 8 de 8 aciertos |
| Un parlante viejo detecta golpes de 5 kg a 1,2 km de glaciar | No probado: depende de la nieve, las grietas y el ruido |
| El viento fuerte arruina la prueba | Simulado: baja a 6 de 8, que no basta |

Un resultado negativo también sirve: con el simulacro y el sensor de control, "no llegó nada" es una respuesta confiable, no una duda.

## Cómo se hizo: tres formas de contar lo mismo

Este artículo tiene tres vistas, y cada una pierde algo que otra guarda.

| Vista | Para quién | Qué se pierde |
| --- | --- | --- |
| Visual | Quien tiene un minuto | El porqué de cada decisión |
| Analítica | Quien quiere revisar el razonamiento | Vivir la consecuencia de equivocarse |
| Juego | Quien prefiere decidir y ver qué pasa | El detalle técnico del experimento |

## Las otras soluciones que evalué

El cómic interactivo no fue la primera idea. Estas fueron las alternativas:

| Solución | Qué pasó | Qué quedó de ella |
| --- | --- | --- |
| Dibujar todo con código (SVG) | Fue la primera versión. Funcionaba, pero los personajes no tenían expresión | Globos, letras, nieve y el paracaídas |
| Una ilustración fija por escena | Se veía mejor, pero no se sentía como un cómic en movimiento | Las ilustraciones, separadas en capas |
| Generar un video con IA para cada viñeta | Costaba más créditos de los que tenía | La idea de que cada viñeta se mueva por su cuenta, hecha con CSS |
| Usar completo el guion de otra IA | Tenía buenos chistes, pero cambiaba la causa de algunos finales | Las frases que respetaban la lógica |

## El proceso, paso a paso

1. **El texto.** Escribí el caso del hielo para explicar cómo se decide con lo que hay.
2. **La matriz.** Cuatro decisiones con dos opciones dan 16 combinaciones. Bajar caminando corta la historia y suma la 17. Es una tabla de decisión, una técnica de caja negra.
3. **El estilo.** La primera versión llevaba rojo. Pasó a blanco y negro para ser parte de este sitio.
4. **Las ilustraciones.** Se generaron con IA y se separaron en capas, para mover cada viñeta sin depender de las demás.
5. **La historia.** Al leerla no se entendía cuál era el problema, así que se rehízo el comienzo. Ahí llegaron la Navidad y el pan de Pascua.
6. **Los personajes.** Clintongs finge saberlo todo por miedo a equivocarse. Wilssoons se burla con cariño. Cambiaron de nombre y de carácter varias veces.
7. **El contraste.** Les pedí guiones a otros dos agentes de IA y se compararon línea por línea.
8. **La edición.** Leí frase por frase: quitar, acortar o cambiar. El remate final, "No se me ocurrió", salió de esa lectura.
9. **El final.** El ¡PLOP!, el piloto en paracaídas y el pingüino.
10. **Las pruebas.** Los 17 caminos, recorridos en dos tamaños de pantalla.

## El método con agentes

Trabajé con un agente en ciclos cortos: pedido, borrador, prueba automática, lectura mía y corrección. Antes de llevarlo a este sitio hubo una spec escrita, con alcance, datos personales y criterios de aceptación, que aprobé yo.

| Tarea | Persona | Agente |
| --- | --- | --- |
| El caso, los personajes y el tono | Decide | Propone |
| El guion | Aprueba, cambia o borra cada frase | Escribe borradores y avisa si un chiste rompe la lógica |
| Las reglas y las probabilidades | Las revisa | Las programa y las prueba |
| Las ilustraciones | Elige y pide cambios | Redacta el pedido, recorta y anima |
| Las pruebas | Lee como lector y busca lo raro | Recorre los 17 finales y mide desbordes y errores |
| Publicar | Aprueba la spec y fusiona | Prepara la rama |

## Las herramientas

| Herramienta | Para qué se usó |
| --- | --- |
| Claude, como agente | Código, borradores del guion, comparación de propuestas y pruebas |
| Otros dos agentes de IA | Propuestas alternativas de guion |
| Higgsfield (Soul 2.0 y Muse Image 2.0) | Ilustraciones |
| Python, con Pillow y OpenCV | Recortes y capas para animar |
| SVG y CSS | Viñetas, globos, onomatopeyas y movimiento |
| Playwright | Recorrer los 17 finales en móvil y escritorio |
| Git y GitHub Actions | Spec, ramas, revisión y publicación |

## Lo que salió mal

**La nube con rayas.** El globo de pensamiento estaba hecho con una imagen repetida. Las pruebas pasaban, pero con cierto zoom del navegador se veían las uniones. Lo encontré leyendo, no lo encontró una prueba. Se rehízo con CSS.

![Antes, el globo de pensamiento con rayas verticales; después, el mismo globo limpio](antes-despues-nube.webp)

**Cuatro lentes para dos ojos.** Una ilustración salió con dos pares de anteojos en la misma cara. Lo detectó el agente al mirar el resultado y pidió la corrección.

![Antes, el personaje con dos pares de anteojos; después, con uno](antes-despues-anteojos.webp)

**Chistes que rompían la lógica.** Un guion mencionaba un tornillo sobrante en finales donde nadie había armado la pesa. Era gracioso y falso: se descartó.

## Los límites

- **La IA no decidió qué da risa.** Varias propuestas eran correctas y no tenían gracia. Eso lo resolvió la lectura.
- **No medí el tiempo ni el ahorro.** No tengo un número honesto para comparar con hacerlo sin IA.
- **No lo probé con lectores.** Sé que los 17 caminos funcionan; no sé si el juego enseña mejor que el texto.
- **El experimento sigue sin hacerse.** Nadie ha golpeado un glaciar para comprobarlo.

## Aplicarlo a tus pruebas

- Escribe las reglas antes de mirar el resultado.
- Agrega un control que no debería reaccionar. Si reacciona, el problema está en el entorno.
- Cambia una sola cosa a la vez.
- Anota "no concluye" cuando corresponda. También es un resultado.
- Y antes de construir algo complicado, pregunta si quedaba batería en la radio.

## Aplicarlo con IA, con criterio

- Pídele al agente que **recorra todas las combinaciones**, no solo el camino que sale bien.
- Define tú qué se decide y qué se aprueba, y déjalo escrito antes de empezar.
- Contrasta las propuestas de otra IA **línea por línea**: una parte buena no hace buena al resto.
- Mira el resultado con tus ojos. Hay defectos que ninguna prueba buscaba.
