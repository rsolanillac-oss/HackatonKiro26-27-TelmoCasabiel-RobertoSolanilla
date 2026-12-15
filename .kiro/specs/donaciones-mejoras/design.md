# Documento de diseño: mejoras de donaciones

## Visión general

Tres mejoras sobre el núcleo, sin dependencias ni cambios de arquitectura. La lógica nueva es pura y va en los módulos que ya existen (`certificado.js`, `resumen.js`, `validacion.js`); las páginas solo pintan.

| Decisión | Motivo | Requisitos |
|---|---|---|
| El certificado anual vive en `certificado.html?donante=<id>&ejercicio=<año>`, la misma página del individual | Mismo diseño, mismos bloqueos y misma hoja de impresión sin duplicar código | 1.4–1.6 |
| `armarCertificadoAnual` en `certificado.js`, junto a `armarCertificado` | Reutiliza `camposQueFaltan` y las menciones literales: el artículo 24 vive en un solo sitio | 1.1 |
| Histórico en `donantes.html` (sección bajo el listado) con `historicoDelDonante` en `resumen.js` | No hace falta página nueva; los totales por año se prueban sin navegador | 2.1, 2.2 |
| Campo `periodicidad` en la Donación, con `unica` si falta | No hay que migrar datos guardados ni la demo | 3.2, 3.6 |
| "Hacerse socio" solo guarda la periodicidad y registra la primera donación | Sin servidor no hay cargos automáticos; el pago es simulado | 3.2, 3.3 |

## Componentes

### `certificado.js` (lógica pura)

- `donacionesDelEjercicio(donaciones, donanteId, ejercicio)`: filtra por donante y año de `fecha`, ordenadas de más antigua a más reciente.
- `numeroDeCertificadoAnual(donanteId, ejercicio)`: `"2026-A-0003"`.
- `armarCertificadoAnual(entidad, donante, donaciones, ejercicio, hoy)`: devuelve lo mismo que `armarCertificado` (entidad, donante, menciones, lugar, emisión y firma) más `ejercicio`, `lineas` (`{ fecha, importe, formaPago }`) y `total` (suma en céntimos, formateada en euros).
- `armarCertificado` pasa a decir "Donación dineraria periódica (mensual)" en `tipoDonacion` si `periodicidad === "mensual"`.

### `resumen.js` (lógica pura)

- `historicoDelDonante(donaciones, donanteId)` devuelve `{ donaciones, totalCentimos, porAnio }`: `donaciones` de más reciente a más antigua y `porAnio` como `[{ anio, cantidad, totalCentimos }]` del más reciente al más antiguo.

### `validacion.js` (lógica pura)

- `PERIODICIDADES = ["unica", "mensual"]` y `validarPeriodicidad(valor)`, que devuelve un texto de error o `""`. `validarDonativoPublico` la usa y devuelve `errores.periodicidad`.

### Páginas

- `donar.html` / `donar.js`: grupo de radios "Una vez" y "Quiero hacerme socio (cada mes)" (con `<fieldset>` y `<legend>`), aviso de simulación y `periodicidad` en la donación guardada.
- `donantes.html` / `donantes.js`: botón "Ver histórico" en cada fila; sección con tablas (`<caption>`, tarjetas en móvil), enlaces "Ver certificado" y "Certificado anual" y mensaje anunciado en `role="status"`.
- `pagina-certificado.js`: si hay `?donante=` y `?ejercicio=`, pinta el certificado anual con la tabla de donaciones y el total; si no, el individual de siempre.
- `donaciones.js`: columna "Periodicidad" en el listado.

## Modelo de datos

La Donación gana un campo opcional: `{ id, donanteId, fecha, importeCentimos, formaPago, periodicidad? }` con `periodicidad` en `"unica"` o `"mensual"`. La clave de `localStorage` no cambia.

## Pruebas

- `tests/certificado-anual.test.js`: filtrado por donante y año, orden, suma en céntimos sin errores de redondeo, número estable, mismo contenido del artículo 24 y ejercicio sin donaciones.
- `tests/historico.test.js`: orden, totales por año y donante sin donaciones.
- `tests/periodicidad.test.js`: valores válidos, valor inválido y donación sin periodicidad.
