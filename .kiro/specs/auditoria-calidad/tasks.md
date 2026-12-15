# Tareas: auditoría de calidad

- [x] 1. Comprobar el estado suprimido antes de mostrar la copia del certificado (individual y anual) y en Mi área
  - `puedeVerCertificado`, `donanteActivo`, mensaje sin datos personales y tests.
  - _Requisitos: 1.1, 1.2, 1.3_
- [x] 2. Volver a leer datos y sesión tras cada `confirmar()` en Mi área y en la reemisión
  - _Requisitos: 2.1, 2.2, 2.3_
- [x] 3. Propagar el fallo de `guardarDatos` al emitir y conservar el certificado anterior
  - `emitirYGuardar`, aviso accesible y tests.
  - _Requisitos: 3.1, 3.2, 3.3_
- [x] 4. Calcular el porcentaje con `Math.floor`, tope de 100 y 0 si el objetivo no es positivo
  - `calcularPorcentaje` y tests (0, 50, 99, 100, 12000 de 10000, objetivo 0).
  - _Requisitos: 4.1, 4.2, 4.3_
