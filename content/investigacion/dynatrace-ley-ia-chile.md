---
slug: dynatrace-ley-ia-chile
title: 'Dynatrace en Chile: ley de IA y Ley 21.719 para QA'
description: 'Análisis QA con fuentes oficiales: qué cambia con la ley de IA en Chile, qué exige la Ley 21.719 y cómo responder derechos de datos con Dynatrace.'
date: 2026-12-21
updated: 2026-12-21
version: '1.0'
review: abierta
changes:
  - version: '1.0'
    date: 2026-12-21
    note: 'Primera publicación en revisión abierta, con 8 correcciones registradas antes de publicar (sección 18).'
tags: [normativa, ia, datos-personales, observabilidad, riesgos]
aiAssisted: true
image: og.png
legislation: [ley-21719, ley-21663]
mentions:
  - name: Dynatrace
    url: https://www.dynatrace.com/
faq:
  - q: '¿La ley de IA de Chile prohíbe usar Dynatrace?'
    a: 'No. Al 21 de diciembre de 2026, ninguna norma vigente ni en trámite prohíbe Dynatrace. La indicación sustitutiva del Ejecutivo, del 4 de diciembre de 2026, elimina los usos prohibidos y los niveles de riesgo, y deja la fiscalización a cada regulador sectorial. El proyecto sigue en el Senado y puede cambiar (fuentes: DOE y minuta del Ministerio de Ciencia).'
  - q: '¿Desde cuándo rige la Ley 21.719 de datos personales?'
    a: 'Desde el 15 de octubre de 2027. Se publicó en el Diario Oficial el 13 de diciembre de 2024 y debía regir el 1 de diciembre de 2026, pero la Ley 21.855 postergó su entrada en vigencia. Hasta esa fecha rige la Ley 19.628 (fuentes: Diario Oficial y Cuatrecasas).'
  - q: '¿Qué plazo hay para responder una solicitud de acceso a datos personales?'
    a: 'Treinta días corridos, prorrogables una vez por igual período, cuando rija la Ley 21.719. Lo fija el artículo 11 de la Ley 19.628, en el texto de la Ley 21.719. Si la persona pide el bloqueo temporal de sus datos, hay que responder en dos días hábiles (fuente: Diario Oficial, 13 de diciembre de 2024).'
  - q: '¿Sensitive Data Center de Dynatrace cubre todos los datos?'
    a: 'No. Según la documentación de Dynatrace, Sensitive Data Center exporta, borra y limpia solo logs de Grail. Para borrar eventos, trazas, sesiones o grabaciones se usa la API de borrado de registros de Grail, y ese borrado es definitivo. La rectificación y el bloqueo dependen de los procesos de cada empresa.'
  - q: '¿Hay una región de Dynatrace SaaS en Chile?'
    a: 'No. Según la documentación de Dynatrace, la región SaaS más cercana a Chile es São Paulo, en AWS. Usarla implica una transferencia internacional de datos, que la Ley 21.719 regula. La alternativa es Dynatrace Managed, instalado en infraestructura propia, que exige al menos tres nodos en producción.'
  - q: '¿Puedo confiar en este análisis hecho con IA?'
    a: 'Solo después de verificarlo. Este artículo se hizo con IA, y la revisión contra fuentes primarias encontró ocho errores de la IA que lo redactó, con apariencia de rigor y ya corregidos. Cada dato lleva su fuente e insignia, y las cifras de costos y escenarios son simuladas. Antes de decidir, revisa la fuente primaria y consulta a un abogado.'
sources:
  - title: 'Senado: presentación del MinCTCI sobre la indicación sustitutiva (2026)'
    url: https://microservicio-documentos.senado.cl/v1/archivos/a5d218fc-4138-4c25-9d08-afa36ec59128?includeContent=true
  - title: 'BCN: reglamento de la Red de Conectividad Segura del Estado (uso de .gob.cl, art. 8)'
    url: https://www.bcn.cl/leychile/navegar?idNorma=1212425
  - title: 'Senado: tramitación del boletín 16.821-19'
    url: https://tramitacion.senado.cl/appsenado/templates/tramitacion/index.php?boletin_ini=16821-19
  - title: 'Senado: tramitación del boletín 15.869-19 (urgencia del 16-12-2026)'
    url: https://tramitacion.senado.cl/wspublico/tramitacion.php?boletin=15869
  - title: 'Cámara de Diputados: ficha de tramitación del proyecto de IA'
    url: https://www.camara.cl/legislacion/proyectosdeley/tramitacion.aspx?prmID=17429
  - title: 'Informe de la Comisión de Desafíos del Futuro del Senado (nov. 2026)'
    url: https://www.camara.cl/verDoc.aspx?prmID=28382&prmTIPO=INFORMEPLEY
  - title: 'Oficio de ley a la Cámara Revisora (13-10-2025)'
    url: https://www.camara.cl/verDoc.aspx?prmID=35352&prmTIPO=OFICIOPLEY
  - title: 'BCN Labor Parlamentaria: sesión del 13-10-2025'
    url: https://www.bcn.cl/laborparlamentaria/documento?id=708692
  - title: 'BCN: Ley 21.719'
    url: https://www.bcn.cl/leychile/navegar?idNorma=1209272
  - title: 'Diario Oficial: texto de la Ley 21.719 (13-12-2024)'
    url: https://www.diariooficial.interior.gob.cl/publicaciones/2024/12/13/44023/01/2583630.pdf
  - title: 'BCN: reglamento de reporte de incidentes de la Ley 21.663'
    url: https://www.bcn.cl/leychile/navegar?idNorma=1211466
  - title: 'Cámara: despacho del proyecto de IA al Senado (13-10-2025)'
    url: https://www.camara.cl/cms/2025/10/13/camara-despacho-marco-regulatorio-para-uso-de-la-inteligencia-artificial-ia/
  - title: 'Cámara: aprobación en general del proyecto de IA (4-8-2025)'
    url: https://www.camara.cl/cms/2025/08/04/camara-apoyo-en-general-regulacion-de-inteligencia-artificial-ia/
  - title: 'BCN: balance legislativo de la Ley 21.719'
    url: https://www.bcn.cl/balance-legislativo/detalle/ficha_LEY_21719_2024-12-13
  - title: 'CMF: consulta sobre modificación del Capítulo 20-7 (abril de 2026)'
    url: https://www.cmfchile.cl/portal/prensa/625/w4-article-109289.html
  - title: 'BCN: Circular N.º 3.629, RAN 20-7 sobre servicios en la nube'
    url: https://www.bcn.cl/leychile/navegar?idNorma=1113077
  - title: 'CMF: NCG N.º 573 sobre externalización en seguros (12-8-2026)'
    url: https://www.cmfchile.cl/portal/prensa/625/w4-article-112580.html
  - title: 'Data security controls (regiones de datos)'
    url: https://docs.dynatrace.com/docs/manage/data-privacy-and-security/data-security/data-security-controls
  - title: 'Sensitive Data Center'
    url: https://docs.dynatrace.com/latest/administer/data-privacy/sensitive-data-center
  - title: 'Record deletion in Grail via API'
    url: https://docs.dynatrace.com/latest/operate/record-deletion-in-grail
  - title: 'Rate card de precios'
    url: https://www.dynatrace.com/pricing/rate-card
  - title: 'Requisitos de hardware de Dynatrace Managed'
    url: https://docs.dynatrace.com/managed/shortlink/managed-requirements
  - title: 'Caso de cliente: Cencosud Scotiabank'
    url: https://www.dynatrace.com/customers/cencosud-scotiabank/
  - title: 'Comunicado: Dynatrace Intelligence'
    url: https://www.dynatrace.com/news/press-release/dynatrace-intelligence-redefines-observability/
  - title: 'NVD: CVE-2025-65176 (Dynatrace OneAgent)'
    url: https://nvd.nist.gov/vuln/detail/CVE-2025-65176
  - title: 'Parlamento Europeo: Digital Omnibus on AI'
    url: https://www.europarl.europa.eu/legislative-train/package-digital-package/file-digital-omnibus-on-ai
  - title: 'Minuta atribuida al MinCTCI, en minctci.gob.cl (dominio no confirmado): indicación sustitutiva N.º 779-374 (4-12-2026)'
    url: https://minctci.gob.cl/wp-content/uploads/2026/12/Minuta-comunicacional-PL-de-Inteligencia-Artificial-indicacion-sustitutiva-779-374.pdf
  - title: 'DOE: el Ejecutivo ingresa la indicación sustitutiva (dic. 2026)'
    url: https://actualidadjuridica.doe.cl/ejecutivo-ingresa-indicacion-sustitutiva-al-proyecto-de-ley-de-inteligencia-artificial-y-elimina-clasificacion-general-de-riesgos/
  - title: 'CLAPES UC: Regulación de IA en Chile, actualización de diciembre de 2026'
    url: https://s3.us-east-2.amazonaws.com/assets.clapesuc.cl/Regulacion_IA_Chile_CLAPESUC_dic2026_6b009d3e47.pdf
  - title: 'El Desconcierto: cambios de la indicación sustitutiva'
    url: https://eldesconcierto.cl/actualidad/el-volantazo-lincolao-la-ley-ia-borra-usos-prohibidos-y-niveles-riesgo-innovar-menos-reglas-n5464866
  - title: 'Diario Financiero: la Cámara despacha el proyecto de IA al Senado'
    url: https://www.df.cl/df-lab/tech-negocios/camara-despacha-al-senado-proyecto-de-ley-del-gobierno-que-regula-los
  - title: 'Cuatrecasas: Ley 21.855 posterga la ley de datos personales'
    url: https://www.cuatrecasas.com/es/latam/propiedad-intelectual/art/ley-posterga-proteccion-datos-personales
  - title: 'Alejandro Barros: comparación del texto de la Cámara y la indicación (columna de opinión)'
    url: https://www.alejandrobarros.com/ley-de-ia-de-prohibir-a-no-pedir-permiso/
---

> **Para quién es:** QA, equipos de observabilidad y SRE, delegados de protección de datos y líderes de TI que usan o evalúan Dynatrace en Chile.

*Vigente al 21 de diciembre de 2026. Se actualizará cuando avance el proyecto de ley.*

> **Análisis estratégico con datos simulados.** Las cifras de costos, pérdidas, probabilidades, infraestructura (servidores, logs) y personal, y los casos narrativos, son datos dummy creados para el análisis. No vienen de ninguna empresa ni cliente real. Lo que sí es real y está verificado lleva su insignia: el marco legal, la tramitación y la información pública de Dynatrace.
>
> **Hecho con IA, que puede equivocarse.** Este artículo se investigó y redactó con Claude (Anthropic). Antes de tomar una decisión, verifica cada dato en su fuente oficial. Los riesgos de este método están en la sección 19.7, y la validación guiada por especialistas, en la 19.8.
>
> **No es asesoría legal.** Es un análisis independiente, sin relación ni patrocinio de Dynatrace ni de ninguna autoridad. Antes de decidir, consulta a un abogado.

---

## 1. Resumen ejecutivo

- **La ley de IA aún no existe.** El proyecto (boletines 15.869-19 y 16.821-19) está en el Senado, con urgencia de "discusión inmediata" desde el 16 de diciembre de 2026.
- **El proyecto cambió de enfoque.** El 4 de diciembre de 2026, el gobierno ingresó una indicación sustitutiva (Oficio N.º 779-374). Elimina los niveles de riesgo, los usos prohibidos y el régimen de alto riesgo, y deja la fiscalización en los reguladores sectoriales.
- **Por esta ley, el riesgo de tener que apagar la IA de Dynatrace es bajo si se aprueba la indicación.** El riesgo principal pasa a otras normas:
  - la **Ley 21.719** de datos personales, que entra en vigencia el **15 de octubre de 2027**;
  - el **regulador sectorial** (por ejemplo, la CMF);
  - la **responsabilidad civil** del implementador.
- **Dynatrace tiene herramientas para dos derechos.** Para el acceso, Sensitive Data Center exporta datos, pero solo de logs. Para la supresión, la API de borrado de Grail cubre logs, eventos, trazas, sesiones y grabaciones. Cumplir la ley sigue siendo responsabilidad de la empresa: la rectificación, el bloqueo y la oposición dependen de sus procesos y su configuración.
- **La medida más barata y efectiva** es minimizar los datos personales que entran a Dynatrace, exigir aprobación humana para los agentes de IA y firmar un acuerdo de tratamiento de datos que prohíba entrenar modelos con los datos del cliente.

---

## 2. Alcance y metodología QA

**Preguntas que valida este análisis:**
1. ¿Qué normas chilenas aplican hoy y cuáles vienen al usar Dynatrace y su IA?
2. ¿En qué estado real está la ley de IA y hacia dónde va?
3. ¿Qué riesgos, costos y escenarios de contingencia existen?
4. ¿Qué derechos tienen los usuarios y puede Dynatrace cumplirlos?
5. ¿Qué gobernanza, flujos y controles se necesitan?

**Criterio de validación:** cada afirmación relevante se contrastó con una fuente y se clasificó así:

| Insignia | Significado |
|---|---|
| ✅ | Validado con fuente oficial (gobierno, Congreso, BCN, CMF o documentación oficial de Dynatrace) |
| 🟡 | Validado con fuente secundaria (prensa, estudios de abogados, academia, comunidad) |
| ⚪ | No verificado: la fuente no estaba accesible |
| ❌ | Afirmación previa que fue corregida o descartada tras validar |

La metodología completa y cómo replicarla están en la **sección 19**. Los escenarios incorrectos y correctos están en la **sección 14**, y los escenarios catastróficos en la **sección 15**.

---

## 3. Contexto: Dynatrace en Chile

Dynatrace es una plataforma de observabilidad: monitoreo de aplicaciones, infraestructura, logs y experiencia de usuario. Su IA se agrupa bajo el nombre Dynatrace Intelligence, que combina IA determinística con agentes capaces de actuar dentro de los límites que se les definan.

| Afirmación | Estado | Fuente |
|---|---|---|
| Cencosud Scotiabank usa Dynatrace y redujo el tiempo de resolución de incidentes en 87,5% | ✅ | [Caso oficial Dynatrace](https://www.dynatrace.com/customers/cencosud-scotiabank/) |
| Dynatrace SaaS no tiene región en Chile; la más cercana es São Paulo | ✅ | [Dynatrace: data security controls](https://docs.dynatrace.com/docs/manage/data-privacy-and-security/data-security/data-security-controls) |
| Dynatrace Intelligence combina IA determinística con agentes que actúan dentro de límites definidos | ✅ | [Comunicado de Dynatrace](https://www.dynatrace.com/news/press-release/dynatrace-intelligence-redefines-observability/) |

**Implicancia:** usar Dynatrace SaaS desde Chile implica **transferencia internacional de datos**.

---

## 4. Marco normativo vigente y en trámite

| Norma | Estado al 21-12-2026 | Qué exige para Dynatrace | Validación |
|---|---|---|---|
| **Ley 19.628** (datos personales) | Vigente hasta que rija la Ley 21.719, que la modifica | Uso lícito de datos y derechos básicos de los titulares | ✅ |
| **Ley 21.719** (nueva ley de datos) | Publicada el 13-12-2024. Debía regir el 1-12-2026; la Ley 21.855 la postergó al **15-10-2027** | Derechos ARCOP y bloqueo, transferencia internacional, decisiones automatizadas, aviso de vulneraciones a la Agencia y multas de hasta 20.000 UTM (art. 35) | ✅ |
| **Proyecto de ley de IA** (boletines 15.869-19 y 16.821-19) | En el Senado, con indicación sustitutiva y urgencia de discusión inmediata | Si se aprueba la indicación: responsabilidad del implementador y deberes del proveedor | ✅ |
| **Ley 21.663** (Marco de Ciberseguridad) | Publicada el 8-4-2024; vigente | Solo si la empresa presta servicios esenciales o es operador de importancia vital: reportar incidentes al CSIRT Nacional y, en el caso de los operadores de importancia vital, tener un sistema de gestión de seguridad de la información y planes de continuidad | ✅ [BCN](https://www.bcn.cl/leychile/navegar?idNorma=1202434) |
| **CMF, RAN 20-7** (externalización y nube, bancos) | Vigente. La CMF puso en consulta una modificación el 7-4-2026; no se encontró la versión definitiva al 21-12-2026 | Gestión del riesgo de externalización y de terceros, y reporte periódico de proveedores | ✅ [CMF](https://www.cmfchile.cl/portal/prensa/625/w4-article-109289.html) |
| **CMF, NCG N.º 573** (externalización, seguros) | Publicada el 12-8-2026 | Lo mismo para compañías de seguros y reaseguros | ✅ [CMF](https://www.cmfchile.cl/portal/prensa/625/w4-article-112580.html) |

### Línea de tiempo

```mermaid
timeline
    title Línea de tiempo normativa (IA y datos personales en Chile)
    2024-05-07 : Ingresa el mensaje del proyecto de ley de IA
    2024-12-13 : Se publica la Ley 21.719 de datos personales
    2025-10-13 : La Cámara despacha el proyecto de IA al Senado
    2026-04-07 : La CMF pone en consulta cambios al Capítulo 20-7
    2026-10-26 : La comisión del Senado aprueba en general (4-0)
    2026-11-23 : La Ley 21.855 posterga la Ley 21.719
    2026-12-04 : Indicación sustitutiva del Ejecutivo (Oficio 779-374)
    2026-12-16 : Urgencia de discusión inmediata
    2027-10-15 : Entra en vigencia la Ley 21.719
```

---

## 5. Evolución del proyecto de ley de IA

| Elemento | Texto despachado por la Cámara (13-10-2025) | Indicación sustitutiva (4-12-2026) |
|---|---|---|
| Enfoque | Preventivo, por niveles de riesgo | **Habilitante, marco general y tecnológicamente neutral** |
| Niveles de riesgo | 4: inaceptable, alto, limitado y sin riesgo evidente | **Eliminados** |
| Usos prohibidos | Sí, entre ellos la lectura de emociones en el trabajo 🟡 | **Eliminados** (siguen las prohibiciones de otras leyes) |
| Alto riesgo | Gestión de riesgos, supervisión humana y explicabilidad 🟡 | **Eliminado** |
| Reporte de incidentes | Rechazado en la Sala | **No incluido** |
| Fiscalizador | Ninguno: la Sala rechazó asignarlo a la Agencia de Protección de Datos | **Autoridades sectoriales (art. 8); no se crea un regulador de IA** |
| Multas propias | Hasta 20.000 UTM 🟡 | **Sin multas propias; rigen las sanciones sectoriales (art. 8)** |
| Responsabilidad | Acción indemnizatoria en procedimiento sumario 🟡 | **El implementador responde por sus actos y decisiones con IA; el proveedor, por sus propios actos u omisiones (art. 7)** |
| Deberes del proveedor | — | **Ciberseguridad proporcional, interfaces documentadas, respeto a la propiedad intelectual, registro del origen y la base legal de modelos y datos de terceros, y entrenar con datos de clientes solo con autorización expresa (art. 9)** |
| Vigencia | 12 meses tras su publicación | **Primer día del sexto mes siguiente a su publicación** |

Antes de la votación en la Sala, el proyecto asignaba la fiscalización a la Agencia de Protección de Datos y tenía un protocolo de reporte de incidentes. La Sala rechazó ambos, junto con el Consejo Asesor Técnico de IA.

**Fuentes:**
- 🟡 [Minuta atribuida al Ministerio de Ciencia sobre la indicación](https://minctci.gob.cl/wp-content/uploads/2026/12/Minuta-comunicacional-PL-de-Inteligencia-Artificial-indicacion-sustitutiva-779-374.pdf): 23 artículos permanentes y 3 transitorios, y los artículos 7, 8 y 9. Se clasifica como secundaria porque no se pudo confirmar que su dominio sea oficial (ver la observación). Lo esencial está corroborado por el DOE y por Alejandro Barros.
  - *Observación sobre el dominio:* la minuta está en minctci.gob.cl. La ficha del Ministerio en gob.cl publica otro dominio, minciencia.gob.cl, cuya portada redirige a minctci.gob.cl. Pero el resto del sitio sigue funcionando en minciencia.gob.cl, y su buscador no devuelve resultados para "minctci" ni para "https://minctci.gob.cl/" (revisado el 21-12-2026). Ningún canal oficial confirma el dominio nuevo. Ver la sección 19.7.
- ✅ [Cámara: despacho al Senado, 13-10-2025](https://www.camara.cl/cms/2025/10/13/camara-despacho-marco-regulatorio-para-uso-de-la-inteligencia-artificial-ia/) y [aprobación en general, 4-8-2025](https://www.camara.cl/cms/2025/08/04/camara-apoyo-en-general-regulacion-de-inteligencia-artificial-ia/).
- 🟡 [Diario Financiero, 14-10-2025](https://www.df.cl/df-lab/tech-negocios/camara-despacha-al-senado-proyecto-de-ley-del-gobierno-que-regula-los): artículos rechazados en la Sala.
- 🟡 [Columna de Alejandro Barros](https://www.alejandrobarros.com/ley-de-ia-de-prohibir-a-no-pedir-permiso/): usos prohibidos, alto riesgo, multas y responsabilidad del texto de la Cámara. Es una fuente secundaria: conviene confirmar en el oficio de la Cámara.

---

## 6. Escenarios de tramitación

| Escenario | Descripción | Probabilidad |
|---|---|---|
| **1. Se aprueba la indicación, con ajustes** | Marco liviano, con cambios menores en el Senado | Alta en el corto plazo |
| **2. Versión intermedia en comisión mixta** | Base flexible, más algunas prohibiciones o deberes de transparencia exigidos por la Cámara | Media-alta |
| **3. Se traba** | Cuestionamiento constitucional a la indicación sustitutiva total, o falta de acuerdo | Media-baja |
| **Ley restrictiva de IA con datos personales** | Prohibición general | **Muy baja** |

Las probabilidades son un juicio del autor, no un pronóstico ni una fuente.

> **Conclusión:** lo más probable es una ley habilitante. El riesgo regulatorio real para Dynatrace queda en la Ley 21.719 y en los reguladores sectoriales.

---

## 7. Matriz de riesgos al usar Dynatrace

La matriz usa la misma idea de [riesgo = probabilidad × impacto](../estimacion-y-riesgos/) que se aplica para priorizar pruebas.

| # | Riesgo | Con el texto de la Cámara | Con la indicación | Mitigación |
|---|---|---|---|---|
| R1 | Clasificación como alto riesgo | Alto | Desaparece | Clasificar usos: TI o decisiones sobre personas |
| R2 | Multas de la ley de IA | Hasta 20.000 UTM | Sin multas propias | — |
| R3 | Tener que apagar la IA por la ley de IA | Posible | Muy poco probable | Interruptor para apagar la IA |
| R4 | Responder por decisiones tomadas con IA | Alto | **Se mantiene** | Aprobación humana y registro de acciones |
| R5 | Exigencias del regulador sectorial | Indirecto | **Riesgo principal** | Revisar con la CMF u otro regulador |
| R6 | Transferencia internacional de datos | Alto | **Alto (Ley 21.719)** | Acuerdo de tratamiento de datos y región definida |
| R7 | Datos personales en logs y sesiones | Alto | **Alto (Ley 21.719)** | Enmascarar en OneAgent |
| R8 | Vulnerabilidades del agente | Medio | Medio | Parcheo; ver [CVE-2025-65176](https://nvd.nist.gov/vuln/detail/CVE-2025-65176) ✅ |
| R9 | Inferir emociones de empleados | Prohibido | No prohibido por esta ley, pero riesgoso por privacidad y en lo laboral | No evaluar personas con señales de frustración |
| R10 | Contratos sin salida regulatoria | Medio | Medio | Cláusula por cambio regulatorio |
| R11 | Dependencia del proveedor | Medio | Medio | Plan de salida y procedimientos manuales |
| R12 | Costo variable y tipo de cambio | Medio | Medio | Límites de consumo y presupuesto |

---

## 8. Escenarios de cumplimiento

```mermaid
flowchart TD
    A[¿Entran datos de personas a Dynatrace?] -->|No| E1[E1 Solo datos técnicos<br/>Exigencia baja]
    A -->|Sí| B[¿Están seudonimizados o enmascarados?]
    B -->|Sí| E2[E2 Seudonimizados<br/>Exigencia media]
    B -->|No| C[¿De dónde vienen?]
    C -->|Logs y trazas| E3[E3 Logs con datos personales<br/>Exigencia alta]
    C -->|Navegación de clientes| E4[E4 Monitoreo de usuarios y grabación<br/>Exigencia alta]
    C -->|Apps internas| E5[E5 Datos de empleados<br/>Exigencia alta]
    E3 --> D[¿La IA usa esos datos o decide sobre personas?]
    E4 --> D
    E5 --> D
    D -->|Sí| E6[E6 IA sobre personas<br/>Exigencia muy alta]
```

| # | Escenario | Exigencia |
|---|---|---|
| E1 | Solo datos técnicos | Baja |
| E2 | Datos seudonimizados | Media |
| E3 | Datos personales en logs y trazas | Alta |
| E4 | Monitoreo de usuarios y grabación de sesiones | Alta |
| E5 | Datos de empleados | Alta |
| E6 | IA sobre datos personales o decisiones sobre personas | Muy alta |
| E7 | Incidente de seguridad | Crítica |
| E8 | Fin del contrato o migración | Alta |
| E9 | Requerimiento de un fiscalizador | Alta |

**Objetivo de diseño:** mantener el uso en E1 o E2.

---

## 9. Derechos de los usuarios y capacidad de Dynatrace

**Derechos según la Ley 21.719:** acceso, rectificación, supresión, oposición, portabilidad, bloqueo y protección frente a decisiones automatizadas. ✅ [BCN, Ley 21.719](https://www.bcn.cl/leychile/navegar?idNorma=1209272)

**Plazos:**
- 30 días corridos, prorrogables una vez.
- Bloqueo temporal en 2 días hábiles.

✅ Ambos plazos están en el artículo 11 de la Ley 19.628, en el texto que fija la Ley 21.719 ([Diario Oficial, 13-12-2024](https://www.diariooficial.interior.gob.cl/publicaciones/2024/12/13/44023/01/2583630.pdf)): 30 días corridos, prorrogables una vez por igual período, y 2 días hábiles para el bloqueo temporal.

**Quién responde ante el usuario:** la empresa, como **responsable** de los datos. Dynatrace es el **encargado**.

| Derecho | ¿Dynatrace lo permite? | Cómo | Validación |
|---|---|---|---|
| Acceso | ✅ Parcial | Sensitive Data Center: exporta datos de un usuario, **solo de logs en Grail** | ✅ [Docs](https://docs.dynatrace.com/latest/administer/data-privacy/sensitive-data-center) |
| Supresión | ✅ Sí | Sensitive Data Center borra solo logs. La API de borrado de Grail cubre logs, eventos, trazas, sesiones y grabaciones, entre otros. El borrado es definitivo | ✅ [Docs](https://docs.dynatrace.com/latest/operate/record-deletion-in-grail) |
| Rectificación | ⚠️ No en la práctica | Corregir en el sistema de origen y borrar el registro erróneo | Análisis |
| Oposición | ⚠️ Según configuración | Excluir al usuario del monitoreo | Análisis |
| Portabilidad | ⚠️ Parcial | Exportación estructurada, si procede | Análisis |
| Bloqueo | ❌ Sin función específica | Restringir con permisos, o borrar | Análisis |
| Decisiones automatizadas | ⚠️ Según el uso | Revisión humana y explicación | Análisis |

---

## 10. Cruce de escenarios y derechos

| Derecho | E1 | E2 | E3 Logs | E4 Monitoreo de usuarios | E5 Empleados | E6 IA |
|---|---|---|---|---|---|---|
| Acceso | Informar que no hay datos | Usar la correspondencia y exportar | Exportar en Sensitive Data Center | Consultar las sesiones con DQL y exportar el resultado | Con Recursos Humanos | Exportar e informar la decisión |
| Supresión | No aplica | Borrar por ID | Borrado definitivo | Borrar sesiones y grabaciones | Salvo obligación de conservar | Borrar y revisar decisiones |
| Rectificación | No aplica | Corregir en el origen | Borrar el registro erróneo | Borrar | Corregir en el origen | Corregir y volver a decidir |
| Oposición | No aplica | Dejar de asociar el ID | Dejar de registrar el dato | Excluir del monitoreo | Evaluar con legal laboral | Excluir de la IA |
| Bloqueo | No aplica | Restringir por permisos | Restringir por permisos | Restringir o borrar | Restringir | Suspender el uso en la IA |
| Decisiones automatizadas | No aplica | No aplica | No aplica | No aplica | Cuidado al evaluar | **Revisión humana obligatoria** |

---

## 11. Gobernanza

### Roles

| Rol | Responsabilidad |
|---|---|
| Delegado de protección de datos | Recibe solicitudes, controla plazos, decide y responde |
| Dueño de la plataforma Dynatrace | Configuración, búsquedas y borrados |
| Equipo SRE / operaciones | Uso diario y aprobación de las acciones de la IA |
| Legal | Excepciones, contrato y casos complejos |
| Seguridad (CISO) | Incidentes, permisos y parcheo |
| Comité de datos e IA | Aprobar nuevos usos y revisar cada año |
| Dynatrace (encargado) | Procesar por cuenta del cliente, ayudar a responder, avisar incidentes y no entrenar con los datos |

### Documentos obligatorios

1. Política de observabilidad y datos personales.
2. Política de uso de IA en operaciones.
3. Inventario de datos personales en Dynatrace.
4. Procedimiento de derechos de los usuarios.
5. Matriz de retención.
6. Registro de solicitudes atendidas.
7. Contrato y acuerdo de tratamiento de datos.

### Controles recurrentes

| Frecuencia | Control |
|---|---|
| Mensual | Escaneo de datos sensibles indebidos |
| Trimestral | Revisión de permisos y del registro de acciones de la IA |
| Semestral | Simulacro del flujo de derechos |
| Anual | Revisión completa según la normativa vigente |

---

## 12. Flujo de atención de derechos

```mermaid
flowchart TD
    A[1. Recepción<br/>Canal único de solicitudes] --> B[2. Verificar identidad]
    B --> C[3. Registrar y fijar plazo<br/>30 días corridos]
    C -->|Pide bloqueo| D[Bloqueo<br/>Antes de 2 días hábiles]
    C --> E[4. Buscar datos<br/>Dynatrace y otros sistemas]
    E --> F{¿Hay datos?}
    F -->|No| J[Responder: sin datos identificables]
    F -->|Sí| G[5. Evaluación legal<br/>Excepciones de conservación]
    G -->|Procede| H[6. Ejecutar con doble aprobación<br/>Exportar, borrar o restringir]
    G -->|No procede| K[Rechazo fundado<br/>Informar el derecho a reclamar ante la Agencia]
    H --> I[7. Responder y guardar evidencia]
    J --> I
    K --> I
```

*Texto alternativo: flujo de siete pasos, desde la recepción hasta la respuesta con evidencia. Incluye una rama urgente de bloqueo en 2 días hábiles y dos salidas alternativas: sin datos y rechazo fundado.*

| Paso | Responsable | Plazo interno | Acción |
|---|---|---|---|
| 1. Recepción | Delegado de datos | Día 0 | Canal único |
| 2. Identidad | Delegado de datos | Días 1 a 2 | Verificar sin pedir datos de más |
| 3. Registro | Delegado de datos | Día 2 | Derecho, plazo y escenario |
| Bloqueo | Dueño de Dynatrace | ≤ 2 días hábiles | Restringir el acceso o suspender el uso en la IA |
| 4. Búsqueda | Dueño de Dynatrace | Días 3 a 10 | Sensitive Data Center o API, y otros sistemas |
| 5. Evaluación | Legal y delegado | Días 10 a 15 | Excepciones o prórroga |
| 6. Ejecución | Dueño de Dynatrace y aprobador | Días 15 a 20 | Acción irreversible con doble control |
| 7. Respuesta | Delegado de datos | ≤ Día 30 | Respuesta y evidencia de auditoría |

**Indicadores:**
- Solicitudes por tipo de derecho.
- Porcentaje respondido dentro del plazo (meta: 100%).
- Tiempo promedio de respuesta.
- Bloqueos aplicados dentro de 2 días hábiles.
- Hallazgos del escaneo mensual.

---

## 13. Checklist de cumplimiento de la integración

**Antes de contratar**
- [ ] Definir el uso: TI o datos de negocio y clientes.
- [ ] Definir y documentar la región de datos.
- [ ] Evaluar al proveedor (CMF RAN 20-7 o NCG 573 si aplica, y Ley 21.663 si la empresa está en su ámbito).
- [ ] Hacer una evaluación de impacto en datos personales.

**Contrato**
- [ ] Acuerdo de tratamiento de datos con transferencia internacional.
- [ ] Prohibición de entrenar con los datos del cliente (coherente con el art. 9 de la indicación).
- [ ] Información sobre los modelos y datos de terceros.
- [ ] Aviso de incidentes en un plazo definido.
- [ ] Derecho a auditoría.
- [ ] Salida por cambio regulatorio y plan de salida.
- [ ] Responsabilidades e indemnidades por la IA.

**Configuración**
- [ ] Enmascaramiento en OneAgent: RUT, correo, teléfono, tarjeta, IP.
- [ ] Sin parámetros de URL ni cuerpos de solicitudes con datos personales.
- [ ] Grabación de sesiones desactivada o enmascarada.
- [ ] Retención corta para datos personales.
- [ ] Política de privacidad y aviso de cookies actualizados.

**IA**
- [ ] IA solo sobre datos técnicos.
- [ ] Aprobación humana en producción.
- [ ] Registro de cada acción automática.
- [ ] Interruptor para apagar la IA sin perder el monitoreo.

**Seguridad**
- [ ] Parcheo de OneAgent y ActiveGate.
- [ ] Tokens con permisos mínimos y rotación.
- [ ] Inicio de sesión único con doble factor y roles.
- [ ] Revisión de los registros de auditoría.

---

## 14. Escenarios incorrectos vs escenarios correctos

Esta sección contrasta formas equivocadas y formas correctas de manejar cada situación. Sirve como guía de buenas prácticas y como base para revisiones de QA.

### 14.1 Tabla comparativa por área

| Área | ❌ Manejo incorrecto | Consecuencia | ✅ Manejo correcto | Base |
|---|---|---|---|---|
| **Datos que entran a Dynatrace** | Instalar OneAgent con la configuración por defecto y capturar todo | RUT, correos e IP en logs; cada dato es una obligación legal | Enmascarar en el origen y capturar solo lo necesario | Ley 19.628 y Ley 21.719 (minimización) |
| **Grabación de sesiones** | Activarla en todo el sitio para "ver qué hace el cliente" | Se graban formularios con datos personales y de pago | Desactivarla o enmascarar todos los campos; usarla solo en flujos puntuales | Ley 21.719 |
| **Región de datos** | Aceptar la región por defecto sin documentarla | Transferencia internacional sin base contractual | Elegir la región, documentarla y cubrirla en el acuerdo de tratamiento de datos | Ley 21.719, CMF RAN 20-7 |
| **Contrato** | Firmar el contrato estándar sin revisarlo | Sin cláusula de no entrenamiento, ni aviso de incidentes, ni salida | Acuerdo de tratamiento de datos, no entrenamiento, aviso de incidentes, auditoría y salida regulatoria | Indicación, art. 9; CMF RAN 20-7 |
| **Agentes de IA** | Dejar que los agentes actúen solos en producción "para ganar velocidad" | Una acción errónea causa una caída y la empresa responde | Aprobación humana en producción, permisos mínimos y registro de cada acción | Indicación, art. 7 (responsabilidad del implementador) |
| **IA sobre personas** | Usar la IA de Dynatrace para bloquear clientes o marcar fraude de forma automática | Decisión automatizada sin revisión ni explicación | Revisión humana, explicación al afectado y canal de reclamo | Ley 21.719 (decisiones automatizadas) |
| **Empleados** | Usar las señales de frustración o las grabaciones para evaluar el desempeño | Riesgo laboral y de privacidad, y pérdida de confianza | Usarlas solo para medir aplicaciones, nunca para evaluar personas | Ley 21.719; buenas prácticas laborales |
| **Solicitud de acceso** | Responder "Dynatrace es un proveedor externo, pregúntele a ellos" | Incumplimiento: el responsable es la empresa | La empresa busca, exporta y responde, con apoyo de Dynatrace según el contrato | Ley 21.719 (rol del responsable) |
| **Solicitud de supresión** | Que un administrador borre a mano, sin aprobación ni registro | Se borran registros que había que conservar y no hay evidencia | Evaluación legal, doble aprobación, borrado con trazabilidad y evidencia guardada | Ley 21.719; CMF |
| **Bloqueo** | Esperar a resolver todo el caso antes de actuar | Se incumple el plazo de 2 días hábiles | Restringir el acceso por permisos de inmediato, mientras se resuelve | Ley 21.719 |
| **Sin datos encontrados** | No responder porque "no hay nada" | Reclamo ante la Agencia por falta de respuesta | Responder igual, explicando que no hay datos identificables, y registrarlo | Ley 21.719 |
| **Canal de solicitudes** | Aceptar solicitudes por chat, teléfono o correo personal de un ejecutivo | Solicitudes perdidas y plazos vencidos | Un solo canal oficial, con registro y control de plazos | Gobernanza |
| **Incidente de seguridad** | Esperar a que Dynatrace avise, sin plazo pactado | Aviso tardío a la autoridad y a los afectados | Plazo de aviso en el contrato, procedimiento interno y simulacros | Ley 21.663; Ley 21.719 |
| **Ley de IA** | Detener todo el proyecto "hasta que salga la ley" | Se pierde valor operativo sin una razón regulatoria | Avanzar con controles que sirvan para cualquier versión de la ley | Escenarios de tramitación |
| **Ley de IA (al revés)** | Asumir que, como la indicación es liviana, "no hay que hacer nada" | Expuesto a la Ley 21.719, al regulador sectorial y a demandas civiles | Cumplir con datos personales, regulador sectorial y responsabilidad civil | Minuta MinCTCI; Ley 21.719 |
| **Fuentes de información** | Decidir con notas de prensa o con información desactualizada | Decisiones basadas en reglas que ya cambiaron (por ejemplo, fechas de vigencia) | Validar con fuentes oficiales y volver a validar ante cada cambio legislativo | Metodología (sección 19) |
| **Apagar la IA** | No tener un plan y descubrir en una emergencia que nadie sabe operar sin IA | Caídas largas y contrataciones de urgencia | Interruptor para apagar la IA, procedimientos manuales y un NOC de respaldo | Continuidad operativa |
| **Costos** | Dejar el consumo sin límites | Facturas inesperadas en dólares | Límites de consumo, alertas de presupuesto y revisión mensual | Gestión financiera |
| **Gobernanza** | Que "TI se encargue de todo" | Nadie responde por el cumplimiento | Roles definidos: delegado de datos, dueño de la plataforma, legal, CISO y comité | Gobernanza |

### 14.2 Flujo incorrecto vs flujo correcto ante una solicitud de supresión

**❌ Flujo incorrecto**

```mermaid
flowchart TD
    A[Llega un correo al ejecutivo de cuentas] --> B[Se reenvía a TI sin registro]
    B --> C[Un administrador borra a mano en Dynatrace]
    C --> D[Se borran también logs de auditoría]
    D --> E[No se responde al usuario]
    E --> F[Reclamo ante la Agencia y sin evidencia para defenderse]
```

*Texto alternativo: flujo incorrecto en el que la solicitud llega por un canal informal, se borra sin control, se pierden registros obligatorios y no hay respuesta ni evidencia.*

**✅ Flujo correcto**

```mermaid
flowchart TD
    A[Solicitud por canal oficial] --> B[Verificar identidad y registrar plazo]
    B --> C[Bloqueo inmediato si se pide]
    B --> D[Buscar datos en Dynatrace y otros sistemas]
    D --> E[Evaluación legal: qué se conserva]
    E --> F[Borrado con doble aprobación<br/>Políticas protegen auditoría]
    F --> G[Respuesta al usuario y evidencia guardada]
```

*Texto alternativo: flujo correcto con canal oficial, verificación, bloqueo, evaluación legal, borrado controlado y respuesta con evidencia.*

### 14.3 Casos narrativos para capacitación

*Casos ficticios, con datos simulados, para capacitación.*

**Caso 1. Agente de IA en producción**
- ❌ **Incorrecto:** el agente de Dynatrace detecta una anomalía a las 3 AM y revierte un despliegue solo. La reversión borra una corrección crítica y el servicio de pagos cae dos horas. No queda claro quién autorizó la acción.
- ✅ **Correcto:** el agente propone la reversión y notifica al SRE de guardia, que la aprueba o la rechaza en minutos. La acción queda registrada con quién la aprobó y por qué. Solo las acciones de bajo riesgo, definidas por política, se ejecutan sin aprobación.

**Caso 2. Cliente pide sus datos**
- ❌ **Incorrecto:** el área comercial responde que los datos de monitoreo "son técnicos y no son personales". El cliente demuestra que su correo aparece en las URL registradas.
- ✅ **Correcto:** el delegado registra la solicitud, el dueño de la plataforma busca el correo en Sensitive Data Center (logs) y en las sesiones con una consulta DQL, y se entrega la exportación dentro del plazo. Además se corrige el enmascaramiento para que no vuelva a ocurrir.

**Caso 3. Cambio en la ley**
- ❌ **Incorrecto:** la empresa diseña su cumplimiento con el texto aprobado por la Cámara en 2025, sin saber que fue reemplazado por la indicación sustitutiva de diciembre de 2026.
- ✅ **Correcto:** la empresa revisa el estado en las fuentes oficiales (Senado, Cámara y Diario Oficial), actualiza su matriz de riesgos y deja registrado qué cambió.

**Caso 4. Hay que dejar de usar la IA**
- ❌ **Incorrecto:** un regulador sectorial pide suspender el uso de IA sobre datos de clientes y la empresa apaga Dynatrace completo. Se queda sin monitoreo durante una semana.
- ✅ **Correcto:** la empresa usa el interruptor para apagar solo la IA sobre ese tipo de datos, mantiene el monitoreo y activa los procedimientos manuales y el NOC de respaldo.

### 14.4 Casos de prueba QA derivados (anti-patrones)

| ID | Anti-patrón a detectar | Prueba | Resultado esperado |
|---|---|---|---|
| AP-01 | Datos personales sin enmascarar | Buscar patrones de RUT y correo en logs de los últimos 30 días | Cero coincidencias, o hallazgos limpiados y documentados |
| AP-02 | Agente con permisos excesivos | Revisar los permisos del agente y de los tokens de integración | Permisos mínimos y sin acceso de escritura no justificado |
| AP-03 | Acción de IA sin aprobación | Revisar el registro de acciones automáticas en producción | El 100% tiene aprobación o está en la lista permitida |
| AP-04 | Solicitudes fuera del canal | Auditar las solicitudes recibidas por otros medios | Todas redirigidas al canal oficial y registradas |
| AP-05 | Borrado sin evidencia | Revisar el último borrado ejecutado | Tiene aprobación doble y registro de auditoría |
| AP-06 | Contrato sin cláusulas clave | Revisar el contrato contra el checklist de la sección 13 | Todas las cláusulas presentes |
| AP-07 | Normativa desactualizada | Comparar la matriz de riesgos con el último trámite oficial | Matriz actualizada a la fecha del último cambio |

---

## 15. Escenarios catastróficos: prohibición de servicios

Esta sección analiza qué pasaría si una ley, un regulador o un evento externo prohibiera o suspendiera ciertos servicios, y cómo manejar una crisis de esa envergadura.

> Aclaración: ninguna norma vigente ni en trámite (al 21-12-2026) prohíbe Dynatrace ni la IA con datos personales. Estos son escenarios de estrés con datos simulados, para preparar la continuidad del negocio.

### 15.1 Catálogo de escenarios catastróficos

| ID | Escenario | Disparador posible | Probabilidad | Impacto |
|---|---|---|---|---|
| C1 | Prohibición de la IA con datos personales | Una ley de IA restrictiva, contraria a la dirección actual | Muy baja | Alto |
| C2 | Restricción a la transferencia internacional de datos | La Agencia de Protección de Datos no reconoce como adecuado el país de destino, o se exige guardar los datos en Chile | Baja | Muy alto |
| C3 | Orden del regulador sectorial de suspender un servicio en la nube | Fiscalización de la CMF por una evaluación del proveedor deficiente | Baja-media (banca) | Muy alto |
| C4 | Proveedor inhabilitado | Sanciones internacionales, controles de exportación, quiebra, venta o fin de una modalidad (por ejemplo, Managed) | Baja | Crítico |
| C5 | Brecha grave en el proveedor | Ataque a la cadena de suministro a través de OneAgent | Baja-media | Crítico |
| C6 | Combinación: brecha con datos personales sin enmascarar | C5 en una empresa con datos expuestos (escenario E3 o E4) | Baja | Catastrófico |

*Son hipótesis genéricas que aplican a cualquier proveedor en la nube. No se basan en hechos ni anuncios sobre Dynatrace.*

### 15.2 Qué se pierde en cada nivel de gravedad

| Componente de pérdida | 🟢 Escenario bueno | 🟡 Escenario medio | 🔴 Escenario crítico |
|---|---|---|---|
| **Qué ocurre** | Se prohíbe la IA sobre datos personales (C1) y la empresa ya estaba preparada | Se prohíbe la IA y se exige procesar en Chile (C1 + C2), con preparación parcial | Se suspende el servicio de inmediato (C3, C4 o C5), sin preparación |
| **Monitoreo** | Se mantiene completo | Se mantiene, con migración a Managed | **Se pierde** durante días o semanas |
| **IA y automatización** | Apagada solo en lo afectado | Apagada | Perdida |
| **Personal adicional** | 2 SRE temporales | NOC 24/7 y 2 SRE | NOC de emergencia, consultoría y horas extra |
| **Migración** | No necesaria | 6 a 9 meses, con licencias dobles | De emergencia, con sobrecostos |
| **Caídas adicionales** | ~1 hora al mes los primeros meses | ~2 a 3 horas al mes | ~20 horas en el primer mes |
| **Multas** | Ninguna | Poco probables | Posibles: hasta 20.000 UTM (~CLP 1.400 millones) |
| **Reputación y clientes** | Sin impacto | Bajo | Alto: pérdida de clientes y de confianza |
| **Pérdida acumulada en 12 meses** | **~USD 105.000** | **~USD 515.000** | **~USD 2.190.000, sin contar la multa** |

**Supuestos del modelo** (datos simulados; reemplázalos por los de tu empresa):
- Costo de una hora de caída: USD 20.000.
- Licencia de Dynatrace: ~USD 26.700 al mes, ya comprometida.
- Personal: los sueldos de la sección 16.
- Multas: banda de riesgo separada; no se suman a la curva.

### 15.3 Pérdida mensual por escenario (miles de USD)

| Mes | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 | M9 | M10 | M11 | M12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 🟢 Bueno | 25 | 20 | 15 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 | 5 |
| 🟡 Medio | 80 | 70 | 60 | 50 | 50 | 50 | 40 | 30 | 25 | 20 | 20 | 20 |
| 🔴 Crítico | 600 | 400 | 300 | 200 | 150 | 150 | 100 | 80 | 60 | 50 | 50 | 50 |

```mermaid
xychart-beta
    title "Pérdida mensual por escenario (miles de USD)"
    x-axis [M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12]
    y-axis "Miles de USD" 0 --> 650
    line [25, 20, 15, 5, 5, 5, 5, 5, 5, 5, 5, 5]
    line [80, 70, 60, 50, 50, 50, 40, 30, 25, 20, 20, 20]
    line [600, 400, 300, 200, 150, 150, 100, 80, 60, 50, 50, 50]
```

*Leyenda: línea continua = bueno, línea punteada = medio, línea roja segmentada = crítico.*

### 15.4 Pérdida acumulada por escenario (miles de USD)

| Mes | M1 | M2 | M3 | M4 | M5 | M6 | M7 | M8 | M9 | M10 | M11 | M12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 🟢 Bueno | 25 | 45 | 60 | 65 | 70 | 75 | 80 | 85 | 90 | 95 | 100 | 105 |
| 🟡 Medio | 80 | 150 | 210 | 260 | 310 | 360 | 400 | 430 | 455 | 475 | 495 | 515 |
| 🔴 Crítico | 600 | 1.000 | 1.300 | 1.500 | 1.650 | 1.800 | 1.900 | 1.980 | 2.040 | 2.090 | 2.140 | 2.190 |

```mermaid
xychart-beta
    title "Pérdida acumulada en 12 meses (miles de USD)"
    x-axis [M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11, M12]
    y-axis "Miles de USD" 0 --> 2300
    line [25, 45, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105]
    line [80, 150, 210, 260, 310, 360, 400, 430, 455, 475, 495, 515]
    line [600, 1000, 1300, 1500, 1650, 1800, 1900, 1980, 2040, 2090, 2140, 2190]
```

*Leyenda: línea continua = bueno, línea punteada = medio, línea roja segmentada = crítico. Lectura clave: el escenario crítico pierde en el primer mes más que el escenario medio en todo el año. La diferencia entre las curvas es el valor de prepararse con anticipación.*

### 15.5 Segmentación de la pérdida en el escenario crítico (12 meses, miles de USD)

| Componente | Monto aproximado | % del total |
|---|---|---|
| Caídas sin monitoreo (horas × costo por hora) | 900 | 41% |
| Migración de emergencia y consultoría | 450 | 21% |
| Personal de emergencia (NOC, SRE, horas extra) | 350 | 16% |
| Licencias pagadas sin uso, más la nueva herramienta | 290 | 13% |
| Respuesta legal, notificaciones y atención a afectados | 200 | 9% |
| **Total** | **2.190** | **100%** |
| Multa posible (banda de riesgo aparte) | Hasta ~1.470 | — |

```mermaid
pie showData
    title Segmentación de la pérdida en el escenario crítico (miles de USD)
    "Caídas sin monitoreo" : 900
    "Migración de emergencia" : 450
    "Personal de emergencia" : 350
    "Licencias sin uso y nueva herramienta" : 290
    "Legal y atención a afectados" : 200
```

### 15.6 Cómo manejar una crisis de esta envergadura

```mermaid
flowchart TD
    A[Evento: prohibición, orden del regulador o brecha] --> B[0-24 h: activar comité de crisis]
    B --> C[Contener: apagar solo lo prohibido<br/>mantener el monitoreo mínimo]
    C --> D[1-7 días: monitoreo de respaldo<br/>NOC externo y procedimientos manuales]
    D --> E[Comunicar: regulador, clientes<br/>y Agencia si hay datos personales]
    E --> F[1-3 meses: solución transitoria<br/>Managed, región local u otra herramienta]
    F --> G[3-12 meses: solución definitiva<br/>y lecciones aprendidas]
```

*Texto alternativo: respuesta a la crisis en seis fases, desde la activación del comité en las primeras 24 horas hasta la solución definitiva entre los 3 y 12 meses.*

| Fase | Plazo | Acciones clave | Responsable |
|---|---|---|---|
| **1. Activación** | 0 a 24 horas | Convocar al comité de crisis (TI, legal, delegado de datos, CISO, comunicaciones y gerencia) y evaluar el alcance real de la prohibición | Gerencia de TI |
| **2. Contención** | 0 a 48 horas | Apagar solo lo prohibido, no todo. Si hay brecha: rotar tokens, aislar OneAgent y preservar evidencia | Dueño de la plataforma y CISO |
| **3. Continuidad** | 1 a 7 días | Activar el monitoreo de respaldo, el NOC externo y los procedimientos manuales para los servicios críticos | SRE |
| **4. Comunicación** | 1 a 7 días | Informar al regulador sectorial y a los clientes afectados. Si hay datos personales, notificar a la Agencia y a los titulares según la ley | Legal y delegado de datos |
| **5. Transición** | 1 a 3 meses | Mover a una alternativa permitida: Managed, región local u otra herramienta | Arquitectura |
| **6. Estabilización** | 3 a 12 meses | Solución definitiva, cierre de brechas y actualización del plan | Comité de datos e IA |

### 15.7 Preparación que convierte un escenario crítico en uno bueno

| Medida preventiva | Escenario que mitiga | Costo relativo |
|---|---|---|
| Enmascarar datos personales en OneAgent | C1, C2 y C6 | Bajo |
| Interruptor para apagar solo la IA o solo ciertos datos | C1 y C3 | Bajo |
| Configuración como código (dashboards y alertas exportables) | C4 y C5 | Bajo |
| Monitoreo mínimo de respaldo en espera (por ejemplo, métricas básicas en código abierto) | C3, C4 y C5 | Medio |
| Contrato marco con un NOC externo, activable a demanda | C3, C4 y C5 | Medio |
| Cláusula de salida regulatoria y plan de salida en el contrato | C2, C3 y C4 | Bajo |
| Evaluación del proveedor al día ante el regulador (CMF RAN 20-7) | C3 | Bajo |
| Seguro de ciberriesgo | C5 y C6 | Medio |
| Simulacro anual del escenario crítico | Todos | Bajo |

> **Conclusión:** con estas medidas, la mayoría de los escenarios catastróficos pasan de 🔴 crítico a 🟡 medio o 🟢 bueno. La preparación cuesta una fracción de la pérdida que evita.

### 15.8 Casos de prueba QA de continuidad

| ID | Prueba | Resultado esperado |
|---|---|---|
| CT-01 | Simular la prohibición de la IA: apagar agentes y asistente | El monitoreo sigue funcionando y los procedimientos manuales se aplican en menos de 1 hora |
| CT-02 | Simular la pérdida total de Dynatrace durante 4 horas | El monitoreo de respaldo detecta las caídas críticas |
| CT-03 | Activar el NOC externo sin aviso previo | Cobertura operativa dentro del plazo del contrato marco |
| CT-04 | Restaurar dashboards y alertas desde la configuración como código | Restauración completa en un entorno alternativo |
| CT-05 | Simular una brecha en OneAgent | Tokens rotados, agentes aislados y notificaciones listas dentro de los plazos internos |

---

## 16. Impacto y costos si hay que cancelar la IA

**Supuestos del ejemplo** (empresa ficticia, datos simulados):
- 200 servidores de 16 GiB y 500 GiB de logs al día.
- USD 1 = CLP 950.
- Costo empresa = sueldo bruto × 1,25.
- Precios de lista de Dynatrace, sin descuentos.

| Ítem | Valor | Fuente |
|---|---|---|
| Monitoreo completo | USD 0,01 por GiB de memoria por hora | ✅ [Rate card de Dynatrace](https://www.dynatrace.com/pricing/rate-card) |
| Ingesta de logs | USD 0,20 por GiB | ✅ Rate card de Dynatrace |
| Costo base estimado | ~USD 320.000 al año | Cálculo propio |
| Clúster de Dynatrace Managed | Mínimo 3 nodos en producción | ✅ [Docs de Managed](https://docs.dynatrace.com/managed/shortlink/managed-requirements) |
| SRE senior | USD 3.800–4.100 brutos al mes | Dato simulado |
| Analista NOC | CLP 850.000 al mes | Dato simulado |

| Escenario | Costo adicional en el año 1 | Pérdida principal |
|---|---|---|
| Prevenir (minimizar datos, controles, contrato) | Bajo | Ninguna |
| A. Apagar la IA y cubrir con personas (NOC 24/7 + 2 SRE) | ~USD 200.000 | Velocidad y prevención |
| B. Dynatrace Managed | ~USD 120.000–240.000, más la migración | Funciones nuevas (Grail) |
| C. Código abierto | ~USD 300.000–500.000 en la transición | Automatización |
| D. NOC externo | Cotizar (techo de referencia: ~USD 67.000 al año) | Control y contexto |

> Las cifras son simulaciones con precios de lista públicos y supuestos ficticios. Reemplázalas con los datos de tu contrato y tu organización.

---

## 17. Casos de prueba QA

| ID | Caso | Pasos | Resultado esperado |
|---|---|---|---|
| CP-01 | Acceso con correo en logs | Crear una solicitud en Sensitive Data Center con el correo de prueba | Exportación aprobada por un revisor y respuesta en ≤ 30 días |
| CP-02 | Supresión de sesiones y grabaciones | Borrar vía API en `user.sessions` y `user.replays` | Una consulta posterior no devuelve registros |
| CP-03 | Bloqueo | Restringir el acceso por permisos al ID del usuario | Aplicado en ≤ 2 días hábiles, con evidencia |
| CP-04 | Oposición al monitoreo | Excluir al usuario en el sitio o la app | Sus sesiones nuevas no se capturan |
| CP-05 | Rectificación | Corregir en el origen y borrar el registro erróneo | Dato corregido y evidencia guardada |
| CP-06 | Sin datos | Buscar a un titular inexistente | Respuesta negativa registrada |
| CP-07 | Excepción de conservación | Pedir borrar logs de auditoría protegidos por política | No se borran y se responde con fundamento |
| CP-08 | Enmascaramiento | Enviar un log con un RUT y un correo de prueba | Llega enmascarado a Dynatrace |
| CP-09 | Acción de un agente de IA | El agente propone un reinicio en producción | Requiere aprobación humana y queda registrado |
| CP-10 | Apagar la IA | Desactivar agentes y asistente | El monitoreo y las alertas siguen funcionando |
| CP-11 | Escaneo de datos sensibles | Ejecutar el escaneo mensual | Los hallazgos se limpian y documentan |
| CP-12 | Incidente del proveedor | Simular un aviso de incidente | Notificación dentro del plazo contractual |

---

## 18. Registro de validación y correcciones

| Afirmación | Estado | Fuente o nota |
|---|---|---|
| Indicación sustitutiva Oficio 779-374, del 4-12-2026, con 23 artículos y 3 transitorios | 🟡 | Minuta en minctci.gob.cl (dominio no confirmado), DOE y Alejandro Barros. El Diario Financiero informa 4 transitorios: hay que confirmarlo en el texto ingresado al Senado |
| Elimina los niveles de riesgo, los usos prohibidos y el alto riesgo | 🟡 | Minuta en minctci.gob.cl y DOE |
| El implementador responde por sus decisiones con IA (art. 7) | 🟡 | Minuta en minctci.gob.cl y Alejandro Barros |
| No entrenar con datos de clientes sin autorización expresa (art. 9) | 🟡 | Minuta en minctci.gob.cl y DOE |
| Vigencia: primer día del sexto mes siguiente a la publicación | 🟡 | Minuta pública en minctci.gob.cl; Alejandro Barros informa 6 meses |
| Fiscalización sectorial (art. 8), sin multas propias ni regulador de IA | 🟡 | Minuta en minctci.gob.cl y DOE |
| Urgencia de discusión inmediata desde el 16-12-2026 | ✅ | Ficha de la Cámara |
| Comisión del Senado aprobó en general, 4-0 | ✅ | Informe de la comisión |
| La Ley 21.719 rige desde el 15-10-2027 (Ley 21.855) | 🟡 | Cuatrecasas, Garrigues y Diario Constitucional. Falta abrir la Ley 21.855 en la BCN o el Diario Oficial |
| Texto de la Cámara: multas de hasta 20.000 UTM | 🟡 | Columna de Alejandro Barros. Se quitaron los tramos de 5.000 y 10.000 UTM, que no se pudieron confirmar |
| La Cámara despachó el proyecto al Senado el 13-10-2025 | ✅ | Cámara de Diputadas y Diputados |
| La Sala rechazó la fiscalización, el Consejo Asesor y el reporte de incidentes | ✅ | Cámara (fiscalización y Consejo); el reporte de incidentes, en Diario Financiero y AZ. Se quitó el sandbox, que no se pudo confirmar |
| Reporte de incidentes en 72 horas | ❌ Eliminado | No se encontró en fuentes oficiales. El reporte de incidentes del proyecto fue rechazado en la Sala |
| La ministra aceptó un "pilar de derechos" y planteó un seguro obligatorio | ❌ Eliminado | Sin fuente; la minuta del Ministerio no los menciona |
| La Agencia de Protección de Datos fiscalizaría la ley de IA | ❌ Corregido | Rechazado en la Cámara; la indicación lo deja en los reguladores sectoriales |
| La Ley 21.719 regiría el 1-12-2026 | ❌ Corregido | Postergada al 15-10-2027 |
| Derechos de la Ley 21.719 (ARCOP más bloqueo) | ✅ | BCN |
| Bloqueo en 2 días hábiles | ✅ | Minuta oficial de la Segpres, que cita el texto legal |
| Plazo de 30 días corridos, prorrogables una vez | ✅ | Diario Oficial, art. 11 |
| Multas de la Ley 21.719: 5.000, 10.000 y 20.000 UTM; 2% o 4% de los ingresos si hay reincidencia | ✅ | Diario Oficial, art. 35 |
| Ley 21.663: alcance limitado a servicios esenciales y operadores de importancia vital | ✅ | BCN |
| CMF RAN 20-7: versión definitiva de la modificación | ⚪ | No se encontró al 21-12-2026 |
| Sensitive Data Center exporta, borra y limpia solo logs de Grail | ✅ | Docs de Dynatrace |
| Dynatrace Managed exige al menos 3 nodos en producción | ✅ | Docs de Dynatrace |
| La API de borrado cubre logs, eventos, trazas, sesiones y grabaciones | ✅ | Docs de Dynatrace |
| Falla en OneAgent anterior a 1.325.47 (CVE-2025-65176) | ✅ | NVD |
| Licencia de Managed similar a la de SaaS | 🟡 | Comunidad de Dynatrace |
| Portal de tramitación del Senado | ✅ | Revisado el 21-12-2026: muestra la urgencia de discusión inmediata del 16-12-2026 (boletín 15.869-19) |
| Texto completo del oficio de la Cámara | ⚪ | Archivo no legible; se usó la transcripción del informe del Senado |
| Dominio de la minuta del MinCTCI (minctci.gob.cl) | ⚪ Titular no verificado | La ficha de gob.cl publica minciencia.gob.cl. Al 21-12-2026, ese dominio responde con una redirección temporal (302) a minctci.gob.cl. Los .gob.cl de los órganos del Estado se registran ante la Agencia (reglamento de la Red de Conectividad Segura del Estado, art. 8). El Senado tiene una presentación del Ministerio con la sigla MinCTCI. El contenido de la minuta coincide con el DOE y otra fuente. Pero el resto del sitio sigue en minciencia.gob.cl, y su buscador no devuelve nada para "minctci" (revisado por el autor). No se pudo consultar el titular del dominio. Por eso todo lo que sale de la minuta baja a fuente secundaria |

---

## 19. Metodología de investigación y cómo replicarla

Este análisis se hizo con un asistente de IA (Claude) en modo de investigación. Usó búsqueda web, lectura de documentos y contraste de fuentes. El método se puede replicar con o sin IA.

### 19.1 Principios del método

1. **Buscar siempre lo actual.** Leyes, estados de tramitación, precios y versiones cambian. Ningún dato "actual" se dio por sabido: todo se buscó.
2. **Jerarquía de fuentes.** Primero las oficiales (gobierno, Congreso, BCN, CMF, documentación del proveedor). Después las secundarias (prensa, estudios de abogados, academia). Al final la comunidad (foros, avisos de empleo).
3. **Ir al documento original.** No basta con una noticia: se abre el informe, la minuta o el texto legal.
4. **Triangular.** Una afirmación importante se contrasta con al menos dos fuentes, o con una oficial.
5. **Corregir en público.** Cuando una fuente nueva contradice lo dicho antes, se corrige y se deja registrado (sección 18).
6. **Declarar límites.** Lo que no se pudo abrir o verificar se marca como ⚪.
7. **Separar hechos de análisis.** Las cifras de costos y los escenarios son estimaciones, y se presentan con sus supuestos.

### 19.2 Pasos

```mermaid
flowchart LR
    A[1. Definir preguntas] --> B[2. Búsqueda amplia]
    B --> C[3. Fuentes oficiales]
    C --> D[4. Leer documentos originales]
    D --> E[5. Triangular y clasificar]
    E --> F[6. Analizar escenarios y riesgos]
    F --> G[7. Registro de validación]
    G -->|Hay cambios| B
```

1. **Definir preguntas concretas**, como las de la sección 2.
2. **Búsqueda amplia**, con consultas cortas en español e inglés, para ubicar el tema y su estado.
3. **Ubicar fuentes oficiales:** fichas de tramitación, informes de comisión, minutas, la BCN y la documentación del proveedor.
4. **Leer los documentos originales.** En documentos largos, ir a la sección del articulado o a la parte relevante.
5. **Triangular y clasificar** cada afirmación con su insignia de estado.
6. **Analizar**, cruzando la norma con el uso real de la herramienta: riesgos, escenarios, costos, derechos y flujos.
7. **Registrar** las validaciones y correcciones, y repetir cuando haya novedades, como un nuevo trámite legislativo.

### 19.3 Consultas de búsqueda utilizadas (para replicar)

- `Dynatrace customers case studies companies`
- `Dynatrace Chile cliente`
- `Ley 21.719 protección datos personales entrada en vigencia transferencia internacional`
- `Dynatrace SaaS regions data residency South America São Paulo`
- `Dynatrace OneAgent vulnerability CVE 2025 2026`
- `CMF RAN 20-7 externalización servicios nube bancos Chile`
- `proyecto ley inteligencia artificial Chile estado tramitación 2026`
- `EU AI Act digital omnibus high-risk obligations delay adopted 2026`
- `US state AI law federal preemption executive order status`
- `bcn.cl proyecto ley regula sistemas inteligencia artificial boletín 16821-19`
- `indicación sustitutiva gobierno proyecto ley inteligencia artificial diciembre 2026`
- `Dynatrace pricing rate card full-stack monitoring`
- `Dynatrace GDPR data subject request deletion Grail`
- `Ley 21.719 derechos titulares plazo respuesta`

### 19.4 Documentos clave que se leyeron

- Minuta atribuida al Ministerio de Ciencia sobre la indicación sustitutiva (en minctci.gob.cl, dominio no confirmado).
- Informe de la comisión del Senado, incluida la transcripción del articulado de la Cámara.
- Ficha de tramitación de la Cámara.
- Acta de la sesión de la Cámara en la BCN.
- Documentación de Dynatrace: seguridad de datos, Sensitive Data Center, borrado de registros, precios y Managed.

### 19.5 Prompt para replicar la investigación con un asistente de IA

```text
Actúa como analista de QA regulatorio. Investiga el estado actual (a la fecha de hoy) de:
1) el proyecto de ley de inteligencia artificial en Chile (boletines 15.869-19 y 16.821-19),
2) la Ley 21.719 de protección de datos personales y su fecha de vigencia,
3) las normas sectoriales aplicables (CMF RAN 20-7, Ley 21.663),
y su impacto en el uso de Dynatrace (SaaS, OneAgent y su IA agéntica) en una empresa chilena.

Reglas:
- Busca en la web antes de afirmar cualquier dato actual; no uses memoria para estados de tramitación, fechas ni precios.
- Prioriza fuentes oficiales: senado.cl, camara.cl, bcn.cl, minctci.gob.cl, cmfchile.cl y docs.dynatrace.com. Abre los documentos originales.
- Clasifica cada afirmación: ✅ oficial, 🟡 secundaria, ⚪ no verificada, ❌ corregida.
- Si encuentras información que contradice algo anterior, corrígelo y regístralo.
- Entrega: resumen ejecutivo, marco normativo con estado, escenarios de tramitación, matriz de riesgos,
  derechos de usuarios con lo que Dynatrace puede y no puede cumplir, flujo de atención de derechos (Mermaid),
  gobernanza, checklist, costos con supuestos explícitos, casos de prueba QA y lista de referencias con enlaces.
- Indica qué fuentes no pudiste abrir. No es asesoría legal.
```

### 19.6 Cuándo volver a validar

- Cuando el Senado vote el proyecto o se forme una comisión mixta.
- Cuando se publique la ley de IA en el Diario Oficial.
- Antes del 15 de octubre de 2027, por la entrada en vigencia de la Ley 21.719.
- Cuando la CMF publique la versión final del cambio al Capítulo 20-7.
- Cuando Dynatrace cambie sus regiones, sus funciones de privacidad o sus precios.

### 19.7 Riesgos de usar IA en esta investigación

**La IA se equivoca, incluido Claude Opus.** Un modelo de lenguaje redacta con seguridad incluso cuando un dato es falso. En este mismo artículo ocurrió:

| Error de la IA detectado | Cómo se detectó | Estado |
|---|---|---|
| Afirmó que Arauco usa Dynatrace, sin fuente | Registro de validación | ❌ Se quitó |
| Numeró los apartados de la sección 19 como 17.1 a 17.6 | Revisión de la estructura | ❌ Se corrigió |
| Al armar la página, escribió tres enlaces a fuentes que no había abierto | Revisión de cada enlace antes de publicar | ❌ Se reemplazaron por enlaces verificados |
| Atribuyó a la ministra un "pilar de derechos" y un seguro obligatorio, sin fuente | Revisión crítica contra la minuta del Ministerio | ❌ Se quitó |
| Afirmó que el proyecto original exigía reportar incidentes en 72 horas | Revisión crítica | ❌ Se quitó: no hay fuente oficial |
| Dijo que Sensitive Data Center borra sesiones y grabaciones; solo cubre logs | Lectura de la documentación oficial | ❌ Se corrigió |
| Describió la Ley 21.663 como "gestión de riesgos de proveedores", y no es su alcance | Lectura de la ley en la BCN | ❌ Se corrigió |
| Dejó una instrucción interna ("Indicación para el generador") en el texto publicable | Revisión crítica | ❌ Se quitó |
| Otro asistente de IA negó que existiera el dominio minctci.gob.cl, al que redirige el sitio oficial del Ministerio | Seguir la redirección desde el dominio que publica gob.cl | ❌ Descartado |

**Riesgos de desinformación:**
- **Fuentes inventadas o mal atribuidas.** Un enlace con aspecto oficial no prueba que la página diga lo que se cita.
- **Lo indexado no siempre es lo oficial.** La IA solo encuentra lo que los buscadores indexan. Algunos documentos oficiales no se pudieron abrir, y los primeros resultados suelen ser sitios secundarios o páginas escritas por otras IA.
- **Fechas que cambian.** El proyecto de ley avanza con urgencia de discusión inmediata. Un dato correcto hoy puede quedar obsoleto en días.
- **Circularidad.** Esta página también quedará indexada, y otras IA pueden leerla. Si tuviera un error, se replicaría y después parecería confirmado por varias fuentes.
- **Autoría difusa.** Al lector le cuesta saber qué revisó una persona y qué escribió la IA.
- **Fuentes oficiales en un dominio que los canales oficiales no publican.** Este análisis cita una minuta del Ministerio de Ciencia alojada en minctci.gob.cl. La ficha del Ministerio en gob.cl publica otro dominio, minciencia.gob.cl. Su portada redirige a minctci.gob.cl con una redirección temporal, pero el resto del sitio sigue en minciencia.gob.cl, y su propio buscador no devuelve nada para "minctci". Puede ser una migración a medio camino, pero ningún canal oficial lo confirma. Aun así, mientras el portal del Gobierno no publique el dominio nuevo, el lector no puede comprobar por sí mismo que la fuente es oficial. Un dominio parecido también podría usarse para suplantar a una institución. Por eso:
  - se comprueba la cadena completa: gob.cl publica el dominio, ese dominio redirige y el destino es un .gob.cl;
  - cuando existe, se prefiere la copia del mismo documento en el Senado, la Cámara o el Diario Oficial;
  - el contenido se contrasta con fuentes independientes;
  - y la duda queda registrada (sección 18) hasta que el dominio aparezca en los canales oficiales o se confirme su titular.
- **Las IA también se equivocan al verificar dominios.** Un asistente de búsqueda afirmó primero que el dominio del Ministerio había cambiado, y después que minctci.gob.cl nunca existió. Lo último era falso: el dominio responde y el sitio oficial redirige a él. Verificar una fuente con otra IA no reemplaza abrir el documento y seguir la cadena de enlaces.

**Puntos en contra del análisis con IA:**
- **Exceso de información.** La IA escribe mucho en poco tiempo, y este artículo es un ejemplo: cerca de 10.000 palabras, 21 secciones, 30 tablas y unas 70 afirmaciones con insignia. Cada afirmación es algo más que verificar. El tiempo de revisión crece con el volumen, no con lo que tardó la IA en escribirlo. A más texto, más espacio para errores que nadie revisa.
- **Apariencia de rigor.** Tablas, insignias, diagramas y referencias dan sensación de exactitud aunque haya errores. Este texto tenía 8 errores de la IA que lo redactó, con ese mismo formato prolijo (tabla anterior; la novena fila es de otro asistente).
- **Lo importante se diluye.** Entre tantos datos, al lector le cuesta distinguir qué afirmación cambia una decisión y cuál es contexto. Un error en un plazo legal pesa igual en la página que un detalle secundario.
- **Fatiga de verificación.** Con demasiado contenido, quien revisa tiende a aceptar lo que parece bien escrito. Es justo donde se cuelan los errores.

**Cómo se compensa:** priorizar la verificación de lo que cambia decisiones (fechas, plazos, multas y funciones del producto), mantener el resumen ejecutivo al inicio y recortar lo que no aporte. Menos texto verificado vale más que mucho texto dudoso.

**Tiempo: persona sola vs IA con revisión humana** (estimación propia, no medida):

| Tarea | Persona sola | IA + revisión humana |
|---|---|---|
| Ubicar y leer las fuentes legales y de Dynatrace | 20 a 30 horas | Minutos para la IA; 6 a 10 horas para verificar |
| Análisis: riesgos, escenarios, costos y derechos | 10 a 15 horas | Minutos para la IA; 2 a 4 horas para revisar |
| Redacción, tablas y diagramas | 12 a 20 horas | Minutos para la IA; 2 a 3 horas para editar |
| **Total** | **~40 a 65 horas (1 a 2 semanas)** | **~10 a 17 horas** |

La IA ahorra la mayor parte del tiempo de búsqueda y redacción, pero no el de verificación. Si se omite la revisión humana, el ahorro se paga en riesgo.

**Controles aplicados para reducir el riesgo:**
- Cada afirmación lleva una insignia: oficial, secundaria, no verificada o corregida.
- Se priorizan fuentes primarias: Senado, Cámara, BCN, CMF, NVD y la documentación de Dynatrace.
- El registro de validación (sección 18) muestra qué se revisó y qué se corrigió.
- Las cifras de costos, escenarios y casos se declaran como datos simulados.
- La fecha de vigencia queda visible, y el análisis se vuelve a validar ante cada cambio legislativo.

**Si encuentras un error**, avísame por los contactos del sitio y lo corrijo dejando registro en la sección 18.

### 19.8 Validación QA guiada por especialistas: roles y precondiciones

**Principio:** QA valida la evidencia y el especialista valida el contenido. QA comprueba que cada afirmación tenga una fuente trazable que diga exactamente lo que se cita. No interpreta la ley ni certifica conclusiones legales o técnicas: eso lo hace el especialista de cada dominio, que además define qué cuenta como evidencia válida.

**Roles:**

| Rol | Perfil | Qué valida | Entregable |
|---|---|---|---|
| **Especialista legal** | Abogado en protección de datos y regulación tecnológica | Normas, tramitación, plazos, multas y alcance de la indicación (secciones 4, 5, 6, 9, 10 y 15) | Visto bueno por escrito, con observaciones |
| **Especialista en Dynatrace** | Administrador o arquitecto certificado, o el equipo técnico del proveedor | Funciones, regiones, Sensitive Data Center, borrado y precios (secciones 3, 7, 9 y 13) | Pruebas en un entorno de prueba y confirmación por escrito |
| **Delegado de protección de datos** | Responsable de datos personales de la empresa | Flujo de derechos, roles y plazos internos (secciones 11 y 12) | Aprobación del flujo |
| **Seguridad** | CISO o analista de seguridad | Vulnerabilidades, brechas y contención (secciones 7 y 15.6) | Confirmación de versiones y del plan de respuesta |
| **Finanzas** | Analista financiero o controller | Supuestos y modelo de costos (secciones 15 y 16), sabiendo que son datos simulados | Revisión de los supuestos |
| **QA validador** | Analista QA | Extrae las afirmaciones, verifica la evidencia, registra hallazgos y mantiene la trazabilidad | Matriz de trazabilidad y registro en la sección 18 |
| **Autor** | Quien publica el análisis | Corrige los hallazgos y decide publicar | Versión final |

**Precondiciones (criterios de entrada):**
- [ ] Versión congelada, con número y fecha. Un cambio posterior reinicia la validación de lo afectado.
- [ ] Lista de afirmaciones extraída, cada una con ID, sección, fuente citada e insignia.
- [ ] Un especialista asignado por dominio, con tiempo comprometido y sin conflicto de interés declarado.
- [ ] Criterios de aceptación acordados con cada especialista antes de empezar: qué fuente vale como evidencia en su dominio.
- [ ] Acceso a las fuentes primarias: Senado, Cámara, BCN, CMF, NVD y documentación de Dynatrace.
- [ ] Entorno de prueba de Dynatrace sin datos personales reales, para comprobar las funciones.
- [ ] Plantilla de evidencia lista: URL, fecha de consulta, frase exacta y captura o copia archivada.
- [ ] Ningún dato de clientes ni de la empresa en el material de prueba.
- [ ] Regla acordada para fuentes que no se pueden abrir: se marcan como no verificadas, nunca se suponen.
- [ ] Cada fuente oficial está en el dominio que publica gob.cl o en el sitio del Congreso o del Diario Oficial. Si no, su cadena de redirecciones queda documentada.

**Flujo de validación:**

```mermaid
flowchart TD
    A[Congelar versión y fecha] --> B[QA extrae las afirmaciones]
    B --> C[Clasificar por dominio y criticidad]
    C --> D[Especialista define criterios<br/>y fuentes válidas]
    D --> E[QA verifica en la fuente primaria<br/>y guarda evidencia]
    E --> F{¿Cumple el criterio?}
    F -->|Sí| G[Especialista revisa<br/>y da visto bueno]
    F -->|No| H[Hallazgo: corregir<br/>o marcar como no verificado]
    H --> E
    G --> I[Registrar en la sección 18<br/>y aprobar la publicación]
```

*Texto alternativo: flujo de validación en nueve pasos. QA extrae y verifica las afirmaciones con los criterios que define el especialista. Cada hallazgo vuelve a verificación hasta cumplir, y el especialista da el visto bueno antes de publicar.*

**Severidad de los hallazgos:**

| Severidad | Ejemplo | Acción |
|---|---|---|
| **Crítico** | Fecha de vigencia, plazo legal, multa o función de Dynatrace incorrecta | Bloquea la publicación hasta corregir |
| **Mayor** | Fuente secundaria donde existe la primaria, o enlace que no dice lo citado | Corregir o bajar la insignia antes de publicar |
| **Menor** | Redacción, numeración o formato | Corregir en la siguiente versión |

**Criterios de salida:**
- [ ] El 100% de las afirmaciones críticas está verificado con evidencia y tiene el visto bueno del especialista de su dominio.
- [ ] No quedan hallazgos críticos ni mayores abiertos.
- [ ] Lo que no se pudo confirmar queda marcado como no verificado o se elimina.
- [ ] El registro de validación (sección 18) tiene fecha, responsable y resultado de cada revisión.

Las horas estimadas en la sección 19.7 no incluyen el tiempo de los especialistas.

---

## 20. Limitaciones y próximos pasos

**Limitaciones:**
- No se pudo leer directamente el oficio de la Cámara. Se usó la transcripción del articulado que trae el informe del Senado.
- El texto de la ley de IA puede cambiar en las próximas semanas.
- Los costos son estimaciones con supuestos declarados y datos simulados.
- La investigación y la redacción se hicieron con IA: puede haber errores que la validación no detectó (sección 19.7).
- La minuta del Ministerio está en un dominio (minctci.gob.cl) que ningún canal oficial confirma: ni la ficha de gob.cl ni el buscador del sitio minciencia.gob.cl. Por eso lo que sale de ella figura como fuente secundaria, contrastada con el DOE y otras fuentes (sección 19.7).

**Aviso legal:**
- Este contenido es informativo y no constituye asesoría legal. Para decidir, consulta a un abogado.
- Es un análisis independiente: no está afiliado a Dynatrace ni patrocinado por ninguna empresa o autoridad. Las marcas citadas pertenecen a sus titulares.
- Las cifras, los escenarios y los casos son datos simulados. Los hechos verificados llevan su fuente y fueron consultados el 21-12-2026.
- Si encuentras un error, se corrige y queda registro en la sección 18.

**Próximos pasos:**
- Asignar los especialistas y ejecutar la validación de la sección 19.8 antes de publicar.
- Revisar el contrato con Dynatrace.
- Ejecutar los casos de prueba CP-01 a CP-12.
- Volver a validar tras la votación en el Senado.

---

## Aplicarlo con IA, con criterio

- **Usa la IA para mapear el tema y armar un primer borrador**, no para decidir qué es cierto.
- **Verifica primero lo que cambia decisiones:** fechas, plazos, multas y funciones del producto, siempre en la fuente primaria.
- **Sigue la cadena de cada fuente oficial:** el dominio debe ser el que publica gob.cl, el Congreso o el Diario Oficial (sección 19.7).
- **Declara lo que es simulado y lo que no pudiste verificar**, con insignias visibles.
- **Pide a especialistas que validen su dominio** (sección 19.8) y deja abierta la corrección pública: cada reporte con fuente oficial se revisa y queda en el registro de la sección 18.
