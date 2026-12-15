---
name: validar-datos-fiscales
description: Reglas del proyecto para validar NIF, NIE, CIF, importes, recurrencia de donantes y deducción de Aragón. Úsala al tocar validacion.js, deduccion.js, modelo182.js o sus tests.
---

# Validar datos fiscales

Cada regla vive en un solo sitio y tiene test. Las funciones de validación devuelven un texto de error o nada, y no lanzan excepciones en casos normales.

## Identificadores (`src/js/validacion.js`)

- Se normalizan antes de validar: mayúsculas, sin espacios ni guiones (`normalizarNif`).
- **DNI**: 8 números y letra. La letra sale de `número % 23` en la tabla `TRWAGMYFPDXBNJZSQVHLCKE`.
- **NIE**: X, Y o Z, 7 números y letra. X, Y y Z se cambian por 0, 1 y 2 y se calcula como un DNI.
- **CIF (NIF de persona jurídica)**: letra de tipo, 7 números y control. El control es un dígito o una letra según la primera letra. Letra obligatoria: P, Q, R, S, N, W. Dígito obligatorio: A, B, E, H. En el resto vale cualquiera de los dos.
- `validarNif(texto, tipoPersona)`: una persona física acepta DNI y NIE; una jurídica acepta solo CIF.
- Los NIF de la demo tienen control válido pero números inventados.

## Importes

- Se guardan en **céntimos enteros** para evitar errores de redondeo.
- `convertirImporteACentimos` acepta coma o punto, rechaza 0, negativos, más de 2 decimales, vacío y texto.
- Se muestran con `Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' })`. Las fechas se guardan como `AAAA-MM-DD`.

## Deducción en el IRPF (`src/js/deduccion.js`)

- 80 % de los primeros 250 euros, 40 % del resto y 45 % del exceso si el donante es recurrente.
- La base de deducción no pasa del 10 % de la base liquidable (si se indica).
- Los porcentajes van en puntos básicos (8000 = 80 %) para trabajar con enteros.
- Es un cálculo orientativo: hay que remitir a la normativa vigente y a la Agencia Tributaria.

## Recurrencia

Un donante es recurrente en el ejercicio N si donó en N-1 y en N-2, con importe de N-1 mayor o igual que el de N-2, y el de N-2 mayor o igual que el de N-3. Sin donación en N-3, cuenta como 0. Función: `esRecurrente`.

## Aragón

- 20 % de lo donado, con límite del 10 % de la cuota íntegra autonómica (si se indica).
- Solo si la persona reside en Aragón y la entidad está registrada en Aragón con finalidad ecológica o de I+D (`aragonEcoId`).
- Si no cumple, el resultado es 0, se explica el motivo y se recuerda que la deducción estatal sí se aplica.
- Puede cambiar con los presupuestos de Aragón de 2027.

## Modelo 182

El CSV (`modelo182.js`) es solo de apoyo, no el formato oficial de la AEAT. Lleva NIF, nombre, provincia (dos primeros dígitos del código postal), importe y recurrencia. Los textos que empiezan por `=`, `+`, `-` o `@` se neutralizan para que una hoja de cálculo no los ejecute.

## Antes de cerrar un cambio

- [ ] Hay un test para la lógica pura que se ha tocado.
- [ ] La regla no se ha copiado a otro módulo.
- [ ] `node --test tests/` pasa.
