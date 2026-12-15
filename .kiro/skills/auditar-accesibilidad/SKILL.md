---
name: auditar-accesibilidad
description: Lista de comprobación WCAG 2.1 AA y responsive desde 320 px del proyecto, y cómo comprobarla página por página. Úsala al crear o cambiar cualquier pantalla HTML o CSS.
---

# Auditar accesibilidad y responsive

Reglas completas en `.kiro/steering/accesibilidad.md`. Una pantalla que no cumpla no está terminada.

## Qué se comprueba en cada página

**Estructura**
- `<html lang="es">` y un `<title>` distinto por página.
- Un solo `<h1>`, sin saltos de nivel. Zonas `header`, `nav`, `main` y `footer`.
- Primer elemento enfocable: "Saltar al contenido principal".
- Página actual con `aria-current="page"`.
- Acciones con `<button>` y navegación con `<a href>`.
- Tablas con `<caption>` y `<th scope>`. Imágenes con `alt` (vacío si son decorativas).

**Teclado y foco**
- Todo se maneja con el teclado, en orden lógico, sin `tabindex` mayor que 0.
- `:focus-visible` con contorno de 3 px y contraste de 3:1 o más.
- Confirmaciones con `<dialog>`; sin trampas de foco.

**Color y texto**
- Contraste de 4,5:1 en texto normal, y de 3:1 en texto grande, bordes de campos y foco.
- El color nunca es la única señal: los errores llevan texto o icono.
- Tamaños en `rem`, interlineado de 1,5 o más, sin `user-scalable=no` ni `maximum-scale`.

**Formularios**
- `<label for>` visible; los obligatorios dicen "obligatorio" además de `required`.
- Errores en texto junto al campo con `aria-invalid="true"` y `aria-describedby`; resumen al principio con el foco.
- Confirmaciones en una zona `role="status"`.
- `autocomplete` e `inputmode` adecuados.

**Responsive (320 px)**
- `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Nunca hay desplazamiento horizontal.
- Por debajo de unos 600 px, las tablas se ven como tarjetas con la etiqueta de cada dato (`data-label`).
- Botones y enlaces de al menos 44 × 44 px.
- `@media (prefers-reduced-motion: reduce)` desactiva transiciones.
- Certificado: hoja `@media print` en A4, negro sobre blanco, sin menús ni botones, también con alto contraste.

## Cómo comprobarlo

1. Sirve el proyecto con `python -m http.server 8000` y abre `http://localhost:8000/src/`.
2. Recorre la página solo con Tab y Mayús+Tab: orden lógico, foco siempre visible.
3. En las herramientas del navegador, pon el ancho a 320 px y comprueba que no hay barra horizontal.
4. Amplía al 200 % y comprueba que no se pierde contenido.
5. Mide el contraste con la herramienta del navegador o con Lighthouse.
6. Prueba con un lector de pantalla (NVDA o Narrador) los formularios, los errores y los avisos de `role="status"`.
7. Abre la vista previa de impresión del certificado.
8. Anota el resultado en la lista de comprobación del `Readme.md` (y en `docs/` si se amplía). Lo que no se haya medido queda sin marcar.
