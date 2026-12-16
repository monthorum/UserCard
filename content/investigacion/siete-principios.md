---
slug: siete-principios
title: 'Los 7 principios de las pruebas de software (ISTQB CTFL) con ejemplos reales'
description: 'Los siete principios del ISTQB Foundation Level explicados con casos del día a día de equipos de software, desde la paradoja del pesticida hasta la falacia de la ausencia de errores.'
date: 2026-12-16
tags: [istqb, ctfl, fundamentos]
aiAssisted: true
sources:
  - title: 'Syllabus ISTQB CTFL v4.0, capítulo 1.3'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
---

> **Para quién es:** Cualquier persona que trabaje en un equipo de software: QA, desarrollo, producto y diseño.

| #   | Principio                                                         | En la práctica                                                                                                                                       |
| --- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Las pruebas muestran la presencia de defectos, no su ausencia** | "Pasaron todas las pruebas" significa que no encontramos fallos con _esas_ pruebas. No significa que no haya.                                        |
| 2   | **Probar todo es imposible**                                      | Un formulario con 10 campos de 100 valores tiene 100¹⁰ combinaciones. Por eso se usan técnicas (partición, límites, pares) y se prioriza por riesgo. |
| 3   | **Probar temprano ahorra tiempo y dinero** (_shift-left_)         | Un requisito ambiguo detectado en el refinamiento cuesta una conversación. En producción, cuesta un incidente.                                       |
| 4   | **Los defectos se agrupan**                                       | Unos pocos módulos concentran la mayoría de los fallos (Pareto). Si un módulo ya falló, se prueba más ahí.                                           |
| 5   | **Las pruebas se desgastan** (paradoja del pesticida)             | La misma suite de regresión deja de encontrar defectos nuevos. Hay que revisarla y agregar casos con cada fallo que se escapa.                       |
| 6   | **Las pruebas dependen del contexto**                             | Probar un banco no es igual que probar un juego: cambian el riesgo, la normativa y la tolerancia a fallos.                                           |
| 7   | **La falacia de la ausencia de errores**                          | Un sistema sin defectos que no resuelve lo que el usuario necesita igual fracasa. Verificar no basta: hay que validar.                               |

## Verificación y validación

- **Verificación:** ¿construimos el producto **bien**? Se compara con la especificación.
- **Validación:** ¿construimos el producto **correcto**? Se compara con lo que necesita el usuario o el negocio.

El Ariane 5 falló en las dos. El software cumplía la especificación del Ariane 4 (verificado), pero esa especificación ya no servía para el Ariane 5 (no validado).

## Pruebas estáticas y dinámicas

- **Estáticas:** no ejecutan el código. Incluyen revisiones de requisitos y de código, análisis estático (ESLint, SonarQube) y SAST. Encuentran defectos **antes** de que se conviertan en fallos.
- **Dinámicas:** ejecutan el software. Incluyen pruebas unitarias, de integración, de sistema y de aceptación, y pruebas de rendimiento y de seguridad.

## Aplicarlo con IA, con criterio

- **Principio 1 y 7:** que la IA genere pruebas y todas pasen no prueba que el sistema sea correcto ni útil. Sigue siendo necesario validar con usuarios y datos reales.
- **Principio 5:** pídele a la IA que proponga casos **nuevos** a partir de los defectos que se escaparon, para renovar la suite.
- **Principio 3:** usa la IA para revisar requisitos ambiguos durante el refinamiento, antes de escribir código.
