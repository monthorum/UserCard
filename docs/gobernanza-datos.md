# Gobernanza de datos personales

Registro de actividades de tratamiento del portafolio de Manuel Mendoza Tapia (spec 07). El sitio y el repositorio son públicos, así que este registro también lo es.

- **Responsable:** Manuel Mendoza Tapia, persona natural, Santiago, Chile, manuelmendozatapia02@gmail.com.
- **Última revisión:** 2026-12-16.
- **Próxima revisión:** 2027-06-16, y en los recordatorios de la Ley 21.719 (90, 30 y 7 días antes del 15-oct-2027).

## Actividades de tratamiento

| Actividad               | Datos                                                                                                                                                                  | Finalidad                                                      | Base legal                                          | Encargado                                 | Ubicación                              | Conservación                                                                      |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------- | ----------------------------------------- | -------------------------------------- | --------------------------------------------------------------------------------- |
| Analítica web           | Identificador al azar (`_ga`), páginas vistas, país y ciudad aproximados, dispositivo, origen de la visita, eventos `copiar_skills`, `dar_vuelta_tarjeta` y `contacto` | Saber qué secciones interesan y desde dónde llegan las visitas | Consentimiento (Ley 19.628 art. 4; RGPD art. 6.1.a) | Google (Google Ireland Ltd. / Google LLC) | Servidores de Google, incluido EE. UU. | 2 meses (retención de GA4)                                                        |
| Elección de cookies     | Categorías aceptadas, revisión, fechas del consentimiento, idioma y UUID al azar                                                                                       | Recordar la elección y no volver a preguntar                   | Necesaria para cumplir con el consentimiento        | Ninguno: queda en el navegador            | `localStorage` del navegador           | 30 días, nunca más allá del 15-oct-2027                                           |
| Solicitudes de derechos | Correo de quien escribe, el derecho pedido y la fecha                                                                                                                  | Responder la solicitud                                         | Obligación legal                                    | Google (Gmail)                            | Cuenta de correo de Manuel             | Lo necesario para responder y demostrar la respuesta; **nunca en el repositorio** |
| Hosting                 | Datos técnicos de la conexión, como la IP                                                                                                                              | Servir el sitio                                                | Interés legítimo de GitHub                          | GitHub                                    | Servidores de GitHub                   | Según la política de GitHub                                                       |

## Reglas para el repositorio público

- Nunca se suben exportaciones de Google Analytics, capturas con datos de visitas ni correos de solicitudes. `.gitignore` bloquea `*.csv` y `exports/`.
- Los secretos (por ejemplo `GA_API_SECRET`) se guardan solo en los secrets de Actions. Secret scanning con push protection queda activo.
- Cada spec nueva tiene una sección **"Datos personales"**: qué datos toca, o "ninguno". El checklist del PR lo pide.

## Registro de solicitudes de derechos

Se lleva **fuera del repositorio**, en una planilla privada de Manuel: fecha, derecho pedido, fecha de respuesta y resultado, sin copiar el contenido del correo.

## Forks y adaptaciones

Quien adapte este proyecto (licencia MIT) pasa a ser el responsable de los datos de su propio sitio. Debe cambiar el ID de Google Analytics (`src/lib/analytics.js`), el responsable y el contacto (`src/lib/legal.js`), y revisar este registro.
