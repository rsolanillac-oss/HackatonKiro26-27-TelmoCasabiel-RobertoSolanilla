# Documento de diseño: desafío (simulador IRPF y modelo 182)

## Visión general

Dos funciones sobre los datos que ya existen, sin dependencias. La lógica es pura y se prueba con `node --test`; la página solo pinta y descarga.

| Decisión | Motivo | Requisitos |
|---|---|---|
| `deduccion.js` con las constantes y los cálculos | Una regla fiscal vive en un solo sitio, con su fuente citada | 1.1, 1.4 |
| Porcentajes en puntos básicos (8000 = 80 %) y resultado redondeado al céntimo | Enteros, sin errores de coma flotante | 1.1 |
| El recurrente se calcula con las donaciones guardadas, no se marca a mano | Evita errores y se ve en la demo | 1.3 |
| El límite del 10 % se aplica a la base antes de los porcentajes | Es la forma en que lo define el artículo 19 | 1.2 |
| `modelo182.js` separado de `deduccion.js`, que le presta `esRecurrente` | Cada módulo tiene una responsabilidad | 2.1–2.3 |
| CSV con `;`, coma decimal y BOM al descargar | Se abre bien en Excel en español | 2.3 |
| Una sola página `simulador.html` en la zona de la ONG, con el ejercicio compartido | Menos pantallas y menos navegación | 1, 2 |

## Componentes

### `deduccion.js` (lógica pura)

- Constantes: `LIMITE_TRAMO_CENTIMOS = 25000`, `PORCENTAJE_PRIMER_TRAMO = 8000`, `PORCENTAJE_RESTO = 4000`, `PORCENTAJE_RESTO_RECURRENTE = 4500` y `LIMITE_BASE_LIQUIDABLE = 1000` (10 %), con el comentario de la fuente.
- `importeDelEjercicio(donaciones, donanteId, anio)`: suma en céntimos.
- `esRecurrente(donaciones, donanteId, ejercicio)`: `d2 > 0 && d1 > 0 && d1 >= d2 && d2 >= d3` (si en N-3 no donó, d3 vale 0) con los importes de N-3, N-2 y N-1.
- `donantesRecurrentes(donantes, donaciones, ejercicio)`: lista de Donantes recurrentes.
- `calcularDeduccion(importeCentimos, recurrente, baseLiquidableCentimos)`: devuelve `{ baseDeduccion, limitada, deduccion }`.

### `modelo182.js` (lógica pura)

- `filasModelo182(donantes, donaciones, ejercicio)`: una fila por Donante con donaciones en el ejercicio: `{ nif, nombre, provincia, clave, importeCentimos, recurrente, naturaleza }`.
- `crearCsv(filas)`: texto con cabecera, `;` como separador y coma decimal. Escapa comillas y `;`, y neutraliza `=`, `+`, `-` y `@` al principio.

### Página `simulador.html` / `paginas/simulador.js`

- Zona de la ONG, con enlace "Simulador" en la navegación de todas las páginas de la zona.
- Aviso "Cálculo orientativo; consulta la normativa vigente y a la Agencia Tributaria" y aviso de que el CSV es un fichero de apoyo.
- Selector de ejercicio, lista de donantes recurrentes y formulario del simulador (donante persona física, base liquidable opcional) con el resultado en `role="status"`.
- Botón de exportación que crea un `Blob` y lo descarga con un enlace temporal.

## Modelo de datos

No cambia. La demo gana donaciones de 2023, 2024 y 2025 para que haya Donantes recurrentes en 2026 (hacen falta dos años anteriores; N-3 es opcional).

## Pruebas

- `tests/deduccion.test.js`: ejemplos calculados a mano (500 € no recurrente = 300 €; recurrente = 312,50 €; 100 € = 80 €; con límite del 10 %), recurrencia y donantes recurrentes de la demo.
- `tests/modelo182.test.js`: filas, provincia, naturaleza, importe con coma, escape del CSV y ejercicio sin donaciones.

## Deducción autonómica de Aragón (requisito 3)

| Decisión | Motivo | Requisitos |
|---|---|---|
| `PORCENTAJE_ARAGON = 2000` y `LIMITE_CUOTA_ARAGON = 1000` en `deduccion.js`, con la fuente | Una regla fiscal vive en un solo sitio | 3.7 |
| `calcularDeduccionAragon(importe, entidadCumple, cuotaAutonomica)` devuelve `{ aplica, deduccion, limitada, motivo }` | Función pura, fácil de probar; el motivo se genera junto al cálculo | 3.3, 3.4, 3.5 |
| El campo `entidad.aragonEcoId` (casilla booleana en `entidad.html`) | Es un dato de la ficha, sin cambiar el modelo del resto | 3.1 |
| La página decide si llama a la función según el desplegable "¿Reside en Aragón?" | La residencia es un dato del simulador, no se guarda | 3.2, 3.6 |

- `calcularDeduccionAragon`: si la entidad no cumple, `{ aplica: false, deduccion: 0, limitada: false, motivo }`. Si cumple, 20 % del importe, limitado al 10 % de la cuota si se conoce.
- `simulador.html`: desplegable "¿Reside en Aragón?" y campo opcional "cuota íntegra autonómica". Un bloque de resultado de Aragón con la deducción, el aviso del límite o el motivo de que no aplica.
- `entidad.html` / `entidad.js`: casilla nueva, guardada con el resto de la ficha. La demo la lleva a `false`.
- El aviso orientativo añade: "puede cambiar con los presupuestos de Aragón de 2027".
- Los domicilios de los donantes de `data/demo.json` pasan a municipios de Aragón (códigos postales 50xxx, 22xxx y 44xxx) para poder enseñar el caso.

### Pruebas

- `tests/deduccion.test.js`: 1.000 € con entidad que cumple y cuota 3.000 € = 200 €; con cuota 1.500 € = 150 € (limitada); entidad que no cumple = 0 con motivo; cuota vacía sin límite.
- `tests/demo.test.js`: la entidad de la demo no cumple y los donantes viven en Aragón.


## Entidad acogida a la Ley 49/2002 (requisito 4)

| Decisión | Motivo | Requisitos |
|---|---|---|
| `calcularDeduccionSiAcogida(entidad, importe, recurrente, base)` en `deduccion.js`, que envuelve a `calcularDeduccion` | La comprobación vive en la lógica pura y se prueba sin navegador; `calcularDeduccion` no cambia | 4.1, 4.2 |
| Devuelve `{ aplica, motivo, baseDeduccion, limitada, deduccion }`; sin acogida, `aplica: false`, deducción 0 y `MOTIVO_NO_ACOGIDA` | La página solo decide qué pintar | 4.2 |
| `simulador.html` tiene un aviso `#aviso-no-acogida` que `simulador.js` muestra al cargar si la entidad no está acogida | La persona lo ve antes de rellenar nada | 4.2 |
| Sin acogida, `pintarResultado` oculta los resultados (también el de Aragón) y anuncia el motivo | No se enseña ninguna cifra | 4.2 |

### Pruebas

- `tests/deduccion.test.js`: entidad acogida igual que `calcularDeduccion`; no acogida y sin ficha con deducción 0 y motivo; la entidad de la demo está acogida.
