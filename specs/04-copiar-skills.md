# SPEC 04 — Botón "Copiar skills" con medición y enlace rastreable

> **Estado:** Implementado
> **Aprobado por:** Manuel Mendoza Tapia, pedido en el chat el 2026-12-15
> **Depende de:** SPEC 03 (para medir); funciona sin él
> **Fecha:** 2026-12-15
> **Objetivo:** Que un reclutador copie con un toque las skills de Manuel Mendoza Tapia, en un texto limpio listo para pegar en un ATS, un correo o una planilla, y que cada copia quede medida y traiga visitas atribuibles de vuelta al portafolio.

---

## Por qué existe este spec

Los reclutadores pasan las skills de un candidato a su sistema (ATS, Excel, Notion). Hoy tienen que seleccionar las etiquetas una por una y el texto sale desordenado. Un botón que copie todo ordenado les ahorra trabajo.

La persona quiere además medir ese botón (spec 03) y aprovecharlo para el SEO técnico: el texto copiado lleva un enlace al portafolio con parámetros UTM. Cuando alguien lo pega y otra persona hace clic, GA4 sabe que la visita vino de una copia. El canonical del spec 02 evita que esa URL con parámetros cuente como página duplicada.

---

## Alcance

**Dentro:**

- **Botón "Copiar skills"**, en la cabecera de la sección Skills, en blanco y negro como el resto de los botones.
  - Copia este texto plano:
    ```
    Manuel Mendoza Tapia — QA Automation Engineer · Analista QA Senior
    Automatización de pruebas: Playwright, Cypress, Selenium WebDriver, Appium, WebdriverIO, Page Object Model
    Tipos de prueba: …
    (una línea por categoría, en el orden de profile.json)
    LinkedIn: https://www.linkedin.com/in/manuel-mendoza-tapia-208823455
    Portafolio: https://monthorum.github.io/UserCard/?utm_source=copiar_skills&utm_medium=referral&utm_campaign=portafolio
    ```
  - Todo sale de `profile.json`; nada se escribe a mano.
- **Copia por categoría:** un botón pequeño "Copiar" junto a cada categoría, que copia solo esa línea más el enlace del portafolio. (Ver pregunta 1.)
- **Copiado:**
  - Con `navigator.clipboard.writeText`.
  - Si falla (sin HTTPS, permiso denegado o navegador antiguo), se muestra el texto en un cuadro ya seleccionado, con la indicación "Mantén presionado y copia". Nunca un error mudo.
- **Confirmación:** el botón cambia a "Copiado ✓" por 2 segundos, anunciado con `aria-live="polite"`.
- **Medición** (solo con consentimiento, spec 03): evento `copiar_skills` con `alcance` (`todas` o la categoría) y `cantidad` (número de skills copiadas).
- **Pruebas:**
  - Unitarias:
    - el texto generado coincide con `profile.json` (orden, categorías y enlaces);
    - la URL lleva los UTM;
    - el respaldo se muestra cuando `clipboard` falla;
    - el evento solo se envía con consentimiento.
  - E2E con permiso de portapapeles en Chromium:
    - el texto pegado es el esperado;
    - el botón muestra "Copiado ✓";
    - el botón funciona con teclado (Enter y Espacio);
    - en el móvil cabe en la pantalla sin scroll horizontal.
  - Cobertura 100 %.

**Fuera de alcance:**

- Descargar las skills como archivo (CSV o PDF).
- Copiar la experiencia o los proyectos (puede ser otro spec).

---

## Implementación (2026-12-15)

- `src/lib/skillsText.js` arma el texto desde `profile.json`; `src/lib/site.js` tiene la URL canónica y `trackedUrl()` con los UTM. Spec 02 reutiliza los dos.
- `src/lib/clipboard.js`: `copyText()` nunca lanza. Si falla, `CopySkills` muestra el texto seleccionado y con foco.
- `src/lib/track.js` solo anuncia el evento en la página (`CustomEvent('analitica')`). Lo envía a GA4 el módulo del spec 03, y solo con consentimiento.
- Preguntas abiertas: van **los dos botones** (el general y uno por categoría), como dice el alcance, y el texto **no** incluye el correo. Se puede cambiar en una spec nueva.

## Criterios de aceptación

- [ ] Un toque copia todas las skills en el formato de arriba, en escritorio y en el S23.
- [ ] Con analítica aceptada, GA4 muestra el evento `copiar_skills` con su alcance.
- [ ] Una visita desde el enlace copiado aparece en GA4 con la fuente `copiar_skills`.
- [ ] Lint, cobertura 100 % y E2E en verde.

## Preguntas abiertas para la persona

1. ¿Quieres también el botón por categoría o solo el botón general? Con el general basta para un ATS; el de categoría sirve cuando un aviso pide un área específica.
2. ¿El texto copiado debe incluir tu correo? Hoy lleva LinkedIn y el portafolio.
