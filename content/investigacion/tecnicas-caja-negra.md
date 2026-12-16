---
slug: tecnicas-caja-negra
title: 'Técnicas de caja negra ISTQB CTFL: partición, valores límite, tablas de decisión y transición de estados'
description: 'Guía práctica con ejercicios resueltos de las cuatro técnicas de caja negra del ISTQB Foundation Level v4.0.'
date: 2026-12-16
tags: [istqb, ctfl, caja-negra, ejercicios]
aiAssisted: true
sources:
  - title: 'Syllabus ISTQB CTFL v4.0, capítulo 4'
    url: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
---

> **Para quién es:** QA, desarrollo y product owners que escriben criterios de aceptación.

Las técnicas de caja negra diseñan pruebas desde la **especificación**, sin mirar el código.

## 1. Partición de equivalencia (EP)

Se dividen los datos en grupos que el sistema debería tratar igual. Basta un valor por grupo.

**Reglas prácticas:**

- Usa al menos un valor de cada partición válida.
- Las particiones válidas se pueden combinar en un mismo caso.
- **Nunca combines dos inválidas en un caso**: si falla, no sabrás cuál de las dos lo causó.

**Ejercicio 1: búsqueda de departamentos.**

- La planta puede ser baja, 1.ª o alta.
- El jardín puede ser ninguno, pequeño o grande.
- Solo la planta baja puede tener jardín.

**¿Cuántos casos mínimos hacen falta?** → **4.**

| #   | Planta | Jardín  |
| --- | ------ | ------- |
| 1   | 1.ª    | Ninguno |
| 2   | Alta   | Ninguno |
| 3   | Baja   | Pequeño |
| 4   | Baja   | Grande  |

Los jardines pequeño y grande solo existen en la planta baja, así que hacen falta dos casos con planta baja. La 1.ª y la alta necesitan uno cada una.

**Ejercicio 2: lavados de auto.**

- 50 % de descuento si el número de lavados es múltiplo de 20.
- 10 % si es múltiplo de 10 pero no de 20.
- 0 % en el resto.

Son 3 particiones válidas, así que bastan 3 casos: **20 → 50 %, 10 → 10 %, 1 → 0 %**.

## 2. Análisis de valores límite (BVA)

Los defectos se esconden en los bordes de las particiones ordenadas. Por ejemplo, una edad válida de 18 a 65 años:

- **De 2 valores:** 17, 18, 65, 66.
- **De 3 valores:** 17, 18, 19, 64, 65, 66.

> El Ariane 5 es el ejemplo clásico: el límite de un entero de 16 bits con signo (32.767) nunca se probó con los datos reales.

## 3. Tablas de decisión

Sirven cuando el resultado depende de **combinaciones de condiciones**. Cada columna es una regla y, por lo tanto, un caso de prueba.

| Condición / Regla  | R1  | R2  | R3  | R4  |
| ------------------ | --- | --- | --- | --- |
| Cliente registrado | S   | S   | N   | N   |
| Compra > $50.000   | S   | N   | S   | N   |
| **Envío gratis**   | ✓   | —   | —   | —   |
| **Cupón 5 %**      | ✓   | ✓   | —   | —   |

Cobertura: todas las columnas ejecutadas. Las reglas imposibles se eliminan y las que dan lo mismo se fusionan.

## 4. Transición de estados

Para sistemas que **cambian de comportamiento según su estado**, como un login con bloqueo:

`Inicio → (clave mala) → 1 fallo → (clave mala) → 2 fallos → (clave mala) → Bloqueado`
`Cualquier estado sin bloqueo → (clave buena) → Sesión iniciada`

Cobertura:

- **Todos los estados.**
- **Todas las transiciones válidas.**
- **Transiciones inválidas**, por ejemplo intentar entrar estando Bloqueado.

## Cómo lo aplico en automatización

La partición y los valores límite se traducen directo en pruebas parametrizadas. Este ejemplo usa Playwright con TypeScript:

```ts
const casos = [
  { edad: 17, valido: false }, // límite inferior − 1
  { edad: 18, valido: true }, // límite inferior
  { edad: 65, valido: true }, // límite superior
  { edad: 66, valido: false }, // límite superior + 1
];

for (const { edad, valido } of casos) {
  test(`edad ${edad} → ${valido ? 'aceptada' : 'rechazada'}`, async ({ page }) => {
    await page.goto('/registro');
    await page.getByLabel('Edad').fill(String(edad));
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.getByText('Edad fuera de rango')).toBeVisible({ visible: !valido });
  });
}
```

Cada fila de la tabla es un caso y el nombre de la prueba dice qué valor se probó. Cuando falla, el reporte ya indica cuál límite se rompió.

## Aplicarlo con IA, con criterio

- Pega una regla de negocio o un criterio de aceptación y pídele a la IA las **particiones válidas e inválidas** y los **valores límite**, en una tabla.
- Revisa la tabla con la técnica de este artículo. La IA suele omitir particiones inválidas o combinar dos inválidas en un caso.
- Pídele que convierta la tabla revisada en una prueba parametrizada, como el ejemplo de Playwright de arriba.
