# Diseño: auditoría de calidad

Las páginas no se pueden probar en Node porque tocan el DOM. Por eso la lógica de cada corrección vive en funciones pequeñas y puras que se prueban en `tests/regresiones.test.js`.

## Funciones nuevas
- `puedeVerCertificado(donante)` y `donanteActivo(datos, id)` en `almacen.js`: un donante suprimido o inexistente no puede ver certificados ni usar Mi área. `MENSAJE_DONANTE_SUPRIMIDO` no lleva datos personales.
- `emitirYGuardar(datos, clave, certificado, guardar)` en `almacen.js`: guarda la copia y, si el guardado falla, restaura la anterior y devuelve `{ error }`.
- `calcularPorcentaje(recaudado, objetivo)` en `proyectos.js`: `Math.floor`, tope de 100 y 0 si el objetivo no es positivo.

## Cambios en las páginas
- `pagina-certificado.js`: `iniciar` comprueba `puedeVerCertificado` antes de leer la copia. `emitirNuevo` devuelve `{ certificado }` o `{ error }`. `volverAEmitir` vuelve a leer datos y pedido tras `confirmar()`.
- `mi-area.js`: `leerSesion` usa `donanteActivo`. Tras cada `await confirmar()` se llama otra vez a `leerSesion()` y se aplica solo el cambio sobre esos datos. Tras comprobar la contraseña se confirma que el donante sigue activo.

## Errores
Un fallo de guardado se anuncia con `anunciar` (zona `role="status"`) o, al abrir la página, en `#mensaje` con un enlace «Reintentar».
