# Plan de implementación: extras

Orden: spec, certificados emitidos, impacto social y datos personales. Cada tarea es un commit, con `node --test tests/` en verde. Se parte del núcleo, las mejoras y el desafío funcionando.

- [x] 1. Spec de extras
  - [x] 1.1 Escribir `requirements.md`, `design.md` y `tasks.md`
    - _Requisitos: 1, 2, 3_

- [ ] 2. Certificados emitidos que no cambian
  - [ ] 2.1 `emitidos.js`: `claveIndividual`, `claveAnual`, `certificadoEmitido` y `guardarCertificadoEmitido`, con tests en `tests/emitidos.test.js`
    - _Requisitos: 1.1, 1.2, 1.5_
  - [ ] 2.2 `pagina-certificado.js`: mostrar la copia guardada y botón "Volver a emitir con los datos actuales" con confirmación
    - _Requisitos: 1.1, 1.2, 1.3, 1.4_

- [ ] 3. Panel de impacto social
  - [ ] 3.1 `impacto.js`: `EQUIVALENCIAS`, `AVISO_EQUIVALENCIAS` y `calcularEquivalencias`, con tests en `tests/impacto.test.js`
    - _Requisitos: 2.2, 2.3_
  - [ ] 3.2 `panel.html` y la pantalla tras donar: sección "Impacto social" en texto, con el aviso visible
    - _Requisitos: 2.1, 2.4, 2.5_

- [ ] 4. Derechos sobre los datos personales
  - [ ] 4.1 `privacidad-datos.js`: `exportarDatosDelDonante`, `suprimirDatosDelDonante` y `MENSAJE_SUPRESION`, con tests en `tests/privacidad-datos.test.js`
    - _Requisitos: 3.1, 3.3_
  - [ ] 4.2 `donantes.html`: "Descargar sus datos (JSON)" y "Suprimir sus datos" con confirmación en `<dialog>`, y bloqueo de certificados nuevos del donante suprimido
    - _Requisitos: 3.1, 3.2, 3.4, 3.6_
  - [ ] 4.3 `index.html`: "Descargar copia de seguridad (JSON)"
    - _Requisitos: 3.5, 3.6_
