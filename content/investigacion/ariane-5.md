---
slug: ariane-5
title: 'Ariane 5, vuelo 501: análisis de una falla de integración de software'
description: 'Estudio de caso del vuelo 501 del Ariane 5 (1996): causa raíz, fallas del proceso de verificación y validación, y las técnicas ISTQB que habrían mitigado el riesgo.'
date: 2026-12-16
tags: [caso-real, integracion, valores-limite, riesgos]
aiAssisted: true
sources:
  - title: 'ARIANE 5 Flight 501 Failure — Report by the Inquiry Board (ESA/CNES, 19-jul-1996)'
    url: https://www.esa.int/Newsroom/Press_Releases/Ariane_501_-_Presentation_of_Inquiry_Board_report
  - title: 'Syllabus ISTQB Certified Tester Foundation Level v4.0'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
---

> **Para quién es:** QA, desarrollo, arquitectura y líderes técnicos que reutilizan componentes entre productos o versiones.

## Qué pasó

El 4 de junio de 1996, el primer Ariane 5 se desvió y se autodestruyó unos 37 segundos después del despegue. Llevaba los cuatro satélites científicos Cluster. La pérdida se estima entre 370 y 500 millones de dólares, según si se cuenta la carga útil.

## La causa técnica

- El Sistema de Referencia Inercial (SRI) reutilizó código del Ariane 4.
- Una rutina convertía un valor de **punto flotante de 64 bits** (el _horizontal bias_) a un **entero de 16 bits con signo**, cuyo máximo es 32.767.
- El Ariane 5 acelera más que el Ariane 4. El valor real superó ese máximo y la conversión lanzó una excepción que **no estaba protegida**.
- El SRI de respaldo tenía el mismo software y falló igual, milisegundos antes.
- El computador de vuelo interpretó los datos de diagnóstico como datos de vuelo y ordenó una corrección extrema de la trayectoria.

Un hallazgo clave del informe: esa rutina **ni siquiera era necesaria después del despegue**. Seguía activa por un requisito heredado del Ariane 4.

## Lecciones de QA

1. **Reutilizar no es validar.** El código funcionaba bien en el Ariane 4. Cuando cambia el contexto (el hardware, los rangos, los requisitos), hay que analizar el impacto y volver a probar.
2. **Pruebas de integración en condiciones reales.** Nunca se probó el SRI con la trayectoria real del Ariane 5. Una prueba de integración de sistemas con esos datos lo habría detectado.
3. **Valores límite.** Una prueba en el borde del rango (32.767 y 32.768) muestra el desborde de inmediato.
4. **Redundancia no es diversidad.** Dos copias del mismo software fallan juntas.
5. **Riesgo = probabilidad × impacto.** Un impacto catastrófico justifica probar incluso lo que se cree imposible.

## Qué técnicas ISTQB lo habrían detectado

- **Análisis de valores límite** sobre la conversión de 64 a 16 bits.
- **Partición de equivalencia** de los rangos de aceleración: los del Ariane 4 y los del Ariane 5.
- **Pruebas de integración de sistemas** con el perfil de vuelo real.
- **Análisis estático** para encontrar conversiones sin protección.
- **Pruebas basadas en riesgos** para priorizar los componentes críticos para la misión.

## Aplicarlo con IA, con criterio

- **Análisis de impacto al reutilizar.** Entrégale a la IA el componente que vas a reutilizar y los rangos del nuevo contexto. Pídele que liste los supuestos implícitos del código (tipos, rangos, unidades, tiempos) que podrían no cumplirse. Esa lista la revisa una persona.
- **Generar valores límite desde los tipos.** Para cada conversión de tipos o validación, pídele los valores en el borde y justo fuera de él, y convierte esa tabla en pruebas parametrizadas.
- **La IA no reemplaza la validación con datos reales.** Lo que le faltó al Ariane 5 fueron datos del perfil de vuelo real, no más casos inventados.
