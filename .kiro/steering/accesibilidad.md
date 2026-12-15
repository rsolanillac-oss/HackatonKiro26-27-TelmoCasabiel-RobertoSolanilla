---
inclusion: always
---

# Accesibilidad (WCAG 2.1 AA) y diseño responsive

Se aplica a **todas** las pantallas que se generen. Una pantalla que no lo cumpla no está terminada.

## Estructura y semántica
- `<html lang="es">` y un `<title>` distinto en cada página ("Donantes · Gestor de donaciones").
- Un solo `<h1>` por página y encabezados sin saltar niveles.
- Zonas `header`, `nav`, `main` y `footer`. Primer elemento enfocable: el enlace "Saltar al contenido principal".
- En la navegación, la página actual se marca con `aria-current="page"`.
- Las acciones son `<button>` y la navegación son `<a href>`. Nunca un `div` o un `span` clicable.
- Las tablas llevan `<caption>` y `<th scope="col">`/`<th scope="row">`.
- Las imágenes llevan `alt` descriptivo; las decorativas, `alt=""`.

## Teclado y foco
- Todo se puede usar solo con el teclado, en un orden lógico. No se usa `tabindex` mayor que 0.
- Foco siempre visible: `:focus-visible { outline: 3px solid <color con contraste ≥ 3:1>; outline-offset: 2px; }`. No se quita nunca el `outline` sin dar una alternativa.
- No hay trampas de foco. Los diálogos de confirmación usan `<dialog>` o `confirm()`.

## Color y texto
- Contraste mínimo de 4,5:1 en el texto normal y de 3:1 en el texto grande, los bordes de los campos y el indicador de foco.
- El color nunca es la única forma de dar información: los errores llevan además icono o texto.
- Tamaños en `rem`, base de 16 px o más, e interlineado de 1,5 o más.
- La página se puede ampliar al 200 % sin perder contenido. No se usa `user-scalable=no` ni `maximum-scale`.

## Formularios
- Cada campo tiene un `<label for>` visible. Los obligatorios lo indican con texto ("obligatorio"), además de con el atributo `required`.
- Se usan `autocomplete` e `inputmode` adecuados (por ejemplo, `inputmode="decimal"` en el importe).
- **Errores**: aparecen en texto junto al campo, enlazados con `aria-describedby`, y el campo lleva `aria-invalid="true"`. Al enviar con errores se muestra un resumen al principio del formulario y el foco va a ese resumen.
- Las confirmaciones ("Donante guardado") se anuncian en una zona con `role="status"`.

## Diseño responsive
- Se diseña primero para el móvil y debe verse bien desde **320 px** de ancho hasta el escritorio.
- **Nunca hay desplazamiento horizontal**. Por debajo de unos 600 px, las tablas se muestran como tarjetas apiladas que conservan las etiquetas de cada dato.
- Los botones y enlaces que se pulsan miden al menos 44 × 44 px y están bien separados.
- `<meta name="viewport" content="width=device-width, initial-scale=1">`.

## Movimiento
- Sin animaciones innecesarias. Con `@media (prefers-reduced-motion: reduce)` se desactivan las transiciones.

## Extras (solo si sobra tiempo)
Modo de alto contraste, lectura en voz alta con `speechSynthesis`, versión en lectura fácil y prueba con lector de pantalla (NVDA o Narrador). Lo que se haga se anota en la lista de comprobación de `docs/`.
