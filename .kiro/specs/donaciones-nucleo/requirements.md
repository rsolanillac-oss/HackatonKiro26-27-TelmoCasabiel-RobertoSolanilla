# Documento de requisitos: núcleo de donaciones con certificado fiscal

## Introducción

Aplicación web, en local, para que una ONG acogida al régimen fiscal de la Ley 49/2002 se dé a conocer, reciba donaciones en dinero y emita, para cada una, un certificado imprimible con el contenido que exige el artículo 24 de esa ley, de modo que la persona donante pueda deducírsela.

Tiene dos protagonistas: **la ONG**, que gestiona las donaciones, y **la persona donante**, que dona desde una página pública y descarga su certificado. El núcleo cubre el recorrido completo en cuatro pasos:

1. La ONG se da a conocer: su ficha (con logo, misión y contacto) genera la página pública de donación.
2. La persona se registra y dona en un solo formulario. El pago es simulado.
3. La persona ve su certificado en pantalla y lo imprime o lo guarda como PDF.
4. La ONG ve su impacto en un panel: total recaudado, donantes, donaciones y donaciones por mes.

Esta spec cubre solo el **núcleo obligatorio** del reto, más los requisitos transversales de accesibilidad, diseño responsive y protección de datos. Las mejoras (certificado anual, donaciones periódicas) y el desafío (simulador del IRPF, modelo 182) irán en specs aparte. Todo funciona en localhost, con los datos en el navegador y sin servicios externos.

## Glosario

- **Sistema**: la aplicación web de gestión de donaciones.
- **Usuario**: persona de la ONG que maneja la zona de gestión.
- **Entidad**: la ONG que recibe las donaciones y emite los certificados. Solo hay una.
- **Donante**: persona física o jurídica que hace una donación, ya sea registrada por el Usuario o por ella misma en la página de donación.
- **Donación**: entrega de dinero de un Donante a la Entidad en una fecha, por un importe y con una forma de pago.
- **Certificado**: documento que acredita una Donación según el artículo 24 de la Ley 49/2002.
- **Zona de la ONG**: las páginas de gestión (Inicio, Entidad, Donantes, Donaciones y Panel).
- **Zona pública**: las páginas que ve la persona donante (página de donación, certificado y páginas legales).
- **Página de donación**: `donar.html`, generada con los datos de la ficha de la Entidad.
- **Pago simulado**: la Donación se registra sin cobrar nada y sin pedir ni guardar datos bancarios.
- **Panel**: la página de la Zona de la ONG con totales y donaciones por mes.
- **NIF válido**: un identificador que, tras pasarlo a mayúsculas y quitarle espacios y guiones, cumple una de estas reglas:
  - **DNI**: 8 dígitos y una letra. La letra es `TRWAGMYFPDXBNJZSQVHLCKE[número mod 23]`.
  - **NIE**: X, Y o Z, 7 dígitos y una letra. Se sustituye X=0, Y=1, Z=2 y se aplica la regla del DNI.
  - **NIF de persona jurídica**: una letra de tipo (A B C D E F G H J N P Q R S U V W), 7 dígitos y un carácter de control. Para calcularlo:
    1. Se suman los dígitos en posición par (2.ª, 4.ª y 6.ª).
    2. Cada dígito en posición impar (1.ª, 3.ª, 5.ª y 7.ª) se multiplica por 2 y se suman las cifras del resultado.
    3. Se suman ambas cantidades; el control es `(10 − (suma mod 10)) mod 10`.
    4. Con las letras de tipo P, Q, R, S, N y W, el carácter es la letra `JABCDEFGHI[control]`. Con A, B, E y H, es el dígito. Con el resto, vale cualquiera de los dos.

## Requisitos

### Requisito 1: ficha de la entidad (la ONG se da a conocer)

**Historia de usuario:** Como responsable de la ONG, quiero registrar los datos de mi entidad, con su logo, su misión y su contacto, para que aparezcan en los certificados y en la página donde la gente puede donar.

#### Criterios de aceptación

1. CUANDO el Usuario abra la ficha de la entidad, EL Sistema DEBERÁ mostrar un formulario con: denominación, NIF, domicilio fiscal, lugar de expedición de los certificados (municipio desde el que se emiten), si está acogida al régimen fiscal de la Ley 49/2002 (sí/no), nombre y cargo de la persona que firma los certificados, misión (texto breve), destino de las donaciones (texto obligatorio, artículo 24.3.e de la Ley 49/2002), correo y teléfono de contacto de la Entidad, y logo (opcional).
2. CUANDO el Usuario guarde la ficha con todos los campos obligatorios rellenos y un NIF válido de persona jurídica, EL Sistema DEBERÁ guardarla y anunciar "Datos de la entidad guardados" en una zona `role="status"`.
3. SI el NIF no es válido, falta algún campo obligatorio, el correo no tiene formato válido, el teléfono no es un número español de 9 dígitos (se admiten espacios y el prefijo +34) o la misión supera los 500 caracteres, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ mostrar el error de cada campo junto a él.
4. CUANDO ya exista una ficha guardada, EL Sistema DEBERÁ mostrarla rellena para poder editarla. Solo existe una Entidad.
5. MIENTRAS la Entidad no esté acogida a la Ley 49/2002, EL Sistema DEBERÁ mostrar un aviso visible de que no puede emitir certificados con derecho a deducción.
6. CUANDO el Usuario suba un logo, EL Sistema DEBERÁ aceptar solo imágenes PNG, JPEG, WebP o SVG de hasta 200 KB, mostrar una vista previa, exigir un texto alternativo que lo describa y permitir quitarlo. SI el fichero no cumple, ENTONCES EL Sistema NO DEBERÁ guardarlo y DEBERÁ explicar el motivo. El logo se guarda en el navegador junto con el resto de la ficha.
7. CUANDO la ficha se guarde, EL Sistema DEBERÁ ofrecer un enlace "Ver página pública de donación" que lleve a la página de donación generada con esos datos.

### Requisito 2: alta de donantes

**Historia de usuario:** Como Usuario, quiero dar de alta a las personas y empresas que donan, para poder asociarles sus donaciones y certificados.

#### Criterios de aceptación

1. CUANDO el Usuario dé de alta un Donante, EL Sistema DEBERÁ pedir el tipo (persona física o persona jurídica), nombre y apellidos o razón social, NIF y domicilio fiscal (dirección, código postal, municipio y provincia).
2. CUANDO el tipo sea persona física, EL Sistema DEBERÁ pedir nombre y apellidos y aceptar solo DNI o NIE. CUANDO sea persona jurídica, DEBERÁ pedir la razón social y aceptar solo NIF de persona jurídica.
3. SI el NIF no es válido, el código postal no tiene 5 dígitos o falta un campo obligatorio, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ mostrar el error junto a cada campo afectado.
4. SI ya existe un Donante con el mismo NIF, ENTONCES EL Sistema NO DEBERÁ crear otro y DEBERÁ indicarlo.
5. SI la casilla de consentimiento no está marcada, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ mostrar el error junto a la casilla.
6. CUANDO el alta sea correcta, EL Sistema DEBERÁ guardar el Donante, anunciarlo en una zona `role="status"` y mostrarlo en el listado de donantes.
7. CUANDO el Usuario elija editar un Donante, EL Sistema DEBERÁ mostrar sus datos en el formulario y aplicar las mismas validaciones al guardar.

### Requisito 3: registro de donaciones en dinero (por la ONG)

**Historia de usuario:** Como Usuario, quiero registrar a mano cada donación en dinero que recibe la entidad (por ejemplo, una transferencia), para tener constancia de ella y poder certificarla.

#### Criterios de aceptación

1. CUANDO el Usuario registre una Donación, EL Sistema DEBERÁ pedir: Donante (elegido de los existentes), fecha, importe en euros y forma de pago (transferencia, domiciliación bancaria, tarjeta, Bizum o efectivo).
2. SI el importe no es mayor que 0 o tiene más de 2 decimales, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ explicar el formato esperado. Se aceptan la coma y el punto como separador decimal.
3. SI la fecha no es válida o es posterior al día de hoy, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ indicarlo.
4. MIENTRAS no exista ningún Donante, EL Sistema DEBERÁ mostrar un aviso con un enlace al alta de donantes en lugar del formulario.
5. CUANDO la Donación se guarde, EL Sistema DEBERÁ guardar el importe en céntimos (entero) y mostrarla en el listado.
6. EL Sistema DEBERÁ mostrar el listado de donaciones de la más reciente a la más antigua, con fecha (dd/mm/aaaa), Donante, importe en formato español (1.234,56 €), forma de pago y un enlace "Ver certificado" para cada una. Aquí aparecen también las donaciones hechas desde la página de donación.

### Requisito 4: certificado individual de una donación

**Historia de usuario:** Como persona donante o como Usuario, quiero ver, imprimir y guardar como PDF el certificado de una donación, para que la persona donante pueda deducírsela.

#### Criterios de aceptación

1. CUANDO se abra el certificado de una Donación, EL Sistema DEBERÁ mostrar un documento titulado "Certificado de donativo" con:
   1. denominación, NIF y domicilio fiscal de la Entidad;
   2. nombre y apellidos o razón social, NIF y domicilio fiscal del Donante;
   3. la mención expresa: "La entidad está incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo";
   4. la fecha, el importe de la Donación y la forma de pago, con la indicación expresa de que se trata de una donación dineraria;
   5. la mención expresa: "La donación tiene carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones";
   6. un número de certificado único y estable (la misma Donación siempre tiene el mismo número), el lugar y la fecha de emisión, y el nombre y cargo de la persona firmante con un espacio para la firma;
   7. el destino que la Entidad dará a lo donado en el cumplimiento de su finalidad específica (artículo 24.3.e de la Ley 49/2002), tomado del campo "Destino de las donaciones" de la ficha. El certificado anual y la lectura en voz alta lo incluyen también.
2. SI la Entidad no está acogida a la Ley 49/2002 o le falta alguno de los campos obligatorios del certificado (denominación, NIF, domicilio fiscal, lugar de expedición, nombre y cargo del firmante, destino de las donaciones), ENTONCES EL Sistema NO DEBERÁ mostrar el certificado y DEBERÁ indicar qué campo falta, con un enlace a la ficha de la entidad.
3. SI la Donación indicada no existe, ENTONCES EL Sistema DEBERÁ mostrar un mensaje claro con un enlace al listado de donaciones.
4. CUANDO se pulse "Imprimir o guardar como PDF", EL Sistema DEBERÁ abrir el diálogo de impresión del navegador, desde el que también se guarda como PDF. La versión impresa ocupará una página A4, en negro sobre blanco y sin menús, pie ni botones.
5. EL Sistema DEBERÁ mostrar el certificado legible en móvil (desde 320 px) sin desplazamiento horizontal.
6. CUANDO la persona donante acabe de donar desde la página de donación, EL Sistema DEBERÁ mostrarle su certificado en pantalla, con el botón del criterio 4 y un enlace para volver a la página de donación.

### Requisito 5: datos de demostración

**Historia de usuario:** Como persona que presenta la demo, quiero cargar datos ficticios con un clic, para enseñar la aplicación con datos realistas sin usar datos reales.

#### Criterios de aceptación

1. CUANDO el Usuario pulse "Cargar datos de demostración", EL Sistema DEBERÁ cargar desde `data/demo.json` una Entidad acogida a la Ley 49/2002 (con logo y su texto alternativo, misión y contacto), al menos 5 Donantes (personas físicas y jurídicas) y al menos 10 Donaciones repartidas en al menos 4 meses distintos, todos ficticios y con NIF válidos. La Entidad de la demo es Singa Camerun, con su nombre y su misión redactada con palabras propias y con NIF, domicilio, correo y teléfono inventados. El logo es un SVG sencillo propio, y no se usan logos, fotos ni nombres de personas reales de su web.
2. SI ya hay datos guardados, ENTONCES EL Sistema DEBERÁ pedir confirmación antes de sustituirlos.
3. CUANDO el Usuario pulse "Borrar todos los datos" y lo confirme, EL Sistema DEBERÁ eliminar todos los datos guardados.
4. EL Sistema DEBERÁ validar los datos importados con las mismas reglas que los formularios (incluidos el logo, el correo y el teléfono) y rechazar el fichero entero si alguno no es válido.

### Requisito 6: persistencia de los datos

**Historia de usuario:** Como Usuario, quiero que los datos se conserven al cerrar o recargar la página, para no tener que introducirlos de nuevo.

#### Criterios de aceptación

1. CUANDO se guarde cualquier dato (también desde la página de donación), EL Sistema DEBERÁ conservarlo en el navegador (`localStorage`) tras recargar la página o cerrar el navegador.
2. SI los datos guardados no se pueden leer (formato dañado o almacenamiento no disponible), ENTONCES EL Sistema DEBERÁ avisar y NO DEBERÁ sobrescribirlos sin confirmación del Usuario.
3. SI no cabe más información en el almacenamiento del navegador, ENTONCES EL Sistema DEBERÁ avisar con un mensaje claro y conservar los datos anteriores.

### Requisito 7: accesibilidad y diseño responsive

**Historia de usuario:** Como persona con discapacidad o que usa el móvil, quiero poder usar toda la aplicación, para gestionar o hacer donaciones sin barreras.

#### Criterios de aceptación

1. EL Sistema DEBERÁ poder usarse por completo solo con el teclado, con el foco siempre visible y un enlace "Saltar al contenido principal".
2. EL Sistema DEBERÁ tener un contraste de al menos 4,5:1 en el texto normal y 3:1 en los componentes de la interfaz y el indicador de foco.
3. EL Sistema DEBERÁ asociar cada campo de formulario a una etiqueta visible y comunicar los errores con texto, no solo con color.
4. EL Sistema DEBERÁ dar texto alternativo a todas las imágenes (incluido el logo de la Entidad), un solo `<h1>` por página, encabezados sin saltos de nivel y `lang="es"`.
5. EL Sistema DEBERÁ verse correctamente desde 320 px de ancho hasta el escritorio sin desplazamiento horizontal, con botones y enlaces de al menos 44 × 44 px.
6. EL Sistema DEBERÁ separar con claridad las dos zonas:
   1. En las páginas de la Zona de la ONG, la misma navegación (Inicio, Entidad, Donantes, Donaciones y Panel), con la página actual marcada con `aria-current="page"`, y aparte un enlace "Ver página pública de donación".
   2. En las páginas de la Zona pública, una cabecera con el logo y la denominación de la Entidad y solo los enlaces "Donar" y "Acceso de la ONG", sin enlaces de gestión.

### Requisito 8: protección de datos

**Historia de usuario:** Como persona donante, quiero saber qué se hace con mis datos y dar mi consentimiento, para confiar en la entidad.

#### Criterios de aceptación

1. EL Sistema DEBERÁ mostrar enlaces a "Aviso legal" y "Política de privacidad" en el pie de todas las páginas.
2. EL Sistema DEBERÁ mostrar en las páginas legales que su texto es un borrador orientativo.
3. CUANDO se muestre un formulario con datos personales (alta de donantes y página de donación), EL Sistema DEBERÁ incluir la información básica de protección de datos (responsable, finalidad, legitimación, destinatarios y derechos) y una casilla de consentimiento sin marcar.
4. EL Sistema DEBERÁ pedir solo los datos necesarios para el certificado y NO DEBERÁ cargar recursos ni enviar datos a servidores de terceros.
5. EL Sistema NO DEBERÁ pedir ni guardar números de tarjeta, IBAN ni otros datos bancarios en ningún formulario.
6. EL Sistema DEBERÁ mostrar en todas las páginas, de forma visible, el aviso "Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios."

### Requisito 9: página pública de donación (la persona se registra y dona)

**Historia de usuario:** Como persona donante, quiero conocer a la entidad y donar en un solo formulario, sin cuentas ni pasos de más, para obtener mi certificado al momento.

#### Criterios de aceptación

1. CUANDO una persona abra la página de donación, EL Sistema DEBERÁ generarla con los datos de la ficha: logo con su texto alternativo (si lo hay), denominación, misión y contacto (correo y teléfono como enlaces).
2. SI la Entidad no tiene ficha, no está acogida a la Ley 49/2002 o le falta algún campo obligatorio del certificado, ENTONCES EL Sistema NO DEBERÁ mostrar el formulario y DEBERÁ indicar que la entidad todavía no puede recibir donaciones, con el enlace "Acceso de la ONG".
3. EL Sistema DEBERÁ ofrecer un único formulario con: tipo de persona, nombre y apellidos o razón social, NIF, domicilio fiscal (dirección, código postal, municipio y provincia), importe en euros y forma de pago (transferencia, tarjeta o Bizum). La fecha de la Donación es la de hoy, se muestra y no se puede cambiar.
4. EL Sistema DEBERÁ mostrar, junto al botón de donar, un aviso visible de que el pago es simulado: no se cobra nada y no se piden ni se guardan datos de tarjeta, IBAN ni otros datos bancarios. El formulario no tendrá ningún campo para esos datos.
5. EL Sistema DEBERÁ mostrar encima del botón la información básica de protección de datos y la casilla de consentimiento sin marcar. SI no está marcada, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ mostrar el error junto a la casilla.
6. SI algún dato no es válido (NIF según el tipo de persona, código postal, importe, campo obligatorio), ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ mostrar el error junto a cada campo afectado, con las mismas reglas de los requisitos 2.2, 2.3 y 3.2.
7. SI ya existe un Donante con ese NIF y el mismo nombre (sin distinguir mayúsculas ni espacios sobrantes), ENTONCES EL Sistema DEBERÁ reutilizar ese Donante, sin crear otro y sin modificar sus datos guardados.
8. SI ya existe un Donante con ese NIF pero con otro nombre, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ pedir que se revisen los datos o se contacte con la Entidad, sin mostrar los datos que ya hay guardados.
9. CUANDO los datos sean correctos, EL Sistema DEBERÁ guardar el Donante (si es nuevo, con la fecha y la versión de la política aceptada) y la Donación, con el importe en céntimos, y llevar a la persona a su certificado (requisito 4.6).
10. LAS donaciones hechas desde la página de donación DEBERÁN aparecer en el listado de donaciones y en el Panel.
11. EL Sistema DEBERÁ ofrecer en la página de donación botones de importe rápido de 20, 35, 50 y 100 euros, además de la opción "Otra cantidad" con el campo de importe. Los botones serán `<button>` accesibles de al menos 44 × 44 px, el elegido se marcará con `aria-pressed="true"` (y no solo con el color) y al elegir uno el importe se rellena en el campo, que sigue validándose con las reglas de 3.2.

### Requisito 10: panel de la ONG (la ONG ve su impacto)

**Historia de usuario:** Como responsable de la ONG, quiero ver de un vistazo cuánto hemos recaudado y cuándo, para conocer nuestro impacto y poder contarlo.

#### Criterios de aceptación

1. CUANDO el Usuario abra el Panel, EL Sistema DEBERÁ mostrar el total recaudado (formato español, en euros), el número de donantes y el número de donaciones.
2. EL Sistema DEBERÁ mostrar las donaciones por mes (número e importe) del más antiguo al más reciente, hasta un máximo de los últimos 12 meses con donaciones, con un gráfico de barras hecho solo con CSS. La longitud de cada barra es proporcional al importe del mes y la del mes mayor ocupa todo el ancho.
3. EL Sistema DEBERÁ mostrar junto al gráfico una tabla equivalente y visible, con `<caption>`, que contenga mes, número de donaciones e importe. Las barras serán decorativas para los lectores de pantalla (`aria-hidden="true"`) y no serán la única forma de dar el dato.
4. MIENTRAS no haya donaciones, EL Sistema DEBERÁ mostrar los totales a cero y un mensaje con enlaces para registrar una donación o cargar los datos de demostración, en lugar del gráfico.
5. EL Sistema DEBERÁ mostrar el Panel sin desplazamiento horizontal desde 320 px, con la tabla en forma de tarjetas por debajo de 600 px.
6. EL Sistema DEBERÁ calcular todos los totales con los importes en céntimos (enteros) y escribirlos en euros solo al mostrarlos.
