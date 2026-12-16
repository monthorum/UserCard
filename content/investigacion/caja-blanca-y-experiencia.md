---
slug: caja-blanca-y-experiencia
title: 'Caja blanca y técnicas basadas en la experiencia (ISTQB CTFL)'
description: 'Cobertura de sentencias y de ramas con un ejemplo, y cuándo usar predicción de errores, pruebas exploratorias y listas de comprobación.'
date: 2026-12-16
tags: [istqb, ctfl, caja-blanca, exploratorias, cobertura]
aiAssisted: true
sources:
  - title: 'Syllabus ISTQB CTFL v4.0, capítulo 4'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
---

> **Para quién es:** Desarrollo y QA que miden cobertura, y equipos que hacen sesiones exploratorias.

## Caja blanca: se prueba la estructura

```js
function envio(total, esPremium) {
  let costo = 3990;
  if (total > 50000 || esPremium) {
    costo = 0;
  }
  return costo;
}
```

- **Cobertura de sentencias:** cada línea se ejecuta al menos una vez. Basta **1 caso**, `envio(60000, false)`, que entra al `if`.
- **Cobertura de ramas:** cada decisión toma su camino **verdadero y su camino falso**. Hacen falta **2 casos**: `envio(60000, false)` → 0 y `envio(1000, false)` → 3990.
- **100 % de ramas implica 100 % de sentencias**, pero no al revés.

> En este portafolio, Vitest exige 100 % de sentencias, ramas, funciones y líneas.

## Basadas en la experiencia

Complementan a las técnicas de caja negra y de caja blanca, y su eficacia depende de quien prueba.

- **Predicción de errores:** se piensa en dónde suelen fallar los sistemas, como campos vacíos, ceros, división por cero, fechas bisiestas, caracteres especiales o zonas horarias. Se arma una lista de fallos posibles y se ataca cada uno.
- **Pruebas exploratorias:** se diseña, ejecuta y aprende a la vez. Funcionan mejor con un **charter** (objetivo y tiempo límite, por ejemplo "explorar el pago con tarjetas rechazadas, 45 min") y notas de la sesión.
- **Listas de comprobación:** se usan listas mantenidas por el equipo, como accesibilidad (WCAG), seguridad (OWASP Top 10) o usabilidad. Hay que actualizarlas con cada defecto que se escapa.

## ¿Cuándo usar cada una?

| Situación                           | Técnica                                        |
| ----------------------------------- | ---------------------------------------------- |
| Requisitos claros con rangos        | Partición y valores límite                     |
| Reglas de negocio combinadas        | Tabla de decisión                              |
| Flujos con estados (login, pedidos) | Transición de estados                          |
| Código crítico                      | Cobertura de ramas                             |
| Poca documentación o poco tiempo    | Exploratorias con charter                      |
| Riesgos conocidos del dominio       | Predicción de errores y listas de comprobación |

Ninguna técnica basta sola: se combinan según el riesgo.

## Aplicarlo con IA, con criterio

- Pídele a la IA que identifique **qué ramas no cubre** tu suite a partir del reporte de cobertura, y que proponga el caso mínimo para cada una.
- Usa la IA para **preparar charters exploratorios** desde una historia de usuario: riesgos, datos de prueba y heurísticas. La sesión la ejecuta una persona.
- Mantén tus **listas de comprobación** versionadas en el repositorio. La IA puede revisar un PR contra ellas como primer filtro.
