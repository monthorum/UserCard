---
paths:
  - 'src/components/certificados/**'
  - 'src/lib/certificates.js'
  - 'public/certificados/**'
  - 'e2e/certificados.spec.js'
---

# Los certificados en 3D (spec 18)

- La escena (`CertificateScene.js`) se descarga solo cuando la sección se acerca a la pantalla. No la importes desde el inicio.
- Sin WebGL, o si la escena falla, el visor sigue con las imágenes. Los botones son los mismos en los dos casos.
- **Brillo:** las franjas de luz solo se reflejan. `removeFlatReflection` les quita la luz pareja, que quemaba el papel y borraba el texto.
- **La unión (issue #109):** argolla y lámina comparten origen, el punto donde se unen, y rotan en orden `ZYX`. Toda geometría de `certGeometry.js` se mide desde ahí. No compenses posiciones a mano.
- **La cinta** es flexible (`StrapRibbon.js`). Quieta se ve recta en las dos caras.
- **Memoria:** solo tienen textura la lámina actual y sus vecinas. Las que están a más de 4 lugares la liberan.
- **Color:** solo las imágenes de `public/certificados/` llevan color. Todo lo demás va en grises.
- **Analítica:** cada tarjeta se mide con `ver_certificado`, y las acciones con `dar_vuelta_certificado`, `ampliar_certificado` y `verificar_certificado`. Solo categorías: nunca el código del certificado. Un evento nuevo se suma también a la página de privacidad.
