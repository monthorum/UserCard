---
slug: probar-una-oferta-laboral
title: 'Probé una oferta de trabajo antes de firmarla'
description: 'Traté una oferta de trabajo como un sistema a probar: requisitos, nueve casos, evidencia y una red de antecedentes que mostró lo que cada dato callaba.'
date: 2026-12-24
tags: [pensamiento-critico, riesgos, analisis, phishing]
aiAssisted: true
image: og.png
visual:
  tipo: informe
  aviso: 'Caso basado en una experiencia real. La empresa, el rubro, las fechas y todas las cifras fueron cambiados. "Acme Solar" no existe.'
  oferta:
    empresa: Acme Solar
    lema: 'Lo que prometía la oferta, y cómo le fue a cada frase al probarla.'
    promesas:
      - { texto: 'Te escribimos desde nuestro dominio', resultado: pasa }
      - { texto: 'Más de 1.200 instalaciones desde 2018', resultado: falla }
      - { texto: 'Somos un equipo de más de 40 personas', resultado: falla }
      - { texto: 'Nuestros clientes nos dan 5 estrellas', resultado: no-concluye }
      - { texto: 'No pagas nada por entrar', resultado: pasa }
      - { texto: 'Ganas 12 % por cada venta', resultado: bloqueado }
  decision:
    titulo: 'Decisión: no firmar todavía'
    texto: 'La empresa existe y el contrato no cobra nada. Pero dos de sus afirmaciones no coinciden con fuentes externas, y nadie pudo confirmar que pague.'
  requisitos:
    - icono: registro
      titulo: Que sea quien dice ser
      texto: 'Correo, sitio, registro tributario y contrato deben hablar de la misma empresa.'
    - icono: lupa
      titulo: Que lo que afirma se pueda comprobar
      texto: Al menos una fuente que la empresa no controle debe confirmar sus cifras.
    - icono: escudo
      titulo: Que yo pueda salir sin daño
      texto: 'Sin pagos, sin multas, sin exclusividad y con una forma clara de terminar.'
  pruebas:
    - icono: correo
      titulo: El correo viene de la empresa
      resultado: pasa
      esperaba: El dominio del remitente es el mismo del sitio oficial.
      encontre: 'Coinciden el remitente, la respuesta y el sitio.'
      como: 'Abre los datos del remitente y lee lo que va después de la arroba. El candado solo indica que el mensaje viajó cifrado, no que sea honesto.'
    - icono: enlace
      titulo: El botón lleva a donde dice
      resultado: pasa
      esperaba: El enlace termina en el dominio de la empresa.
      encontre: Llevaba a una sección del mismo dominio y no pedía claves.
      como: 'Mantén presionado el botón para ver la dirección sin abrirla. Lo que importa es el final del dominio, no el comienzo.'
    - icono: registro
      titulo: La antigüedad calza con el registro
      resultado: falla
      esperaba: Actividades iniciadas en 2018 o antes.
      encontre: 'La empresa existe, pero inició actividades hace 11 meses.'
      como: 'Consulté el registro tributario con el identificador que aparecía en el contrato. Puede haber una explicación, como un equipo que antes trabajaba con otra empresa. Por eso es una pregunta y no una acusación.'
    - icono: personas
      titulo: Se ven personas detrás
      resultado: falla
      esperaba: Varias personas con nombre y cargo.
      encontre: Decía más de 40 personas. Encontré una.
      como: 'Miré la sección de personas en su red profesional. El tamaño lo escribe la propia empresa; los perfiles los crean las personas. Su página tampoco tenía la insignia de verificación ni una cuenta de pago. Que falten no prueba un engaño, y tenerlas tampoco demostraría que es honesta.'
    - icono: opiniones
      titulo: Las opiniones son independientes
      resultado: no-concluye
      esperaba: 'Opiniones variadas, con fechas y detalles.'
      encontre: '14 opiniones, todas de 5 estrellas y con palabras parecidas.'
      como: 'Pocas opiniones perfectas no prueban nada, ni a favor ni en contra. Faltaba revisar las fechas y el historial de cada perfil.'
    - icono: mapa
      titulo: La ubicación es una sola
      resultado: no-concluye
      esperaba: La misma ciudad en el sitio y en el contrato.
      encontre: 'El sitio nombraba una ciudad y el contrato, otra.'
      como: 'Comparé las direcciones de cada página con la del contrato. Puede ser una mudanza o un trabajo remoto, así que quedó como pregunta.'
    - icono: contrato
      titulo: El contrato me deja salir
      resultado: pasa
      esperaba: 'Sin pagos, multas ni exclusividad.'
      encontre: Se termina con 30 días de aviso y no tiene costos.
      como: 'Leí todas las cláusulas y busqué cinco cosas: quién paga, cuándo, qué se descuenta, qué me prohíbe y cómo termina. La comisión seguía solo 3 meses después de salir.'
    - icono: negocio
      titulo: Se sabe quién responde si algo falla
      resultado: no-concluye
      esperaba: Una cláusula que diga quién se hace cargo ante el cliente.
      encontre: 'La empresa firma con el cliente y entrega el servicio, pero no vi una cláusula sobre las fallas.'
      como: 'Al vender, la cara visible soy yo. Hay que pedirlo por escrito: quién atiende el reclamo, en qué plazo y qué pasa con mi comisión si devuelven el dinero.'
    - icono: pago
      titulo: Alguien ya cobró
      resultado: bloqueado
      esperaba: Una persona del programa confirma que le pagaron.
      encontre: No encontré a nadie que lo contara.
      como: 'Es la prueba más importante y no podía ejecutarla solo. Quedó como pregunta pendiente antes de firmar.'
  red:
    titulo: 'No todo es automatizar: conecta los datos'
    intro: 'Cada dato por separado parecía normal. Las preguntas que importaban aparecieron al unirlos, como en una red de neuronas: una señal sola dice poco, varias conectadas dicen algo nuevo.'
    nodos:
      - { icono: marketing, nombre: Marketing, dato: 'Qué promete la marca y con qué cifras: desde 2018, más de 40 personas.' }
      - { icono: registro, nombre: Registro, dato: 'Desde cuándo existe la empresa para el servicio tributario: 11 meses.' }
      - { icono: personas, nombre: Personas, dato: 'Quiénes dicen trabajar ahí en su red profesional: una persona.' }
      - { icono: lupa, nombre: Buscador, dato: 'Qué aparece al buscar el nombre: otra empresa, casi homónima y más antigua.' }
      - { icono: opiniones, nombre: Opiniones, dato: 'Cuántas son, qué nota ponen y cómo están escritas: 14, todas perfectas y parecidas.' }
      - { icono: negocio, nombre: Negocio, dato: 'Cómo gana dinero y quién hace cada parte: yo vendo, la empresa firma y entrega.' }
      - { icono: contrato, nombre: Contrato, dato: 'Qué queda por escrito, y también qué no aparece.' }
    conexiones:
      - une: [Marketing, Registro]
        pregunta: '¿De quién son los años de experiencia?'
        hallazgo: 'El anuncio parte en 2018 y el registro, hace 11 meses. Uno de los dos habla de otra cosa.'
      - une: [Marketing, Personas]
        pregunta: '¿Dónde están los otros 39?'
        hallazgo: 'La cifra la escribe la empresa. Los perfiles los crean las personas, y no estaban.'
      - une: [Buscador, Opiniones]
        pregunta: '¿A qué empresa están elogiando?'
        hallazgo: 'Con dos nombres casi iguales, una buena opinión puede ser de la otra. Las de la homónima no servían como respaldo.'
      - une: [Negocio, Contrato]
        pregunta: '¿Quién da la cara si el servicio falla?'
        hallazgo: 'El cliente me conoce a mí, pero el contrato no decía quién responde. Leer solo el contrato no lo mostraba: faltaba mirar el negocio.'
    cierre: 'Una herramienta ejecuta los pasos que le diste. Tu pensamiento lógico, crítico y analítico encuentra los pasos que nadie había imaginado.'
  hipotesis:
    - icono: piramide
      titulo: Es una venta piramidal
      texto: 'En una pirámide pagas por entrar y ganas por reclutar. El contrato no pedía dinero ni hablaba de reclutar: solo pagaba por vender. Tenía otros problemas, pero no ese.'
      conclusion: Falso positivo
      descartada: true
    - icono: mundo
      titulo: Es filial de una empresa extranjera
      texto: 'Encontré otra empresa con un nombre casi igual, más antigua y con personal visible. Cambiaban el sitio, el rubro y el país, y ninguna nombraba a la otra.'
      conclusion: Sin evidencia
      descartada: false
    - icono: anzuelo
      titulo: Es phishing o buscan juntar datos
      texto: 'No vi señales de phishing: el enlace era del mismo dominio y no pedía claves, tarjeta ni documento. Pero ya tienen mi correo y lo que envié al postular. Qué harán con eso no lo puedo comprobar desde afuera.'
      conclusion: 'Sin señales, no descartado'
      descartada: false
    - icono: ensayo
      titulo: Es un ejercicio para ponerme a prueba
      texto: 'También pensé que alguien podía estar evaluando cómo analizo. Nada lo indicaba y no encontré una prueba que pudiera negarlo. Una idea que no se puede probar no sirve para decidir.'
      conclusion: No se puede probar
      descartada: false
  bloques:
    - titulo: Les doy el beneficio de la duda
      intro: 'Están registrados y quieren crecer, igual que yo. También me gustó su forma de vender. Eso alcanza para esperar, no para firmar.'
      tarjetas:
        - icono: reloj
          titulo: Esperar unos meses
          texto: 'Miraré si aparecen más opiniones, personas del equipo y alguien que cuente que le pagaron. Después leeré el contrato de nuevo.'
        - icono: candado
          titulo: Cuidar mis datos
          texto: 'Puedo preguntar qué datos míos tienen y pedir que los eliminen. Mientras tanto, desconfío de cualquier mensaje que use lo que envié al postular.'
        - icono: escudo
          titulo: No confiar en los sellos
          texto: 'Un dominio .cl solo muestra que alguien registró ese nombre. Un perfil verificado tampoco impide que usen mal mis datos. Sin mi firma no hay acuerdo, y esa es la barrera que controlo.'
    - titulo: Lo que la empresa podría corregir
      intro: 'Las mismas pruebas sirven para revisar la confianza que transmite una marca. No es un estudio de marketing ni de SEO: no medí visitas, posiciones, ventas ni competencia.'
      tarjetas:
        - icono: reloj
          titulo: Una antigüedad que no calza
          texto: Explicar en el sitio desde cuándo trabaja el equipo y desde cuándo existe la empresa.
        - icono: personas
          titulo: Un equipo que no se ve
          texto: 'Mostrar personas con nombre y cargo, y ajustar el tamaño declarado al real.'
        - icono: lupa
          titulo: Un nombre que se confunde
          texto: 'Aclarar en el sitio que no es la otra empresa, para que quien la busque no llegue a la equivocada.'
        - icono: pago
          titulo: Nadie cuenta si le pagaron
          texto: Ofrecer el contacto de alguien que ya esté en el programa.
    - titulo: Ten cuidado antes de hacer clic
      intro: 'Buscar trabajo da apuro, y el apuro hace saltarse pruebas. Una oferta seria puede esperar a que la revises.'
      tarjetas:
        - icono: enlace
          titulo: Lee la dirección completa
          texto: Mantén presionado el enlace y mira en qué dominio termina.
        - icono: mundo
          titulo: 'Si dudas, no uses el botón'
          texto: Escribe tú la dirección del sitio oficial.
        - icono: candado
          titulo: No repitas una clave
          texto: Si te piden crear una cuenta, usa una clave que no tengas en otra parte.
        - icono: correo
          titulo: Un código no se comparte
          texto: 'El código que llega a tu correo o teléfono es solo para ti, aunque te lo pida alguien amable.'
    - titulo: Cuándo no seguir
      intro: Con una sola de estas señales, yo me detengo.
      tarjetas:
        - icono: pago
          titulo: Te piden pagar
          texto: 'Para entrar, para capacitarte o para empezar a trabajar.'
        - icono: alto
          titulo: Te piden datos sensibles antes de un contrato
          texto: 'Claves, datos de tu tarjeta o una foto de tu documento.'
        - icono: reloj
          titulo: Te apuran
          texto: Te presionan para firmar o evitan responder por escrito.
        - icono: contrato
          titulo: No cumplen lo que ofrecieron
          texto: Lo cambian sin explicarlo o lo niegan cuando preguntas.
    - titulo: Los límites de este método
      intro: Un informe honesto también dice lo que no sabe.
      tarjetas:
        - icono: duda
          titulo: La falta de evidencia no demuestra un engaño
          texto: Una empresa nueva puede ser honesta.
        - icono: pago
          titulo: Una prueba que pasa no garantiza el pago
          texto: Solo dice que ese día no encontré ese problema.
        - icono: contrato
          titulo: No reemplaza a un abogado
          texto: 'Leer el contrato ayuda a preguntar mejor, no a dar una opinión legal.'
        - icono: candado
          titulo: No probé la seguridad de su sitio
          texto: 'Eso requiere permiso escrito. Tampoco escribí a sus clientes ni a su personal, y no publico el nombre porque el artículo trata del método.'
  lista:
    titulo: Pruébalo con tu próxima oferta
    intro: 'Marca solo lo que comprobaste tú, no lo que la empresa dice de sí misma. Tus marcas no se guardan ni se envían.'
    puntos:
      - El correo y los enlaces usan el dominio oficial
      - La empresa aparece en el registro tributario
      - La antigüedad del registro calza con la que anuncia
      - Encontré personas reales que trabajan ahí
      - 'Hay opiniones con detalles, en fechas distintas'
      - Busqué el nombre y no la confundo con otra empresa
      - Entiendo cómo gana dinero y qué parte me toca
      - Leí el contrato completo
      - No tengo que pagar nada para entrar
      - 'Sé cuánto, cuándo y cómo me pagan'
      - Sé cómo terminar el contrato
      - Sé quién responde si el servicio falla
      - Hablé con alguien que ya cobró
faq:
  - q: '¿Cómo sé si una oferta de trabajo es real?'
    a: 'Compara lo que la oferta afirma con fuentes que la empresa no controle: el registro tributario, las personas que dicen trabajar ahí, opiniones con fecha y el contrato completo. Ninguna fuente basta por separado. Si dos se contradicen, pide la explicación por escrito antes de firmar o de entregar datos.'
  - q: '¿Que una empresa sea nueva significa que es una estafa?'
    a: 'No. Una empresa nueva puede ser honesta y tener pocas opiniones o poco personal visible. Lo que conviene preguntar es por qué anuncia una antigüedad o un tamaño que no calzan con el registro. La diferencia es un riesgo que hay que aclarar, no la prueba de un engaño.'
  - q: '¿Qué tiene que ver esto con el trabajo de un QA?'
    a: 'Es el mismo razonamiento: definir requisitos, comparar lo esperado con lo encontrado, reconocer lo que no se pudo probar y decidir según el riesgo. Automatizar ejecuta los pasos conocidos. Conectar el negocio, las cifras, el marketing y el contrato ayuda a descubrir las preguntas que faltaban.'
  - q: '¿Un sitio con dominio .cl es una empresa chilena?'
    a: 'No necesariamente. NIC Chile permite que personas y empresas extranjeras inscriban un dominio .cl de forma directa, sin un representante en el país. El dominio muestra que alguien registró ese nombre y nada más. Para saber si la empresa existe hay que consultar su registro tributario y compararlo con el contrato.'
sources:
  - title: 'Servicio de Impuestos Internos. Consultar situación tributaria de terceros'
    url: https://www.sii.cl/ccp/consultas_sit_trib.html
  - title: 'NIC Chile. ¿Cómo pueden inscribir un dominio .CL los extranjeros?'
    url: https://www.nic.cl/ayuda/faq/ins-19.html
  - title: 'CSIRT Nacional. Phishing para reclutar trabajadores en supermercado (8FPH20-00188-01)'
    url: https://www.csirt.gob.cl/alertas/8fph20-00188-01/
  - title: 'CSIRT Nacional. Alerta de campaña fraudulenta (ACF26-01129)'
    url: https://csirt.gob.cl/alertas/acf26-01129/
  - title: 'Biblioteca del Congreso Nacional. Ley 19.628, sobre protección de la vida privada'
    url: https://www.bcn.cl/leychile/navegar?idNorma=141599
  - title: 'ISTQB. Certified Tester Foundation Level v4.0'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
---

> **Para quién es:** quien busca trabajo y recibe una oferta que no sabe si creer, y QA que quieren practicar el análisis de riesgos fuera del software.

_Caso basado en una experiencia real. La empresa, el rubro, las fechas y todas las cifras fueron cambiados. "Acme Solar" no existe._

Me aceptaron en un programa de ventas por comisión. El correo era amable, el sitio se veía bien y no había que pagar nada. Antes de firmar hice lo que hago con un sistema que no conozco: escribí qué tenía que cumplir, lo comparé con lo que encontré y anoté lo que no pude probar.

El resultado no fue "es una estafa" ni "es confiable". Fue **no firmar todavía**, con motivos que cualquiera puede revisar.

## Un QA no solo piensa en las pruebas

Ejecutar casos es una parte del trabajo. Automatizarlos, otra. Pero ninguna herramienta decide sola qué vale la pena preguntar.

Para probar bien algo hay que entender de dónde viene:

- **El negocio.** Cómo gana dinero, quién hace cada parte y quién responde cuando falla.
- **Las cifras.** De dónde sale cada número y quién lo escribió.
- **El marketing.** Qué promete la marca y qué deja fuera.
- **La presencia en buscadores (SEO).** Qué encuentra una persona cuando busca ese nombre, y si llega a la empresa correcta.
- **Los documentos.** Qué queda por escrito y qué no aparece.

En este caso la prueba más útil no fue abrir el sitio. Fue poner una frase del sitio al lado de una fecha del registro tributario.

## La red de antecedentes

Imagina una red de neuronas. Una sola recibe una señal y dice poco. Cuando varias se conectan, aparece una respuesta que ninguna tenía por su cuenta. Es una comparación, no una descripción de cómo funciona el cerebro, pero sirve para ordenar un análisis: cada antecedente es un nodo y cada pregunta nace donde se cruzan dos.

| Antecedentes que uní            | Pregunta que apareció                   | Por qué no se veía antes                                                                   |
| ------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------ |
| Marketing + registro tributario | ¿De quién son los años de experiencia?  | El anuncio decía 2018 y el registro, 11 meses. Cada dato por separado parecía normal.      |
| Marketing + personas            | ¿Dónde están los otros 39?              | La cifra de personal la escribe la empresa; los perfiles los crean las personas.           |
| Buscador + opiniones            | ¿A qué empresa están elogiando?         | Existía otra empresa con un nombre casi igual y más antigua.                               |
| Negocio + contrato              | ¿Quién da la cara si el servicio falla? | El contrato se leía completo. Lo que faltaba solo se nota al saber cómo funciona la venta. |

La última fila es la que más me enseñó. Una cláusula ausente no llama la atención al leer. Solo aparece cuando ya sabes qué debería estar ahí.

### Cómo armar tu propia red

1. Anota cada antecedente con su fuente y con **quién lo controla**.
2. Une primero los que controla la empresa con los que no controla.
3. Por cada unión, escribe una pregunta. Si los dos datos calzan, también anótalo.
4. Convierte la pregunta en un caso de prueba: qué esperabas y qué encontraste.
5. Detente cuando una unión nueva ya no cambie tu decisión.

El riesgo de este método es ver patrones donde no los hay. Por eso cada conexión termina en una pregunta comprobable y no en una conclusión.

## Qué probé y qué encontré

| #   | Caso                                 | Resultado   |
| --- | ------------------------------------ | ----------- |
| 1   | El correo viene de la empresa        | Pasa        |
| 2   | El botón lleva a donde dice          | Pasa        |
| 3   | La antigüedad calza con el registro  | Falla       |
| 4   | Se ven personas detrás               | Falla       |
| 5   | Las opiniones son independientes     | No concluye |
| 6   | La ubicación es una sola             | No concluye |
| 7   | El contrato me deja salir            | Pasa        |
| 8   | Se sabe quién responde si algo falla | No concluye |
| 9   | Alguien ya cobró                     | Bloqueado   |

Son 3 casos que pasan, 2 que fallan, 3 que no concluyen y 1 bloqueado. El detalle de cada uno, con la forma de repetirlo, está en la vista Visual.

**No conté los resultados para decidir.** Un caso bloqueado pesó más que tres que pasaron, porque era el de mayor impacto: si nadie confirma que le pagaron, el resto importa poco. Es la misma idea de [estimación y riesgos](../estimacion-y-riesgos/): probabilidad por impacto, no cantidad de casos en verde.

## Probar también mis sospechas

Desconfiar no es lo mismo que tener razón. Escribí cada sospecha como hipótesis y busqué qué la contradecía:

- **Venta piramidal:** falso positivo. El contrato no cobraba por entrar ni pagaba por reclutar.
- **Filial de una empresa extranjera:** sin evidencia. Se parecían en el nombre y en nada más.
- **Phishing o recolección de datos:** sin señales, pero no descartado. Lo que harán con los datos que ya envié no se puede comprobar desde afuera.
- **Un ejercicio para evaluarme:** no se puede probar, así que no lo usé para decidir.

El primer punto importa. Si hubiera publicado mi primera impresión, habría acusado a una empresa de algo que su propio contrato desmentía.

## Cuidado con los enlaces y con tus datos

El CSIRT de Gobierno ya alertó de una campaña de phishing que se hacía pasar por una cadena de supermercados que buscaba personal, para pedir información personal a través de un enlace. Su recomendación para otros engaños por correo sirve igual aquí: si dudas, cierra el mensaje y entra al sitio escribiendo tú la dirección.

Tres cosas que un sello no demuestra:

- **Un dominio `.cl`** lo puede inscribir directamente alguien del extranjero, sin representante en Chile.
- **Un perfil verificado** dice algo sobre la cuenta, no sobre cómo usarán tus datos.
- **El candado del navegador** indica que la conexión viaja cifrada, no que quien está al otro lado sea honesto.

Si ya enviaste tus datos y decides no seguir, puedes preguntar qué guardaron y pedir que los eliminen. En Chile, la Ley 19.628 reconoce derechos sobre tus datos personales, con sus condiciones y excepciones.

## Lo que este método no prueba

- Que no haya evidencia no demuestra un engaño. Una empresa nueva puede ser honesta.
- Una prueba que pasa no garantiza que te paguen. Las pruebas muestran que hay defectos, no que no los haya: es el primero de los [siete principios](../siete-principios/).
- No reemplaza la opinión de un abogado sobre un contrato.
- No medí el SEO, las visitas ni las ventas de la empresa. Solo miré lo que ve cualquier persona que la busca.
- No probé la seguridad de su sitio, porque eso requiere permiso escrito.

## Aplicarlo con IA, con criterio

- Pídele a la IA que busque **contradicciones** entre dos textos, no que te diga si la empresa es confiable.
- Antes de pegar un contrato, borra nombres, identificadores y datos de contacto.
- Exige la fuente de cada afirmación y ábrela tú. Una respuesta segura no es evidencia.
- Pregúntale qué falta en tu red de antecedentes. Después decide tú qué conexión tiene sentido.
- No le delegues la firma. La decisión y sus consecuencias son tuyas.
