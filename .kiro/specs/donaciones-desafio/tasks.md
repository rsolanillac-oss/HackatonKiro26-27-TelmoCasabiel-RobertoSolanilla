# Plan de implementación: desafío

Orden: spec, simulador, exportación del modelo 182. Cada tarea es un commit, con `node --test tests/` en verde. Se parte del núcleo y las mejoras funcionando.

- [x] 1. Spec del desafío
  - [x] 1.1 Escribir `requirements.md`, `design.md` y `tasks.md`
    - _Requisitos: 1, 2_

- [x] 2. Simulador de deducción IRPF con donantes recurrentes
  - [x] 2.1 `data/demo.json`: donaciones ficticias de 2023, 2024 y 2025 con al menos dos donantes recurrentes
    - _Requisitos: 1.3_
  - [x] 2.2 `deduccion.js`: constantes, `importeDelEjercicio`, `esRecurrente`, `donantesRecurrentes` y `calcularDeduccion`, con tests en `tests/deduccion.test.js`
    - _Requisitos: 1.1, 1.2, 1.3, 1.4_
  - [x] 2.3 `simulador.html`: aviso, lista de recurrentes, formulario con base liquidable opcional, resultado en `role="status"` y enlace en la navegación de la zona de la ONG
    - _Requisitos: 1.2, 1.3, 1.5, 1.6, 1.7_

- [x] 3. Exportación para el modelo 182
  - [x] 3.1 `modelo182.js`: `filasModelo182` y `crearCsv`, con tests en `tests/modelo182.test.js`
    - _Requisitos: 2.2, 2.3, 2.6_
  - [x] 3.2 Botón "Exportar datos para el modelo 182 (CSV)" en `simulador.html`, con el aviso de fichero de apoyo y el mensaje si no hay donaciones
    - _Requisitos: 2.1, 2.4, 2.5_


- [x] 4. Deducción autonómica de Aragón
  - [x] 4.1 `deduccion.js`: constantes de Aragón y `calcularDeduccionAragon`, con tests en `tests/deduccion.test.js`
    - _Requisitos: 3.3, 3.4, 3.5, 3.7_
  - [x] 4.2 `entidad.html` y `entidad.js`: casilla "Entidad registrada en Aragón con finalidad ecológica o de I+D"; `data/demo.json` con la casilla sin marcar y donantes con domicilio en Aragón
    - _Requisitos: 3.1_
  - [x] 4.3 `simulador.html`: "¿Reside en Aragón?", cuota íntegra autonómica opcional, resultado o motivo en `role="status"` y aviso con los presupuestos de Aragón de 2027
    - _Requisitos: 3.2, 3.4, 3.5, 3.6, 3.8, 3.9_

- [x] 5. Comprobar que la entidad está acogida a la Ley 49/2002
  - [x] 5.1 `deduccion.js`: `calcularDeduccionSiAcogida` y `MOTIVO_NO_ACOGIDA`, con tests en `tests/deduccion.test.js`
    - _Requisitos: 4.1, 4.2_
  - [x] 5.2 `simulador.html` y `simulador.js`: aviso visible con enlace a la ficha y sin resultados ni cálculo de Aragón si la entidad no está acogida
    - _Requisitos: 4.2_
