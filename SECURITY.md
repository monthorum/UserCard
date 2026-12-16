# Seguridad

## Reportar una vulnerabilidad

Repórtala de forma privada desde la pestaña **Security → Report a vulnerability** de este repositorio, o escribe a manuelmendozatapia02@gmail.com. No abras un issue público con los detalles.

## Procedimiento ante un incidente que afecte datos personales (spec 07)

Ejemplos: un script del sitio alterado, el ID de Google Analytics usado por terceros, un secreto filtrado o datos de visitas subidos por error.

1. **Contener.** Revertir el cambio o despublicar (desactivar Pages si hace falta), rotar los secretos afectados y revocar los tokens.
2. **Evaluar.** Qué datos, de cuántas personas, desde cuándo y con qué riesgo para ellas.
3. **Avisar** cuando haya riesgo para las personas:
   - **RGPD:** a la autoridad de control dentro de **72 horas** desde que se conoce el incidente (art. 33) y, si el riesgo es alto, a las personas afectadas (art. 34).
   - **Chile, Ley 21.719 (desde el 15-oct-2027):** a la Agencia de Protección de Datos Personales y a las personas afectadas, sin dilación indebida.
   - En el portafolio, con un aviso breve en la página de privacidad.
4. **Registrar.** Abrir un issue con la etiqueta `seguridad` que explique la causa medida y la corrección, sin datos personales.
5. **Aprender.** Agregar la prueba o la regla que lo habría evitado.
