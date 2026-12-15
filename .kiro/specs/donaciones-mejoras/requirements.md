# Documento de requisitos: mejoras de donaciones

## Introducción

Mejoras del reto sobre el núcleo (spec `donaciones-nucleo`, que ya funciona): certificado anual por ejercicio, histórico por donante y donaciones periódicas ("hacerse socio"). Se reutilizan los datos, los validadores y las pantallas del núcleo. Todo sigue en localhost, con los datos en el navegador, y se aplican los mismos steering de accesibilidad, protección de datos y código sencillo.

## Glosario

- **Sistema**, **Usuario**, **Entidad**, **Donante**, **Donación** y **Certificado**: igual que en `donaciones-nucleo`.
- **Ejercicio**: año natural (1 de enero a 31 de diciembre) de la fecha de las Donaciones.
- **Certificado anual**: Certificado único que agrupa todas las Donaciones de un Donante en un Ejercicio.
- **Histórico**: lista de las Donaciones de un Donante con sus totales por Ejercicio.
- **Periodicidad**: `unica` (una vez) o `mensual` (socio). Si una Donación guardada no la tiene, se entiende `unica`.

## Requisitos

### Requisito 1: certificado anual por donante y ejercicio

**Historia de usuario:** Como persona donante, quiero un solo certificado con todo lo que he donado en el año, para presentarlo en mi declaración sin juntar varios papeles.

#### Criterios de aceptación

1. CUANDO se pida el certificado anual de un Donante y un Ejercicio, EL Sistema DEBERÁ mostrar los mismos datos del artículo 24 que el certificado individual (Entidad, Donante, menciones literales de mecenazgo e irrevocabilidad, lugar, fecha de emisión y firma), la lista de Donaciones del Ejercicio (fecha, importe y forma de pago) y la **suma total**.
2. EL Sistema DEBERÁ incluir solo las Donaciones de ese Donante con fecha dentro del Ejercicio, ordenadas de la más antigua a la más reciente, y la suma se calculará en céntimos.
3. EL certificado anual DEBERÁ tener un número estable, `AAAA-A-NNNN` (ejercicio, "A" de anual e id del Donante).
4. SI el Donante no tiene Donaciones en ese Ejercicio, ENTONCES EL Sistema NO DEBERÁ generar certificado y DEBERÁ explicarlo con un enlace para volver.
5. SI falta algún dato de la ficha de la Entidad o no está acogida a la Ley 49/2002, ENTONCES EL Sistema DEBERÁ bloquearlo igual que en el certificado individual.
6. EL certificado anual DEBERÁ tener el mismo diseño y la misma hoja de impresión que el individual.

### Requisito 2: histórico por donante

**Historia de usuario:** Como Usuario, quiero ver las donaciones de cada donante y lo que ha donado cada año, para atenderle y emitir su certificado anual.

#### Criterios de aceptación

1. CUANDO el Usuario pulse "Ver histórico" en un Donante de `donantes.html`, EL Sistema DEBERÁ mostrar sus Donaciones (de la más reciente a la más antigua, con fecha, importe, forma de pago y periodicidad) y una tabla de totales por año con número de donaciones y suma.
2. CADA fila de la tabla de totales DEBERÁ tener un enlace "Certificado anual" a ese Donante y Ejercicio, y cada Donación un enlace "Ver certificado".
3. SI el Donante no tiene Donaciones, ENTONCES EL Sistema DEBERÁ mostrar un mensaje que lo diga.
4. EL Sistema DEBERÁ anunciar en una zona `role="status"` qué histórico se ha abierto, y las tablas tendrán `<caption>` y pasarán a tarjetas por debajo de 600 px.

### Requisito 3: donaciones periódicas (hacerse socio)

**Historia de usuario:** Como persona donante, quiero elegir entre donar una vez o hacerme socio con una aportación mensual, como en la web de la ONG, para ayudar de forma continua.

#### Criterios de aceptación

1. CUANDO la persona abra `donar.html`, EL Sistema DEBERÁ ofrecer dos opciones, "Una vez" (marcada por defecto) y "Quiero hacerme socio (cada mes)", con importes rápidos y cantidad libre como hasta ahora.
2. CUANDO se haga la donación, EL Sistema DEBERÁ guardar la periodicidad (`unica` o `mensual`) junto a la Donación y registrar esa primera Donación con la fecha de hoy.
3. EL Sistema DEBERÁ dejar claro, junto al botón, que es una simulación: no se cobra nada, no se programan cargos y no se piden ni guardan datos bancarios.
4. EL certificado individual DEBERÁ indicar el tipo "Donación dineraria periódica (mensual)" cuando proceda, y los listados de donaciones mostrarán la periodicidad.
5. SI la periodicidad no es `unica` ni `mensual`, ENTONCES EL Sistema NO DEBERÁ guardar y DEBERÁ mostrar el error junto al campo.
6. LAS Donaciones guardadas antes de esta mejora (sin periodicidad) DEBERÁN seguir funcionando como `unica`.
