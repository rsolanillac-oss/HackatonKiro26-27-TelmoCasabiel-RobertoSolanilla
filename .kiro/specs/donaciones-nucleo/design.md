# Documento de diseño: núcleo de donaciones con certificado fiscal

## Vision general

Aplicación web estática (HTML, CSS y JavaScript con módulos ES, sin dependencias) para que una ONG registre su ficha (con logo, misión y contacto), reciba donaciones desde una página pública o a mano, emita el certificado imprimible del artículo 24 de la Ley 49/2002 y vea su impacto en un panel. Todo se guarda en `localStorage`; no hay servidor, cuentas ni servicios externos, y todo funciona en localhost.

### Recorrido de punta a punta

```mermaid
flowchart LR
    E["1. entidad.html<br/>ficha: logo, misión, contacto"] --> D["2. donar.html<br/>registro + donación (pago simulado)"]
    D --> C["3. certificado.html?donacion=id<br/>ver, imprimir o guardar PDF"]
    C --> P["4. panel.html<br/>totales y donaciones por mes"]
    D -. "guarda donante y donación" .-> S[("localStorage<br/>donaciones.v1")]
    E -. "genera la página con la ficha" .-> D
    S -. "lee" .-> P
```

Decisiones principales:

| Decisión | Motivo | Requisitos |
|---|---|---|
| Una página HTML por pantalla, sin SPA | Cada pantalla tiene su `<title>`, su `<h1>` y una navegación que no exige gestionar el foco a mano | 7.1, 7.4, 7.6 |
| Dos zonas con cabecera distinta (ONG y pública) | La persona donante no ve enlaces de gestión. La separación es de navegación, no de seguridad: el prototipo no tiene cuentas | 7.6, 9.1 |
| `donar.html` se genera leyendo la ficha, sin contenido fijo | La ONG se da a conocer con sus propios datos | 1.7, 9.1, 9.2 |
| Donante y donación en un solo formulario público | Menos pasos para la persona; si el NIF ya existe se reutiliza el donante | 9.3, 9.7–9.9 |
| Pago simulado: ni campos ni datos bancarios | Evita tratar datos sensibles en un prototipo | 8.5, 9.4 |
| Logo como imagen `data:` dentro del JSON, máximo 200 KB, solo PNG, JPEG, WebP o SVG | Sin servidor ni ficheros externos. El SVG se admite porque el logo de la demo es un SVG propio; se muestra siempre con `<img>`, donde el navegador no ejecuta scripts | 1.6, 6.3 |
| Lógica pura separada del DOM | Se prueba con `node --test` sin navegador | 1.3, 2.2–2.4, 3.2–3.3, 4.1, 4.2, 9.6–9.8, 10.1–10.6 |
| Importes en céntimos (enteros) | Evita errores de redondeo, también en el panel | 3.5, 10.6 |
| Barras del panel solo con CSS y tabla visible equivalente | Sin librerías de gráficos y sin depender del color o de la barra | 10.2, 10.3 |
| PDF con `window.print()` y `@media print` | "Guardar como PDF" del navegador, sin librerías | 4.4 |
| Validación propia con el HTML nativo como apoyo | El HTML no comprueba la letra del NIF ni las fechas futuras | 1.3, 2.3, 3.2, 3.3 |
| Un solo `localStorage` con clave `donaciones.v1` | Un único punto de lectura y escritura | 6.1–6.3 |

## Arquitectura

```mermaid
flowchart LR
    HTML["src/*.html"] --> P["js/paginas/*.js<br/>(eventos y DOM)"]
    P --> V["validacion.js"]
    P --> F["formato.js"]
    P --> C["certificado.js"]
    P --> R["resumen.js"]
    P --> A["almacen.js"]
    C --> F
    R --> F
    A --> LS[("localStorage<br/>donaciones.v1")]
    P --> D["data/demo.json"]
```

Reglas de dependencia (de `structure.md`):
- `paginas/*` usa los módulos de lógica; los módulos de lógica nunca importan de `paginas/` y no tocan el DOM.
- Solo `almacen.js` accede a `localStorage`.
- `validacion.js` y `formato.js` no dependen de nada. `certificado.js` y `resumen.js` solo usan `formato.js`.

Estructura de ficheros: la definida en `structure.md`. `js/paginas/comun.js` reúne las funciones de DOM compartidas por varias páginas (mostrar errores, anunciar estados, marcar la página actual, aviso de datos ilegibles y cabecera pública). La cabecera de la ONG, el pie y la navegación se escriben igual en cada HTML (sin JavaScript), así funcionan aunque falle un módulo. En la cabecera pública, el texto fijo "Gestor de donaciones" se sustituye con JavaScript por el logo y la denominación de la ficha.

### Zonas y navegación

| Zona | Páginas | Cabecera |
|---|---|---|
| ONG | `index`, `entidad`, `donantes`, `donaciones`, `panel` | `nav` con Inicio, Entidad, Donantes, Donaciones y Panel (página actual con `aria-current="page"`). Aparte y con otro estilo, el enlace "Ver página pública de donación" |
| Pública | `donar`, `certificado`, `aviso-legal`, `privacidad` | Logo y denominación de la Entidad, y los enlaces "Donar" y "Acceso de la ONG". Sin enlaces de gestión |

`certificado.html` es público porque lo abre la persona donante. Para volver, la página lee el parámetro `origen`: con `origen=donar` ofrece "Volver a la página de donación", y sin él ofrece "Volver a las donaciones". Es un enlace dentro de `main`, no un cambio de cabecera.

## Componentes e interfaces

### `validacion.js` (lógica pura)

Cada función de validación devuelve un texto de error, o `""` si el valor es correcto.

| Función | Qué hace | Requisitos |
|---|---|---|
| `normalizarNif(texto)` | Mayúsculas, sin espacios ni guiones | glosario |
| `tipoDeNif(texto)` | Devuelve `"dni"`, `"nie"`, `"juridica"` o `""` si no es válido | glosario, 2.2 |
| `validarNif(texto, tipoPersona)` | Persona física: solo DNI o NIE. Jurídica: solo NIF de persona jurídica | 1.3, 2.2, 2.3 |
| `convertirImporteACentimos(texto)` | Acepta coma o punto; devuelve `{ centimos }` o `{ error }`; rechaza ≤ 0 y más de 2 decimales | 3.2, 9.6 |
| `validarFecha(texto, hoy)` | Formato `AAAA-MM-DD` real y no posterior a `hoy` | 3.3 |
| `validarCodigoPostal(texto)` | Exactamente 5 dígitos | 2.3, 9.6 |
| `validarCorreo(texto)` | Una sola `@`, texto a cada lado y un punto en el dominio, sin espacios | 1.3 |
| `validarTelefono(texto)` | 9 dígitos que empiezan por 6, 7, 8 o 9, tras quitar espacios y el prefijo `+34` | 1.3 |
| `validarLogo(tipo, tamanoBytes, textoAlternativo)` | Tipo `image/png`, `image/jpeg`, `image/webp` o `image/svg+xml`, tamaño ≤ 200 KB y texto alternativo no vacío | 1.6 |
| `validarEntidad(entidad)` | Devuelve `{ campo: error }` solo con los campos erróneos. Incluye misión (≤ 500 caracteres), correo, teléfono y, si hay logo, que sea un `data:image/...;base64,` válido con su texto alternativo | 1.3, 1.6 |
| `validarDonante(donante, otrosDonantes)` | Campos obligatorios, NIF, código postal, consentimiento y NIF repetido | 2.2–2.5 |
| `validarDonacion(donacion, donantes, hoy)` | Donante existente, fecha, importe y forma de pago | 3.1–3.3 |
| `validarDonativoPublico(formulario, donantes)` | Usa las funciones anteriores para el formulario de `donar.html`. Solo admite las formas de pago públicas. Devuelve `{ errores, donanteExistente }`: si el NIF existe con el mismo nombre, `donanteExistente` trae ese donante y no se valida de nuevo su domicilio. Si el nombre es otro, devuelve un error en el campo NIF que no revela los datos guardados | 9.3, 9.5–9.8 |
| `validarDatosImportados(datos)` | Aplica las funciones anteriores a todo el fichero; devuelve la lista de errores | 5.4 |

`FORMAS_DE_PAGO` (cinco, para la ONG) y `FORMAS_DE_PAGO_PUBLICAS` (transferencia, tarjeta y Bizum) son dos constantes de este módulo. La comparación de nombres del requisito 9.7 es una función privada que pasa a minúsculas y quita espacios sobrantes.

El cálculo de las letras de control (DNI, NIE y NIF de persona jurídica) está en funciones pequeñas privadas, con las fórmulas del glosario de `requirements.md`.

### `formato.js` (lógica pura)

| Función | Resultado | Requisitos |
|---|---|---|
| `formatearEuros(centimos)` | `"1.234,56 €"` con `Intl.NumberFormat('es-ES', ...)` | 3.6, 10.1 |
| `formatearFecha(aaaaMmDd)` | `"dd/mm/aaaa"` | 3.6 |
| `formatearMes(aaaaMm)` | `"noviembre de 2026"` con `Intl.DateTimeFormat('es-ES', ...)` | 10.2, 10.3 |
| `enmascararNif(nif)` | `"***4567**"` (solo en listados, extra) | extras de `proteccion-datos.md` |
| `formatearFormaDePago(clave)` | Texto legible de la forma de pago | 3.1, 3.6 |

### `certificado.js` (lógica pura)

| Función | Qué hace | Requisitos |
|---|---|---|
| `camposQueFaltan(entidad)` | Lista de campos de la entidad que faltan para el certificado (incluido el destino de las donaciones) y comprueba que esté acogida a la Ley 49/2002. La página de donación la usa también para decidir si muestra el formulario | 4.2, 9.2 |
| `numeroDeCertificado(donacion)` | `AAAA-NNNN` a partir del año de la donación y su id; estable | 4.1.6 |
| `armarCertificado(entidad, donante, donacion, hoy)` | Devuelve un objeto con todos los textos que se pintan (título, datos de entidad y donante, las dos menciones literales, importe, fecha, forma de pago, número, destino de las donaciones, lugar y fecha de emisión, firmante) | 4.1 |

Las dos menciones obligatorias son constantes de este módulo con el texto literal del requisito 4.1.3 y 4.1.5, para que un test compruebe que no cambian.

### `resumen.js` (lógica pura)

| Función | Qué hace | Requisitos |
|---|---|---|
| `calcularResumen(datos)` | Devuelve `{ totalCentimos, numDonantes, numDonaciones, porMes }`. `porMes` es una lista ordenada del mes más antiguo al más reciente, con los últimos 12 meses que tienen donaciones: `{ mes: "2026-11", numero, totalCentimos, porcentaje }`. `porcentaje` es el importe del mes respecto al mayor (el mayor vale 100, mínimo 1 si hay importe) | 10.1, 10.2, 10.6 |

Es una sola función que usa `reduce` y un objeto agrupado por `AAAA-MM`. El `porcentaje` se calcula aquí para que el test lo compruebe y la página solo lo pinte.

### `almacen.js` (único acceso a `localStorage`)

| Función | Qué hace | Requisitos |
|---|---|---|
| `leerDatos()` | Devuelve `{ datos }` o `{ error }` si el formato está dañado o el almacenamiento no está disponible. Si no hay nada guardado, devuelve datos vacíos | 6.1, 6.2 |
| `guardarDatos(datos)` | Escribe en `donaciones.v1`; devuelve `{ error }` si falla (incluido si el almacenamiento está lleno), sin tocar lo anterior | 6.1, 6.3 |
| `reemplazarDatos(datos)` | Sustituye lo guardado (la usan "datos de demostración" y "recuperar") | 5.1, 5.2 |
| `borrarTodo()` | Elimina la clave | 5.3 |
| `siguienteId(datos)` | Entrega y avanza el contador de identificadores | 4.1.6 |

Si `leerDatos()` devuelve error, ninguna página guarda nada hasta que el usuario lo confirme en un `<dialog>` ("Empezar de cero" o "Dejarlo como está"). En la página de donación, que la ve una persona ajena a la ONG, solo se muestra el aviso "No se pueden guardar donaciones ahora mismo" sin ofrecer borrar nada.

### `paginas/*.js` (eventos y DOM)

| Módulo | Responsabilidad | Requisitos |
|---|---|---|
| `comun.js` | `mostrarErrores(formulario, errores)` (texto junto al campo, `aria-describedby`, `aria-invalid`, resumen con foco), `anunciar(mensaje)` (`role="status"`), `marcarPaginaActual()` (`aria-current`), `confirmar(texto)` con `<dialog>`, aviso de datos ilegibles y `pintarCabeceraPublica(entidad)` | 2.3, 2.6, 6.2, 7.1, 7.3, 7.6 |
| `entidad.js` | Formulario de la ficha, aviso si no está acogida, subida del logo (lee el fichero con `FileReader` como `data:`, vista previa, texto alternativo, botón "Quitar logo") y enlace "Ver página pública de donación" | 1.1–1.7 |
| `donantes.js` | Alta, edición y listado; cambia las etiquetas según el tipo de persona; información básica y consentimiento | 2.1–2.7, 8.3 |
| `donaciones.js` | Formulario, aviso si no hay donantes, listado ordenado con enlace "Ver certificado" | 3.1–3.6, 9.10 |
| `donar.js` | Pinta la página con la ficha, comprueba `camposQueFaltan`, valida con `validarDonativoPublico`, crea (o reutiliza) el donante, guarda la donación con la fecha de hoy y redirige a `certificado.html?donacion=<id>&origen=donar` | 9.1–9.10, 8.3, 8.5 |
| `pagina-certificado.js` | Lee `?donacion=<id>` y `origen`, valida la entidad, pinta el certificado con `textContent`, el botón "Imprimir o guardar como PDF" y el enlace de vuelta | 4.1–4.6 |
| `panel.js` | Llama a `calcularResumen`, pinta las tarjetas de totales, las barras (con `style.setProperty('--ancho', porcentaje + '%')`) y la tabla equivalente | 10.1–10.6 |
| `inicio.js` | Botones "Cargar datos de demostración" y "Borrar todos los datos" | 5.1–5.3 |

Para evitar confundirlo con `js/certificado.js`, el módulo de la página se llama `paginas/pagina-certificado.js`.

### Páginas HTML y estilos

- Todas comparten: enlace "Saltar al contenido principal", `header`, `main` y `footer` con "Aviso legal" y "Política de privacidad" (requisitos 7.1, 8.1). La `nav` depende de la zona (ver "Zonas y navegación") y marca la página actual con `aria-current="page"` en la zona de la ONG (7.6).
- `aviso-legal.html` y `privacidad.html` llevan el texto "Texto orientativo generado como borrador para un prototipo. No sustituye el asesoramiento jurídico." (8.2). La política menciona que el pago es simulado y que no se guardan datos bancarios.
- `donar.html`: `<h1>` con la denominación, logo con su `alt`, misión, contacto, el aviso de pago simulado junto al botón y el formulario único. Los importes rápidos (20, 35, 50 y 100 euros) son `<button type="button">` con `aria-pressed` que rellenan el campo de importe; "Otra cantidad" es el propio campo. Enlaces `mailto:` y `tel:` con correo y teléfono ya validados.
- Todas las páginas llevan, dentro del `footer`, un párrafo con el aviso "Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios." (8.6), escrito igual en cada HTML.
- `panel.html`: tres tarjetas de totales, una lista de barras (`aria-hidden="true"`) y la tabla con `<caption>` ("Donaciones por mes").
- `estilos.css`: móvil primero desde 320 px, variables de color con contraste ≥ 4,5:1, `:focus-visible` de 3 px, botones de al menos 44 × 44 px, tablas que pasan a tarjetas por debajo de 600 px con `data-label` en cada celda (`td::before`), y `prefers-reduced-motion` (7.1–7.5). Las barras del panel son bloques con `width: var(--ancho)`, color con contraste ≥ 3:1 respecto al fondo, sin animación (10.2).
- Hoja `@media print` en el mismo fichero: A4, negro sobre blanco, oculta cabecera, navegación, pie y botones, y evita saltos de página dentro del certificado (4.4).
- El certificado es un `<article>` con encabezados y una lista de definiciones (`<dl>`) para los datos, de modo que se lee bien con lector de pantalla y en 320 px (4.5).

## Modelo de datos

Objeto único guardado como JSON bajo la clave `donaciones.v1`:

```json
{
  "version": 1,
  "siguienteId": 12,
  "entidad": {
    "denominacion": "Asociación Ejemplo Solidaria",
    "nif": "G12345674",
    "domicilio": "Calle Inventada 1, 28000 Madrid",
    "lugarExpedicion": "Madrid",
    "acogidaLey49": true,
    "firmanteNombre": "Ana Ficticia Lopez",
    "firmanteCargo": "Presidenta",
    "mision": "Acompañamos a personas mayores que viven solas.",
    "destino": "Las donaciones se destinarán a financiar nuestros programas de acompañamiento.",
    "correo": "contacto@ejemplo-solidaria.example",
    "telefono": "910000000",
    "logo": "data:image/png;base64,iVBORw0KGgo...",
    "logoAlt": "Logotipo de Asociación Ejemplo Solidaria: un corazón azul"
  },
  "donantes": [
    {
      "id": 1,
      "tipo": "fisica",
      "nombre": "Luis Inventado Perez",
      "nif": "12345678Z",
      "direccion": "Calle Falsa 2",
      "codigoPostal": "28001",
      "municipio": "Madrid",
      "provincia": "Madrid",
      "consentimiento": { "aceptado": true, "fecha": "2026-12-15", "versionPolitica": "1.0" }
    }
  ],
  "donaciones": [
    { "id": 2, "donanteId": 1, "fecha": "2026-11-30", "importeCentimos": 5000, "formaPago": "transferencia" }
  ]
}
```

Reglas:
- `entidad` es `null` hasta que se guarda la ficha (solo hay una, requisito 1.4).
- `logo` es `""` si no hay logo. Si hay logo, `logoAlt` no puede estar vacío. Solo se admiten `data:image/png`, `data:image/jpeg`, `data:image/webp` y `data:image/svg+xml` (en base64 o con el texto codificado); un fichero de 200 KB ocupa unos 270 KB como texto, muy por debajo del límite habitual de `localStorage` (unos 5 MB).
- `tipo`: `"fisica"` o `"juridica"`. Para personas jurídicas, `nombre` guarda la razón social.
- `formaPago`: `transferencia`, `domiciliacion`, `tarjeta`, `bizum` o `efectivo` (3.1). Desde la página pública solo `transferencia`, `tarjeta` o `bizum`. Es solo una etiqueta: nunca se guardan datos bancarios (8.5).
- `importeCentimos`: entero positivo (3.5). Fechas `AAAA-MM-DD`.
- `id`: entero único para donantes y donaciones, tomado de `siguienteId`. El número de certificado se calcula con el año y el id de la donación, así que no cambia nunca (4.1.6).
- `consentimiento`: guarda fecha y versión de la política aceptada (extra de protección de datos). Solo se piden los datos mínimos (8.4).
- `data/demo.json` tiene exactamente esta forma y se valida con `validarDatosImportados` antes de cargarse (5.1, 5.4). Su logo es una imagen pequeña e inventada.

## Gestión de errores

| Situación | Comportamiento | Requisitos |
|---|---|---|
| Campo inválido en un formulario | No se guarda. Texto de error junto al campo, `aria-describedby` y `aria-invalid="true"`. Resumen al principio del formulario con el foco | 1.3, 2.3, 3.2, 3.3, 7.3, 9.6 |
| Consentimiento sin marcar | No se guarda. Error junto a la casilla | 2.5, 9.5 |
| NIF de donante repetido en la zona de la ONG | No se crea otro. Mensaje que indica el donante existente | 2.4 |
| NIF repetido en la página de donación, mismo nombre | Se reutiliza el donante y se continúa | 9.7 |
| NIF repetido en la página de donación, otro nombre | No se guarda. Mensaje en el campo NIF sin datos del donante guardado | 9.8 |
| Logo con tipo o tamaño no permitido, o sin texto alternativo | No se guarda. Mensaje que dice el motivo y los límites (PNG, JPEG o WebP, hasta 200 KB) | 1.6 |
| Guardado correcto | Mensaje en una zona `role="status"` | 1.2, 2.6 |
| No hay donantes al registrar una donación a mano | Aviso con enlace al alta en lugar del formulario | 3.4 |
| Entidad incompleta o no acogida en el certificado | El certificado no se muestra. Mensaje con el campo que falta y enlace a la ficha | 4.2 |
| Entidad incompleta o no acogida en la página de donación | No se muestra el formulario. Mensaje "Esta entidad todavía no puede recibir donaciones" y enlace "Acceso de la ONG" | 9.2 |
| Entidad no acogida en la ficha | Aviso visible en la ficha | 1.5 |
| Donación inexistente en `?donacion=` (ausente, no numérica o desconocida) | Mensaje claro con enlace al listado de donaciones | 4.3 |
| `localStorage` dañado o no disponible | Aviso. En la zona de la ONG no se sobrescribe sin confirmar en un `<dialog>`. En la página pública solo se avisa | 6.2 |
| `localStorage` lleno (por ejemplo, logo grande) | `guardarDatos` devuelve error, se muestra un mensaje claro y lo anterior se conserva | 6.3 |
| Panel sin donaciones | Totales a cero y mensaje con enlaces en lugar del gráfico | 10.4 |
| Fichero de demostración o importado inválido | Se rechaza entero y se muestran los errores | 5.4 |
| Cargar demo con datos existentes / borrar todo | Confirmación con `<dialog>` antes de actuar | 5.2, 5.3 |
| Fallo al cargar `data/demo.json` (red o formato) | Mensaje de error accesible; los datos actuales no se tocan | 5.1 |

Los errores se escriben en español claro y dicen cómo corregirlos (por ejemplo, "El importe debe ser mayor que 0 y tener como máximo 2 decimales, por ejemplo 25,50"). Todo dato mostrado se pinta con `textContent` (`tech.md`). El logo se asigna a `img.src` solo tras pasar `validarLogo` o `validarEntidad`.

Limitación conocida: como no hay cuentas, cualquier persona que use el mismo navegador puede abrir la zona de la ONG. La regla del requisito 9.8 evita, al menos, que la página pública enseñe datos de un donante existente a quien solo conoce su NIF.

## Estrategia de pruebas

**Automáticas** (`node --test tests/`, sin dependencias). Solo lógica pura:

| Fichero | Qué comprueba | Requisitos |
|---|---|---|
| `validacion-nif.test.js` | DNI, NIE y NIF jurídico válidos e inválidos; cada regla del carácter de control (dígito, letra, ambos); mayúsculas, espacios y guiones; persona física rechaza NIF jurídico y al revés | glosario, 2.2 |
| `validacion-datos.test.js` | Importes (coma, punto, 0, negativo, 3 decimales, vacío), fechas (inexistentes, futuras, hoy), código postal, correo, teléfono (con espacios y `+34`), `validarLogo` (tipo, tamaño límite, sin texto alternativo), validadores de entidad, donante (NIF repetido, consentimiento) y donación | 1.3, 1.6, 2.3–2.5, 3.2, 3.3 |
| `donativo-publico.test.js` | `validarDonativoPublico`: donante nuevo correcto, NIF existente con el mismo nombre (se reutiliza), NIF existente con otro nombre (error sin datos guardados), forma de pago no pública, consentimiento sin marcar | 9.3, 9.5–9.8 |
| `formato.test.js` | `1.234,56 €`, `dd/mm/aaaa`, `noviembre de 2026`, enmascarado de NIF | 3.6, 10.2 |
| `certificado.test.js` | Contiene todos los elementos del artículo 24 (datos de entidad y donante, las dos menciones literales, fecha, importe, forma de pago, donación dineraria); número estable; faltan campos si la entidad está incompleta o no acogida | 4.1, 4.2, 9.2 |
| `resumen.test.js` | Totales en céntimos, número de donantes y donaciones, agrupación por mes, orden cronológico, máximo de 12 meses, porcentaje de la barra (el mayor vale 100), datos vacíos | 10.1, 10.2, 10.4, 10.6 |
| `almacen.test.js` | Con un `localStorage` simulado: guardar y leer, JSON dañado devuelve error sin borrar nada, almacenamiento lleno devuelve error y conserva lo anterior, `borrarTodo` | 6.1–6.3, 5.3 |
| `demo.test.js` | `data/demo.json` pasa `validarDatosImportados`, con logo y texto alternativo, misión y contacto, al menos 5 donantes (físicas y jurídicas) y 10 donaciones en 4 meses o más; un fichero con un dato erróneo se rechaza entero | 5.1, 5.4 |

**Manuales** (lista de comprobación en `docs/`, ver `accesibilidad.md`):
- Recorrido completo con los datos de demostración y también partiendo de cero: ficha con logo → `donar.html` → certificado → panel (requisitos 1, 9, 4.6, 10).
- Teclado: recorrer cada página solo con Tab, foco visible, enlace "Saltar al contenido principal" (7.1).
- Contraste (texto, barras del panel y foco) y zoom al 200 % sin pérdida de contenido (7.2).
- Formularios: etiquetas, errores y resumen con foco (7.3).
- Estructura: un `<h1>`, encabezados ordenados, `lang="es"`, `alt` incluido el del logo (7.4).
- Responsive: 320 px, tableta y escritorio sin scroll horizontal; botones de 44 × 44 px; panel y tablas como tarjetas (7.5, 4.5, 10.5).
- Navegación: en la zona de la ONG, mismo menú y enlace aparte a la página pública; en la zona pública, sin enlaces de gestión (7.6).
- Impresión: vista previa del certificado en A4, en negro, sin menús ni botones, y guardado como PDF (4.4).
- Protección de datos: enlaces legales en el pie de todas las páginas, información básica y casilla sin marcar en los dos formularios con datos personales, y ningún campo bancario (8.1–8.5).
- Prueba rápida con un lector de pantalla (NVDA o Narrador), si da tiempo.

**Trazabilidad**: la lista de tareas (`tasks.md`) indica para cada tarea los requisitos que cubre; los nombres de los tests incluyen el número de requisito (por ejemplo, `test('R3.2: rechaza importes con 3 decimales', ...)`).

## Detalles wow (opcionales, tras el nucleo)

Solo se hacen cuando el núcleo funciona y está probado. Cada uno es barato, no añade dependencias (`codigo-sencillo.md`) y funciona en localhost. El panel y el PDF desde el navegador ya son núcleo y no se repiten aquí.

1. **Certificado con diseño profesional.** Marco, jerarquía tipográfica, logo de la entidad, sello textual y número de certificado destacado, con la misma hoja `@media print`. Solo CSS; sirve para imprimir o "Guardar como PDF".
2. **Botón "Leer certificado en voz alta".** Une los textos de `armarCertificado` y los lee con `speechSynthesis.speak` (idioma `es-ES`), con botón de parar. Se oculta si el navegador no lo soporta. Unas 15 líneas.
3. **Interruptor de alto contraste.** Botón que pone una clase en `<html>` y cambia las variables de color de CSS; se guarda la preferencia en `localStorage`. Unas 10 líneas de JS y un bloque de variables.
4. **Simulador sencillo de la deducción del IRPF.** Función pura `simularDeduccion(importeCentimos)` con los tramos vigentes (a verificar en la normativa antes de implementarla) y un test.
