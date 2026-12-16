---
slug: niveles-y-defectos
title: 'Niveles de prueba, pirámide y cómo escribir un informe de defectos que sí se corrige'
description: 'Unitarias, integración, sistema y aceptación; la pirámide de pruebas; confirmación vs. regresión; y la anatomía de un buen informe de defectos según ISTQB.'
date: 2026-12-16
tags: [istqb, ctfl, niveles, defectos, piramide]
aiAssisted: true
sources:
  - title: 'Syllabus ISTQB CTFL v4.0, capítulos 2 y 5'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
  - title: 'ISO/IEC/IEEE 29119-3: documentación de pruebas'
    url: https://www.iso.org/standard/79429.html
---

## Niveles de prueba

| Nivel                          | Qué verifica                                                     | Quién             | Ejemplo                                                      |
| ------------------------------ | ---------------------------------------------------------------- | ----------------- | ------------------------------------------------------------ |
| **Componente (unitaria)**      | Una función o clase aislada                                      | Desarrollo        | `sumar(2, 3) === 5` en Vitest                                |
| **Integración de componentes** | Interfaces entre módulos (top-down, bottom-up, big-bang)         | Desarrollo y QA   | El servicio de pago llama bien al de inventario              |
| **Sistema**                    | El producto completo, de punta a punta, funcional y no funcional | QA                | Compra completa con Playwright en un entorno como producción |
| **Integración de sistemas**    | La comunicación con APIs y servicios externos                    | QA                | Pasarela de pago, correo, ERP                                |
| **Aceptación (UAT)**           | Si está listo para producción                                    | Usuario o cliente | Criterios de aceptación de la historia                       |

## La pirámide

Abajo van **muchas** pruebas unitarias, que son rápidas y baratas. Al medio, menos de integración. Arriba, **pocas** de punta a punta, que son lentas y frágiles.

Si la pirámide se invierte (el "cono de helado"), la suite tarda horas y falla por razones que no son defectos.

## Confirmación y regresión

- **Confirmación:** el defecto corregido ya no se reproduce.
- **Regresión:** el cambio no rompió otra cosa.

Se automatiza la regresión y se prioriza lo que cambió.

## Informe de defectos: la anatomía

1. **ID y título** que describan el síntoma. "Error al guardar" no sirve; "La app se cierra al guardar un usuario con tilde en el nombre", sí.
2. **Entorno:** versión, navegador o dispositivo, ambiente y datos usados.
3. **Pasos exactos**, numerados y reproducibles.
4. **Resultado esperado y resultado obtenido.**
5. **Evidencia:** captura, video, logs o el _trace_ de Playwright.
6. **Gravedad** (impacto técnico) y **prioridad** (urgencia de negocio). No son lo mismo.
7. **Trazabilidad** con el caso de prueba y el requisito.

**Antes de reportar:**

- reproduce el fallo al menos dos veces;
- descarta problemas del entorno o de los datos (los falsos positivos gastan la confianza del equipo);
- registra el defecto en la herramienta acordada (Jira, Azure DevOps), no por correo: sin trazabilidad no hay métricas.
