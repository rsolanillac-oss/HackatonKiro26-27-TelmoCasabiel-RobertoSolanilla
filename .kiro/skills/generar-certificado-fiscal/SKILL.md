---
name: generar-certificado-fiscal
description: Cómo emitir y revisar un certificado de donativo (individual o anual) con todos los apartados del artículo 24.3 a-f de la Ley 49/2002. Úsala al tocar certificado.js, pagina-certificado.js, la ficha de la entidad o sus tests.
---

# Generar y revisar un certificado fiscal

Un certificado sin alguno de estos datos no sirve para deducir. La validez está por encima de cualquier extra.

## Apartados del artículo 24.3 y dónde viven

| Apartado | Contenido | Dónde sale en el proyecto |
|---|---|---|
| a | NIF, nombre o razón social y domicilio de la persona donante y de la entidad | `armarCertificado`: `entidad` y `donante` |
| b | Mención de que la entidad es beneficiaria del mecenazgo (art. 16) | constante `MENCION_MECENAZGO` |
| c | Fecha e importe de la donación dineraria, y forma de pago | `tipoDonacion`, `fecha`, `importe`, `formaPago` |
| d | Documento público que acredite la entrega, solo si el bien no es dinero | No aplica: el proyecto solo admite donaciones en dinero |
| e | Destino que la entidad dará a lo donado en cumplimiento de su finalidad | campo `destino` de la ficha de la entidad |
| f | Carácter irrevocable de la donación | `MENCION_IRREVOCABLE` (individual) y `MENCION_IRREVOCABLE_ANUAL` (anual, en plural) |

Además: número de certificado estable, lugar y fecha de emisión, y nombre y cargo de quien firma.

## Cómo se emite

1. La ficha de la entidad (`entidad.html`) debe tener todos los campos obligatorios y estar acogida a la Ley 49/2002.
2. `camposQueFaltan(entidad)` devuelve en texto lo que falta. Si la lista no está vacía, `certificado.html` no muestra el certificado y enlaza a la ficha.
3. `armarCertificado(entidad, donante, donacion, hoy)` arma el individual. `armarCertificadoAnual(...)` arma el anual con la lista de donaciones del ejercicio y la suma en céntimos.
4. `pagina-certificado.js` lo pinta con `textContent`. La impresión y el PDF salen de `window.print()` y `@media print`.
5. `textoParaLeer` genera la lectura en voz alta y debe incluir los mismos apartados.

## Lista de revisión

- [ ] Aparecen los apartados a, b, c, e y f en pantalla, en el certificado anual y en la lectura en voz alta.
- [ ] Las dos menciones literales no se han reescrito (un test las compara con el texto de la spec).
- [ ] Si se añade un campo obligatorio a la ficha: `CAMPOS_OBLIGATORIOS` de `certificado.js`, `OBLIGATORIOS_ENTIDAD` de `validacion.js`, `entidad.html`, `entidad.js`, `data/demo.json` y la spec `donaciones-nucleo` (requisito 4).
- [ ] Un test comprueba que sin ese campo `camposQueFaltan` lo indica.
- [ ] Los importes siguen en céntimos y las fechas se muestran como dd/mm/aaaa.
- [ ] Todo dato se pinta con `textContent`, nunca con `innerHTML`.
- [ ] `node --test tests/` pasa.
