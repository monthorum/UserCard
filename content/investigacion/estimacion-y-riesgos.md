---
slug: estimacion-y-riesgos
title: 'Estimar pruebas con PERT y priorizar por riesgo (ISTQB CTFL)'
description: 'Estimación de tres puntos con un ejemplo, estimación por métricas y por expertos, riesgo = probabilidad × impacto y los cuadrantes de pruebas.'
date: 2026-12-16
tags: [istqb, ctfl, estimacion, riesgos, gestion]
aiAssisted: true
sources:
  - title: 'Syllabus ISTQB CTFL v4.0, capítulo 5'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
  - title: 'Brian Marick, Agile testing directions: tests and examples (2003)'
    url: http://www.exampler.com/old-blog/2003/08/22/
---

> **Para quién es:** QA, líderes de equipo, scrum masters y jefes de proyecto.

## Estimación de tres puntos (PERT)

Para una tarea de prueba se piden tres valores:

- **O**, optimista: 4 h.
- **M**, más probable: 8 h.
- **P**, pesimista: 14 h.

**E = (O + 4M + P) / 6 = (4 + 32 + 14) / 6 ≈ 8,3 h**

**σ = (P − O) / 6 = 10 / 6 ≈ 1,7 h**

Con esto se puede decir: "entre 6,7 y 10 h, con un 68 % de confianza" (E ± σ). Con E ± 2σ la confianza sube a cerca del 95 %.

## Métricas y expertos

- **Basada en métricas:** se usan datos históricos. Por ejemplo, con 0,4 horas-persona por punto de función y 1.200 PF salen **480 h**. Es objetiva y rápida, pero depende de que los datos sean comparables.
- **Basada en expertos:** **Wideband Delphi** (rondas anónimas hasta que las estimaciones convergen) o **Planning Poker** (cartas de Fibonacci que se muestran todas a la vez). Es flexible y descubre riesgos, pero es subjetiva.
- **Lo mejor es combinarlas:** las métricas como base y los expertos para ajustar.

## Riesgo = probabilidad × impacto

|                       | Impacto bajo    | Impacto alto       |
| --------------------- | --------------- | ------------------ |
| **Probabilidad alta** | Medio           | **Probar primero** |
| **Probabilidad baja** | Probar al final | Alto               |

Se prioriza por riesgo, respetando las dependencias (sin login no hay pago) y enfocando la regresión en lo que cambió.

Un caso aplicado a normativa y herramientas: la [matriz de riesgos de Dynatrace frente a la ley de IA y la Ley 21.719](../dynatrace-ley-ia-chile/).

## Cuadrantes de pruebas ágiles (Brian Marick)

Los popularizaron Lisa Crispin y Janet Gregory.

|                   | Guían al equipo                | Critican el producto                |
| ----------------- | ------------------------------ | ----------------------------------- |
| **De negocio**    | Q2: ejemplos, BDD y ATDD       | Q3: exploratorias, usabilidad y UAT |
| **De tecnología** | Q1: unitarias y de componentes | Q4: rendimiento, carga y seguridad  |

## Aplicarlo con IA, con criterio

- Dale a la IA el desglose de tareas y tus tres valores (O, M y P) por tarea. Puede calcular E y σ y sumar el total. Revisa los números con una planilla.
- Pídele un **primer borrador de la matriz de riesgos** a partir de los requisitos. La probabilidad y el impacto los decide el equipo, que conoce el negocio.
- Para la estimación por expertos, la IA puede ser **una opinión más** en un Delphi, nunca la única.
