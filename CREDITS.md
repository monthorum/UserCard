# Créditos

## Credencial 3D con cinta

La idea y la base de la credencial interactiva colgada de una cinta, con física (React Three Fiber, drei y react-three-rapier), vienen del artículo de **Paul Henschel** (Vercel, 17 de abril de 2024):

**[Building an interactive 3D event badge with React Three Fiber](https://vercel.com/blog/building-an-interactive-3d-event-badge-with-react-three-fiber)**

El artículo no declara una licencia para su código, el modelo `tag.glb` ni la textura de la cinta, que pertenecen a sus autores. Si reutilizas esta base con fines comerciales, revísalo con ellos.

## Lo que agregó Manuel Mendoza Tapia

- El reverso de la tarjeta con **QR a LinkedIn** y el botón para darla vuelta.
- El **perfil / CV** desde `profile.json` (skills, proyectos, experiencia y certificaciones) y el botón **Copiar skills** para ATS.

Con ayuda de Claude (Anthropic) también se sumaron:
- la cinta realista con lazo cosido, en blanco y negro;
- el SEO técnico y AEO;
- Google Analytics con consentimiento;
- pruebas con 100 % de cobertura y E2E;
- el flujo de specs y la rama `qa`, igual que en arcade-vault.

## Librerías

React, Vite, three.js, @react-three/fiber, @react-three/drei y @react-three/rapier (pmndrs), y vanilla-cookieconsent (orestbida). Cada una tiene su propia licencia, que puedes ver en `node_modules/<paquete>/LICENSE`.
