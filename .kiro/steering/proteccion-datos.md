---
inclusion: always
---

# Protección de datos (RGPD, LOPDGDD y LSSI)

## Obligatorio en todas las páginas
- Enlaces a "Aviso legal" y "Política de privacidad" en el pie de **todas** las páginas.
- Las páginas legales dicen de forma visible: *"Texto orientativo generado como borrador para un prototipo. No sustituye el asesoramiento jurídico."*

## Obligatorio en los formularios con datos personales (alta y edición de donantes, y `donar.html`)
- `donar.html` (registro y donativo de la persona donante) cumple todo lo de esta sección, igual que el alta de donantes.
- **Pago simulado**: nunca se piden ni se guardan datos bancarios (número de tarjeta, IBAN ni similares), y la página lo dice con claridad.

- **Información básica (primera capa)** encima del botón de guardar:
  - **Responsable:** la entidad (su denominación, tomada de la ficha).
  - **Finalidad:** gestionar las donaciones y emitir el certificado fiscal.
  - **Legitimación:** consentimiento y cumplimiento de obligaciones fiscales.
  - **Destinatarios:** la Agencia Tributaria, en virtud de la obligación legal de presentar el modelo 182 (declaración informativa de donativos). Nadie más.
  - **Derechos:** acceso, rectificación, supresión y los demás, con un enlace a la política de privacidad.
- **Casilla de consentimiento sin marcar** por defecto. No se puede guardar sin marcarla, y si no se marca se muestra un error accesible.

## Minimización
- Solo se piden los datos que exige el certificado: nombre y apellidos o razón social, NIF y domicilio fiscal. No se piden correo, teléfono, fecha de nacimiento ni nada más.
- No hay cookies de terceros, analítica ni recursos externos. Los datos se quedan en el navegador (`localStorage`).

## Datos de la demo
- Todos son **ficticios**: personas, empresas, direcciones y NIF inventados, nunca de personas o entidades reales.
- Los NIF de la demo tienen una letra de control válida para que pasen la validación, pero los números están inventados.

## ONG de referencia: Singa Camerun
- El nombre y la misión de Singa Camerun se usan **redactados con palabras propias**, sin copiar textos de su web.
- El **NIF, el domicilio, el correo y el teléfono** de la entidad en la demo son **inventados** (correo con dominio `.example`, teléfono de ejemplo).
- **No se copian su logo ni sus fotos**: la demo usa un logo SVG sencillo, propio y con texto alternativo.
- **No aparecen nombres de personas reales** de su web. La persona que firma los certificados es ficticia.
- **Todas las páginas** (zona de la ONG y zona pública) muestran, de forma visible, el aviso: *"Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios."*

## Extras (puntúan si sobra tiempo)
- En los listados, el NIF aparece enmascarado (por ejemplo, `***4567**`). Completo solo en la ficha y en el certificado.
- Se guarda la versión de la política aceptada y la fecha del consentimiento de cada donante.
- La persona donante puede consultar, exportar (JSON) y borrar sus datos, con confirmación antes de borrar.
