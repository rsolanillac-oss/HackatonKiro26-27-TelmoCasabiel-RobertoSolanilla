# Plan de implementación: mejoras de donaciones

Orden: certificado anual, histórico y donaciones periódicas. Cada tarea es un commit, con `node --test tests/` en verde. Se parte del núcleo funcionando (`donaciones-nucleo`).

- [x] 1. Spec de mejoras
  - [x] 1.1 Escribir `requirements.md`, `design.md` y `tasks.md`
    - _Requisitos: 1, 2, 3_

- [ ] 2. Certificado anual por donante y ejercicio
  - [ ] 2.1 `certificado.js`: `donacionesDelEjercicio`, `numeroDeCertificadoAnual` y `armarCertificadoAnual`, con tests en `tests/certificado-anual.test.js`
    - _Requisitos: 1.1, 1.2, 1.3_
  - [ ] 2.2 `certificado.html?donante=&ejercicio=`: pintar el certificado anual con la tabla de donaciones y el total, con los mismos bloqueos y el mismo diseño de impresión; mensaje si no hay donaciones
    - _Requisitos: 1.4, 1.5, 1.6_

- [ ] 3. Histórico por donante
  - [ ] 3.1 `resumen.js`: `historicoDelDonante`, con tests en `tests/historico.test.js`
    - _Requisitos: 2.1, 2.3_
  - [ ] 3.2 `donantes.html`: botón "Ver histórico", tablas de donaciones y de totales por año con enlaces a los certificados, y anuncio en `role="status"`
    - _Requisitos: 2.1, 2.2, 2.3, 2.4_

- [ ] 4. Donaciones periódicas (hacerse socio)
  - [ ] 4.1 `validacion.js`: `PERIODICIDADES` y `validarPeriodicidad`, usada por `validarDonativoPublico`, con tests en `tests/periodicidad.test.js`
    - _Requisitos: 3.5, 3.6_
  - [ ] 4.2 `donar.html`: opciones "Una vez" y "Quiero hacerme socio (cada mes)", aviso de simulación y periodicidad guardada en la donación
    - _Requisitos: 3.1, 3.2, 3.3_
  - [ ] 4.3 Mostrar la periodicidad en el certificado individual y en el listado de donaciones
    - _Requisitos: 3.4_
