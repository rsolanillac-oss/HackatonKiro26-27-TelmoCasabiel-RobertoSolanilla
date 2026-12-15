---
inclusion: always
---

# Tecnología

## Stack
- HTML5, CSS3 y JavaScript con módulos ES. **Sin frameworks ni dependencias**: nada que instalar.
- Persistencia en `localStorage`, bajo una sola clave versionada (`donaciones.v1`). Los datos no salen del navegador.
- Sin servidor propio, sin cuentas de usuario y sin servicios externos: no hay contraseñas, secrets ni API keys en el código.
- Sin recursos de terceros (CDN, Google Fonts, analítica): evitan enviar datos a otros servidores.

## Arrancar la aplicación
**Forma principal: doble clic en `src/index.html`** (`file://`), sin servidor ni instalar nada. Los navegadores bloquean `<script type="module">` y `fetch` en `file://`, así que las páginas cargan scripts clásicos generados en `src/js/dist/` (uno por página más `datos-demo.js`, con el contenido de `data/demo.json`). Los genera `scripts/empaquetar.mjs` (Node, solo para desarrollo) a partir de los módulos de `src/js/`, que siguen siendo el código fuente. Los bundles se suben al repositorio y no se editan a mano: tras cambiar código o `data/demo.json` hay que ejecutar `node scripts/empaquetar.mjs` (el hook lo hace al guardar y `tests/empaquetado.test.js` falla si están desfasados).

Para desarrollo también vale un servidor local: `python -m http.server 8000` y `http://localhost:8000/src/`.

## Tests
- Se usan `node:test` y `node:assert` (incluidos en Node, sin dependencias). Se ejecutan con `node --test tests/`.
- Se prueba la lógica pura: validación de NIF, NIE y CIF, importes y fechas, y el contenido del certificado. Por eso esa lógica vive en módulos que no tocan el DOM.

## Convenciones de código
- Identificadores, comentarios y textos en español, sin tildes en los identificadores (`donante`, `donacion`, `emitirCertificado`).
- Un módulo por responsabilidad. La lógica pura va separada del código que manipula la página.
- **Importes**: se guardan en céntimos (números enteros) para evitar errores de redondeo. Se muestran con `Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })`.
- **Fechas**: se guardan como `AAAA-MM-DD` y se muestran como `dd/mm/aaaa`.
- **Seguridad**: los datos introducidos se pintan con `textContent` y nunca con `innerHTML`. No se usan `eval` ni `new Function`. Todo lo que entra por un formulario o al importar datos se valida.
- Si los datos guardados no se pueden leer, se avisa y no se sobrescriben sin confirmación.

## Impresión y PDF
- El certificado usa una hoja `@media print` (A4, texto negro sobre blanco y sin menús ni botones).
- El PDF se obtiene con "Imprimir → Guardar como PDF" del navegador. Solo se añadiría una librería si hiciera falta para la mejora de exportación a PDF.
