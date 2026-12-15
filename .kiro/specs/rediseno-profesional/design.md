# Diseño: rediseño profesional de la portada

## Páginas y módulos
- `index.html`: se reorganiza en secciones con `id`: `inicio` (hero), `impacto`, `quienes-somos`, `proyectos`, `tu-impacto`, `transparencia`, `preguntas`, `dona` (llamada final).
- `js/paginas/portada.js`: pinta cifras, proyectos y selector. Sigue usando `createElement` y `textContent`.
- `js/paginas/comun.js`: añade el comportamiento del menú móvil (`aria-expanded`, Escape).
- `js/paginas/donar.js`: lee `?proyecto=` (ya existe) y `?importe=`.
- `js/impacto.js` (nuevo, lógica pura): `IMPORTES_RAPIDOS = [15, 30, 50, 100]`, `validarImporteRapido(texto)` (devuelve el número o `0`) y `equivalenciaDelImporte(euros)` (texto ficticio).
- `css/estilos.css`: componentes `.hero`, `.menu-boton`, `.cifras`, `.tarjeta-proyecto`, `.selector-impacto`, `.preguntas` y `.llamada-final`, solo con variables.

## Enlaces entre páginas
| Origen | Destino |
|---|---|
| "Donar ahora" | `donar.html` |
| "Apoyar este proyecto" | `donar.html?proyecto=<id>` |
| "Donar este importe" | `donar.html?importe=<euros>` |
| "Acceso de la ONG" (pie) | `gestion.html` |

## Fotografías
- Archivos en `src/img/`, en formato WebP o JPEG de 1600 px de ancho como máximo para el hero y 800 px para las tarjetas, de 300 KB como máximo.
- Se buscan en Wikimedia Commons con licencia CC0, CC BY, CC BY-SA o dominio público. Se abre la página del archivo y se anotan autor, licencia y URL en `docs/creditos-imagenes.md` antes de usarla.
- Las fotos de archivo son ilustrativas: el pie de cada tarjeta dice "Imagen ilustrativa" y nunca se afirma que muestre a personas beneficiarias de la ONG.
- Si no se encuentra una foto adecuada para un proyecto, la tarjeta usa un SVG propio.

## Hero
- Contenedor con `background-image` y, encima, `linear-gradient(90deg, rgba(10, 40, 25, 0.92) 0%, rgba(10, 40, 25, 0.75) 50%, rgba(10, 40, 25, 0.2) 100%)`. El texto ocupa la mitad izquierda en escritorio y todo el ancho en móvil, donde el degradado es más opaco.
- El contraste se mide con el script de la fórmula WCAG contra el color más claro posible bajo el texto (la foto en su zona más clara mezclada con el degradado).
- Alto contraste: `.alto-contraste .hero` usa fondo negro sin foto.

## Menú
- En móvil, `<button class="menu-boton" aria-expanded="false" aria-controls="menu-principal">Menú</button>` muestra u oculta la lista. Desde 48 rem el botón se oculta y la lista siempre se ve. Sin JavaScript, la lista queda visible.

## Selector de impacto
- Cuatro `<button type="button" aria-pressed>`. Al pulsar uno se actualiza `aria-pressed`, el texto de la zona `role="status"` y el enlace "Donar este importe".
- `donar.js` acepta `?importe=` solo si `validarImporteRapido` lo reconoce. Un valor raro se ignora.

## Preguntas frecuentes
- `<details><summary>` nativos, sin JavaScript. El `summary` mide 44 px de alto como mínimo y lleva un indicador con CSS, no solo color.

## Movimiento
- Transiciones de 150 a 300 ms en botones y tarjetas. `@media (prefers-reduced-motion: reduce)` las pone a `none` y el desplazamiento suave a `auto`.

## Pruebas
- `tests/impacto.test.js` (nuevo): importes permitidos, rechazo de valores raros y equivalencias.
- Comprobación manual por tamaños con la skill `revision-responsive` y contrastes con el script WCAG. Lo no probado se anota como "sin verificar".
- `tests/empaquetado.test.js` pasa cuando se regeneran los bundles.
