# Diseño: web pública profesional y área de usuario

## Páginas
- `index.html`: portada pública (nueva). Módulo `js/paginas/portada.js`.
- `gestion.html`: antiguo inicio de la ONG (`git mv`), con `js/paginas/inicio.js`.
- `donar.html`: añade el selector de proyecto.
- `mi-area.html`: marcador hasta que se implemente el área de usuario.

## Datos
- `datos.proyectos` (opcional, lista): `{ id, titulo, eje, descripcion, objetivoCentimos }`. El `id` es un texto corto sin espacios (`leche`) para poder usarlo en la dirección. El `eje` es uno de `alimentacion`, `educacion`, `salud`, `igualdad` y `emprendimiento`.
- `donacion.proyectoId` (opcional). Sin él, la donación es general ("Donde más se necesite").
- El objetivo va en céntimos como el resto de importes.

## Lógica pura: `js/proyectos.js`
- `EJES`: lista de ejes con su nombre y su frase.
- `recaudadoDelProyecto(donaciones, proyectoId)`: suma en céntimos.
- `calcularProgreso(proyecto, donaciones)`: `{ recaudadoCentimos, objetivoCentimos, porcentaje }`, con el porcentaje redondeado y limitado a 100.
- `validarProyecto(proyectoId, proyectos)`: texto de error o `""`. Vacío significa "Donde más se necesite".
- `validarListaProyectos(proyectos)`: texto de error o `""` (ids únicos, eje conocido, objetivo entero positivo).
- `validacion.js` usa `validarProyecto` en `validarDonativoPublico` y `validarListaProyectos` en `validarDatosImportados`.

## Capa de página
- `portada.js` lee los datos, calcula con `resumen.js` y `proyectos.js`, y pinta con `createElement` y `textContent`. Reutiliza `pintarImpacto` de `comun.js`.
- `donar.js` rellena el selector con los proyectos y lee `?proyecto=`.

## Apertura con doble clic
Las páginas cargan `js/dist/datos-demo.js` y `js/dist/<pagina>.js` como scripts clásicos con `defer` (sin `type="module"`), generados por `scripts/empaquetar.mjs` a partir de `js/paginas/<pagina>.js`. `demo.js` usa `globalThis.DATOS_DEMO` y solo hace `fetch` si no existe. Así la web funciona con `file://`.

## Estilos
Según `diseno.md`. Los componentes nuevos (`.cabecera-publica`, `.hero`, `.tarjeta`, `.progreso`, `.pie-publico`) se añaden a `estilos.css` y solo usan variables, para que el alto contraste funcione.

## Mi área
Página `mi-area.html` con un formulario de NIF y contraseña. `cuenta.js` (lógica pura) crea y comprueba la credencial con PBKDF2 de `crypto.subtle` (SHA-256, 100 000 iteraciones, sal de 16 bytes) y guarda en el donante `credencial: { sal, hash }` en base64. La contraseña se crea, de forma opcional, en `donar.html` y solo para donantes nuevos. La sesión es el id del donante en `sessionStorage`. Muestra el histórico (`historicoDelDonante`), los certificados, el impacto y los botones de descargar y suprimir de `privacidad-datos.js` (que no exporta la credencial y la borra al suprimir). La baja de socio guarda `bajaSocio` con la fecha en el donante.

## Pruebas
- `tests/proyectos.test.js`: recaudado, porcentaje, validación y coherencia de la demo.
