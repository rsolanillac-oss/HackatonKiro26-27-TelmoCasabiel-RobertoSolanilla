# Documento de diseño: extras de donaciones

## Visión general

Tres extras sin dependencias ni cambios de arquitectura. La lógica nueva es pura y va en módulos nuevos pequeños; las páginas solo pintan y descargan.

| Decisión | Motivo | Requisitos |
|---|---|---|
| Las copias van en `datos.certificadosEmitidos`, un objeto `{ clave: certificado }` dentro de los mismos datos | Una sola clave de `localStorage`; la copia de seguridad las incluye sin código extra | 1.1, 1.2 |
| Clave `d<id de donación>` para el individual y `a<id de donante>-<año>` para el anual | Claves estables y fáciles de leer | 1.1 |
| Si `certificadosEmitidos` no existe, se trata como `{}` | No hay que migrar datos guardados ni la demo | 1.5 |
| Las equivalencias son una lista de constantes en `impacto.js` | Cambiar un texto o un importe no toca ninguna página | 2.2 |
| Suprimir deja el NIF, las donaciones y los certificados emitidos, y vacía el resto de la ficha | Son los datos que obliga a conservar el modelo 182 y el certificado ya entregado | 3.2, 3.3 |
| Las descargas usan `Blob` y un enlace temporal, como el CSV del modelo 182 | Mismo mecanismo, sin servidor | 3.1, 3.5 |

## Componentes

### `emitidos.js` (lógica pura)

- `claveIndividual(donacionId)` y `claveAnual(donanteId, ejercicio)`.
- `certificadoEmitido(datos, clave)`: devuelve la copia o `null`.
- `guardarCertificadoEmitido(datos, clave, certificado)`: guarda la copia (el `certificado` ya lleva `fechaEmision`). La página guarda después los datos.

### `impacto.js` (lógica pura)

- `EQUIVALENCIAS`: `[{ euros, texto }]` con las cuatro de la spec, y `AVISO_EQUIVALENCIAS`.
- `calcularEquivalencias(importeCentimos)`: `[{ veces, texto, euros }]` solo con las que caben al menos una vez, usando céntimos para no perder exactitud.

### `privacidad-datos.js` (lógica pura)

- `exportarDatosDelDonante(datos, donanteId)`: `{ donante, donaciones }` o `null` si no existe.
- `suprimirDatosDelDonante(datos, donanteId)`: deja `nombre = "Donante suprimido"`, vacía dirección, código postal, municipio y provincia, y pone `suprimido: true`. Conserva `id`, `nif`, `consentimiento`, donaciones y certificados emitidos.
- `MENSAJE_SUPRESION`: texto del diálogo.

### Páginas

- `pagina-certificado.js`: antes de armar el certificado busca la copia; si existe la pinta, y si no, comprueba la ficha, arma el certificado, lo guarda y lo pinta. Botón "Volver a emitir con los datos actuales" con `confirmar()`.
- `panel.html` / `panel.js` y `donar.html` / `pagina-certificado.js` (tras donar): sección "Impacto social" con una lista de frases y el aviso visible.
- `donantes.js`: botones "Descargar sus datos (JSON)" y "Suprimir sus datos" en cada fila.
- `index.html` / `inicio.js`: botón "Descargar copia de seguridad (JSON)".
- `comun.js`: `descargarJson(nombre, objeto)`, usada por las dos descargas.

## Modelo de datos

- `datos.certificadosEmitidos` (opcional): `{ "d12": { ...certificado }, "a3-2025": { ...certificado } }`.
- El Donante gana `suprimido: true` (opcional).

## Pruebas

- `tests/emitidos.test.js`: claves, copia que no cambia aunque cambie la ficha, y datos sin `certificadosEmitidos`.
- `tests/impacto.test.js`: cuántas veces cabe cada equivalencia, importes pequeños y sin errores de redondeo.
- `tests/privacidad-datos.test.js`: exportación, supresión (qué se vacía y qué se conserva) y donante inexistente.
