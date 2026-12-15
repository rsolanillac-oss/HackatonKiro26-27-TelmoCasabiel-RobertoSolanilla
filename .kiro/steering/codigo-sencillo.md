---
inclusion: always
---

# Código sencillo

Dos estudiantes de FP deben poder explicar cada línea del proyecto. Si algo cuesta explicarlo, se simplifica.

## Reglas
- **Funciones pequeñas**: hacen una sola cosa y caben en la pantalla (unas 20 líneas como máximo). Nombres claros en español que dicen lo que hacen (`validarNif`, `calcularLetraDni`, `pintarListaDonantes`).
- **Sin abstracciones ni patrones innecesarios**: nada de clases, herencia, fábricas, estado global, eventos propios ni "frameworks caseros". Funciones y objetos simples.
- **Sin dependencias**: ni npm, ni librerías, ni CDN (ver `tech.md`).
- **Sin duplicar lógica**: una regla vive en un solo sitio (por ejemplo, la validación del NIF solo está en `validacion.js` y los formularios la reutilizan). Si se copia y pega tres líneas, se extrae una función.
- **Comentarios**: solo cuando explican el **porqué** (por ejemplo, "los importes van en céntimos para evitar errores de redondeo"). Nunca repiten lo que ya dice el código.
- **Datos simples**: objetos y listas planos, sin transformaciones innecesarias.
- **Errores claros**: las funciones de validación devuelven un texto de error o nada; no lanzan excepciones para casos normales.

## Preferir lo que ya da el navegador
- Formularios HTML con `required`, `type`, `pattern`, `min` y `inputmode` como apoyo de la validación. La validación propia sigue siendo la que manda, porque el HTML no comprueba la letra del NIF.
- `<dialog>` para las confirmaciones.
- `window.print()` y `@media print` para imprimir y guardar el PDF.
- `Intl.NumberFormat` e `Intl.DateTimeFormat` para euros y fechas.
- `speechSynthesis` para leer en voz alta.
- `localStorage` con `JSON.parse` y `JSON.stringify`.
- CSS con variables, `grid`, `flex` y `@media`; sin preprocesadores.

## Antes de dar algo por terminado
- ¿Se puede explicar en voz alta en menos de un minuto?
- ¿Hay algo que se pueda borrar sin perder funcionalidad?
- ¿Hay un test para la lógica pura que se ha tocado?
