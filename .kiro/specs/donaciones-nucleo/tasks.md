# Plan de implementación: núcleo de donaciones con certificado fiscal

Orden: **primero el flujo completo de punta a punta, aunque sea sencillo** (ficha → donar → certificado → panel), y después se pulen validaciones, la zona de gestión, la accesibilidad y la documentación. Las tareas opcionales (wow) van al final y solo se hacen cuando el núcleo funciona. Todo se prueba en localhost.

## Fase A: flujo completo (versión sencilla)

- [x] 1. Preparar el esqueleto del proyecto
  - [x] 1.1 Crear las carpetas `src/css`, `src/js/paginas`, `data`, `tests` y `docs` según `structure.md`
    - _Requisitos: 6.1_
  - [x] 1.2 Crear `src/css/estilos.css` con variables de color, base móvil desde 320 px, `:focus-visible`, botones de 44 × 44 px, `prefers-reduced-motion` y tablas como tarjetas por debajo de 600 px
    - _Requisitos: 7.1, 7.2, 7.5_
  - [x] 1.3 Crear `paginas/comun.js` con `anunciar`, `marcarPaginaActual`, `mostrarErrores` y `pintarCabeceraPublica`, y las dos cabeceras (ONG con menú Inicio, Entidad, Donantes, Donaciones y Panel más el enlace aparte "Ver página pública de donación", y pública con "Donar" y "Acceso de la ONG"), con enlace de salto y pie con enlaces legales y el aviso "Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios."
    - _Requisitos: 2.3, 7.1, 7.3, 7.6, 8.1, 8.6_

- [x] 2. Lógica mínima del flujo, con sus tests (lógica pura)
  - [x] 2.1 `validacion.js`: `normalizarNif`, `tipoDeNif` (DNI, NIE y NIF jurídico con sus reglas de control), `validarNif` según el tipo de persona y `convertirImporteACentimos`
    - _Requisitos: 1.3, 2.2, 3.2, 9.6_
  - [x] 2.2 Tests en `tests/validacion-nif.test.js` (válidos, letra incorrecta, formato erróneo, control con dígito, con letra y con ambos, física frente a jurídica) y de importes en `tests/validacion-datos.test.js`
    - Ejecutar con `node --test tests/`
    - _Requisitos: 1.3, 2.2, 3.2_
  - [x] 2.3 `formato.js`: `formatearEuros`, `formatearFecha`, `formatearMes`, `formatearFormaDePago` y `enmascararNif`, con tests en `tests/formato.test.js`
    - _Requisitos: 3.6, 10.2_
  - [x] 2.4 `certificado.js`: `camposQueFaltan`, `numeroDeCertificado` y `armarCertificado` con las dos menciones literales como constantes, con tests en `tests/certificado.test.js` (contenido completo del artículo 24, número estable, entidad incompleta o no acogida)
    - _Requisitos: 4.1, 4.2, 9.2_
  - [x] 2.5 `resumen.js`: `calcularResumen` (totales, número de donantes y donaciones, donaciones por mes y porcentaje de barra), con tests en `tests/resumen.test.js`
    - _Requisitos: 10.1, 10.2, 10.4, 10.6_
  - [x] 2.6 `almacen.js`: `leerDatos`, `guardarDatos`, `reemplazarDatos`, `borrarTodo` y `siguienteId` con la clave `donaciones.v1`, sin sobrescribir datos ilegibles ni perder lo anterior si el almacenamiento está lleno, con tests en `tests/almacen.test.js` con un `localStorage` simulado
    - _Requisitos: 5.3, 6.1, 6.2, 6.3_
  - [x] 2.7 Artículo 24.3.e: campo obligatorio "Destino de las donaciones" en `entidad.html`, `validarEntidad` y `camposQueFaltan`; el destino sale en el certificado individual y anual (`pagina-certificado.js`) y en la lectura en voz alta; `data/demo.json` con el destino; tests en `certificado.test.js`, `certificado-anual.test.js` y `validacion-datos.test.js`
    - _Requisitos: 1.1, 1.3, 4.1.7, 4.2_

- [x] 3. Datos de demostración
  - [x] 3.1 Crear `data/demo.json` ficticio con Singa Camerun como entidad (nombre y misión con palabras propias; NIF, domicilio, correo y teléfono inventados; logo SVG propio con texto alternativo), acogida a la Ley 49/2002; al menos 5 donantes (físicas y jurídicas) y al menos 10 donaciones en 4 meses o más, con NIF de letra de control válida. Añadir `tests/demo.test.js` con lo que ya se puede validar (NIF, importes y cifras mínimas)
    - _Requisitos: 5.1_
  - [x] 3.2 Crear `index.html` y `paginas/inicio.js`: qué hace la aplicación, el recorrido en cuatro pasos con enlaces, y los botones "Cargar datos de demostración" y "Borrar todos los datos" con confirmación en `<dialog>`
    - _Requisitos: 5.1, 5.2, 5.3, 6.2_

- [x] 4. Recorrido de punta a punta (versión sencilla)
  - [x] 4.1 **Paso 1.** `entidad.html` y `paginas/entidad.js`: formulario con denominación, NIF, domicilio, lugar de expedición, acogida a la Ley 49/2002, firmante, misión, correo y teléfono (sin logo todavía); comprobar NIF y campos obligatorios, guardar, anunciar "Datos de la entidad guardados" y enlazar "Ver página pública de donación"
    - _Requisitos: 1.1, 1.2, 1.4, 1.7_
  - [x] 4.2 **Paso 2.** `donar.html` y `paginas/donar.js`: pinta denominación, misión y contacto de la ficha, muestra el aviso de pago simulado y un formulario único (donante, importe y forma de pago) con botones de importe rápido 20, 35, 50 y 100 euros u otra cantidad (`aria-pressed`), crea o reutiliza el donante por NIF, guarda la donación con la fecha de hoy y lleva al certificado
    - _Requisitos: 8.5, 9.1, 9.3, 9.4, 9.7, 9.9, 9.10, 9.11_
  - [x] 4.3 **Paso 3.** `certificado.html` y `paginas/pagina-certificado.js`: leer `?donacion=<id>&origen=...`, pintar el certificado con `armarCertificado` y `textContent`, botón "Imprimir o guardar como PDF" (`window.print()`) y enlace de vuelta
    - _Requisitos: 4.1, 4.4, 4.6_
  - [x] 4.4 **Paso 4.** `panel.html` y `paginas/panel.js`: tarjetas con total recaudado, número de donantes y de donaciones, y la tabla de donaciones por mes (las barras llegan en la tarea 8)
    - _Requisitos: 10.1, 10.2, 10.3_
  - [x] 4.5 Punto de control: con `python -m http.server 8000`, cargar la demo y recorrer ficha → `donar.html` → certificado → panel; ejecutar `node --test tests/` y corregir lo que falle
    - _Requisitos: 4.6, 9.9, 10.1_

## Fase B: pulir validaciones, zona de gestión, accesibilidad y extras del núcleo

- [x] 5. Validación completa (lógica pura)
  - [x] 5.1 `validarFecha`, `validarCodigoPostal`, `validarCorreo` y `validarTelefono`
    - _Requisitos: 1.3, 2.3, 3.3_
  - [x] 5.2 `validarLogo` (PNG, JPEG o WebP, hasta 200 KB, texto alternativo obligatorio) y `validarEntidad` completa (incluye misión de hasta 500 caracteres, correo, teléfono y logo)
    - _Requisitos: 1.3, 1.6_
  - [x] 5.3 `validarDonante` (campos obligatorios, NIF, código postal, consentimiento y NIF repetido) y `validarDonacion`
    - _Requisitos: 2.3, 2.4, 2.5, 3.1, 3.2, 3.3_
  - [x] 5.4 `validarDonativoPublico`: formas de pago públicas, donante existente con el mismo nombre (se reutiliza) o con otro nombre (error sin datos guardados)
    - _Requisitos: 9.3, 9.5, 9.6, 9.7, 9.8_
  - [x] 5.5 `validarDatosImportados` (reutiliza los validadores)
    - _Requisitos: 5.4_
  - [x] 5.6 Tests en `tests/validacion-datos.test.js` (fechas, código postal, correo, teléfono, logo y los tres validadores), `tests/donativo-publico.test.js` y `tests/demo.test.js` (la demo pasa la validación y un fichero con un dato erróneo se rechaza entero)
    - _Requisitos: 1.3, 1.6, 2.3, 2.4, 2.5, 3.2, 3.3, 5.1, 5.4, 9.5, 9.6, 9.7, 9.8_

- [x] 6. Ficha de la entidad completa
  - [x] 6.1 Añadir a `entidad.html` el logo: subida de imagen leída como `data:`, vista previa, texto alternativo obligatorio, límite de 200 KB y botón "Quitar logo"
    - _Requisitos: 1.6, 7.4_
  - [x] 6.2 Usar `validarEntidad` con error junto a cada campo, resumen con foco y aviso visible cuando la entidad no está acogida a la Ley 49/2002; avisar si el almacenamiento está lleno
    - _Requisitos: 1.3, 1.5, 6.3, 7.3_
  - [x] 6.3 Mostrar el logo en la cabecera pública y en `donar.html`, con su texto alternativo
    - _Requisitos: 7.4, 9.1_

- [x] 7. Página de donación completa
  - [x] 7.1 Completar el formulario de `donar.html`: dirección, código postal, municipio y provincia, fecha de hoy visible y no editable, y validación con `validarDonativoPublico`, con errores junto a cada campo
    - _Requisitos: 9.3, 9.6, 7.3_
  - [x] 7.2 Añadir la información básica de protección de datos y la casilla de consentimiento sin marcar, con error accesible; guardar fecha y versión de la política
    - _Requisitos: 8.3, 9.5, 9.9_
  - [x] 7.3 Mostrar el aviso "Esta entidad todavía no puede recibir donaciones" en lugar del formulario cuando falte la ficha o algún campo del certificado, o la entidad no esté acogida a la Ley 49/2002
    - _Requisitos: 9.2_
  - [x] 7.4 Revisar el aviso de pago simulado junto al botón y que no exista ningún campo bancario
    - _Requisitos: 8.5, 9.4_

- [x] 8. Panel completo
  - [x] 8.1 Añadir al panel las barras solo con CSS (`width: var(--ancho)`, `aria-hidden="true"`), el mensaje cuando no hay donaciones y la tabla con `<caption>` que pasa a tarjetas por debajo de 600 px
    - _Requisitos: 10.2, 10.3, 10.4, 10.5_

- [x] 9. Zona de gestión: donantes y donaciones
  - [x] 9.1 Crear `donantes.html` y `paginas/donantes.js`: formulario de alta con tipo de persona (cambia las etiquetas y el NIF aceptado), validación y guardado
    - _Requisitos: 2.1, 2.2, 2.3, 2.6_
  - [x] 9.2 Añadir información básica de protección de datos y casilla de consentimiento sin marcar, con error accesible; guardar fecha y versión de la política
    - _Requisitos: 2.5, 8.3, 8.4_
  - [x] 9.3 Rechazar NIF repetido, mostrar el listado (tabla que pasa a tarjetas en móvil) y permitir editar con las mismas validaciones
    - _Requisitos: 2.4, 2.7, 7.5_
  - [x] 9.4 Crear `donaciones.html` y `paginas/donaciones.js`: aviso con enlace al alta de donantes si no hay ninguno; si hay, formulario (donante, fecha, importe, forma de pago) con validación y guardado en céntimos
    - _Requisitos: 3.1, 3.2, 3.3, 3.4, 3.5_
  - [x] 9.5 Listado de la más reciente a la más antigua con fecha dd/mm/aaaa, donante, importe en euros, forma de pago y enlace "Ver certificado"; incluye las donaciones hechas desde `donar.html`
    - _Requisitos: 3.6, 7.5, 9.10_

- [x] 10. Certificado y páginas legales completos
  - [x] 10.1 En `certificado.html`: mensaje con enlace si la donación no existe, y bloqueo con enlace a la ficha si la entidad está incompleta o no acogida; título "Certificado de donativo" y espacio de firma
    - _Requisitos: 4.1, 4.2, 4.3_
  - [x] 10.2 Hoja `@media print` (A4, negro sobre blanco, sin menús, pie ni botones) y comprobación en 320 px sin desplazamiento horizontal
    - _Requisitos: 4.4, 4.5_
  - [x] 10.3 Crear `aviso-legal.html` y `privacidad.html` con el texto orientativo, la mención al pago simulado y la cabecera pública
    - _Requisitos: 7.6, 8.1, 8.2_

- [ ] 11. Revisión final y documentación
  - [ ] 11.1 Ejecutar `node --test tests/` y corregir lo que falle
    - _Requisitos: todos los de lógica_
  - [ ] 11.2 Recorrer cada página con teclado, a 320 px, al 200 % de zoom y con la vista previa de impresión; comprobar la separación entre la zona de la ONG y la pública; anotar el resultado en `docs/accesibilidad-responsive.md`
    - _Requisitos: 4.4, 4.5, 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 10.5_
  - [ ] 11.3 Comprobar el pie con los enlaces legales en todas las páginas y la información básica con la casilla sin marcar en `donantes.html` y `donar.html`
    - _Requisitos: 8.1, 8.2, 8.3, 8.4, 8.5_
  - [x] 11.4 Escribir `README.md` en la raíz del repositorio con instrucciones de arranque (`python -m http.server 8000`, `http://localhost:8000/src/`), el recorrido en cuatro pasos, tests, enlace a la lista de comprobación y la lista de comprobación de accesibilidad y responsive
    - _Requisitos: 7.1–7.6, 8.1–8.5_
  - [x] 11.5 Escribir el guion del pitch de 3 minutos en `docs/pitch.md` siguiendo el recorrido (la ONG, la persona donante, el certificado y el panel)
    - _Requisitos: ninguno (entregable del reto)_

## Tareas opcionales (detalles wow, solo con el núcleo terminado)

- [x]* 12. Certificado con diseño profesional (marco, logo, tipografía y número destacado) listo para imprimir o guardar como PDF
  - _Requisitos: 4.1, 4.4_
- [x]* 13. Botón "Leer certificado en voz alta" con `speechSynthesis` y botón de parar, oculto si el navegador no lo soporta
  - _Requisitos: 4.1, 7.1_
- [x]* 14. Interruptor de alto contraste con la preferencia guardada
  - _Requisitos: 7.2_
- [ ]* 15. Simulador sencillo de la deducción del IRPF (función pura con test)
  - _Requisitos: 3.5_
