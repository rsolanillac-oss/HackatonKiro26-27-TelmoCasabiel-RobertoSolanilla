# Documento de requisitos: extras de donaciones

## Introducción

Tres extras sobre el núcleo, las mejoras y el desafío (que ya funcionan): certificados emitidos que no cambian, panel de impacto social y derechos sobre los datos personales. Todo sigue en localhost, con los datos en el navegador, y se aplican los mismos steering de accesibilidad, protección de datos y código sencillo.

## Glosario

- **Sistema**, **Usuario**, **Entidad**, **Donante**, **Donación** y **Certificado**: igual que en `donaciones-nucleo`.
- **Certificado emitido**: copia del contenido de un Certificado (individual o anual), con su fecha de emisión, guardada la primera vez que se muestra.
- **Equivalencia**: frase que traduce un importe en euros a un ejemplo de ayuda (por ejemplo, un kit de material escolar). Son ficticias.
- **Datos bloqueados**: datos de un Donante que se conservan, sin poder usarse para otra cosa, por obligaciones fiscales.

## Requisitos

### Requisito 1: certificados emitidos que no cambian

**Historia de usuario:** Como persona donante, quiero que mi certificado no cambie si la entidad modifica su ficha o mis datos, para que lo que presento a Hacienda coincida con lo que me dieron.

#### Criterios de aceptación

1. LA primera vez que se muestre un Certificado (individual o anual), EL Sistema DEBERÁ guardar una copia de su contenido, con la fecha de emisión.
2. DESPUÉS, EL Sistema DEBERÁ mostrar siempre esa copia, aunque cambien la ficha de la Entidad o los datos del Donante.
3. EL Sistema DEBERÁ ofrecer el botón "Volver a emitir con los datos actuales", que pide confirmación en un `<dialog>` y, si se acepta, sustituye la copia por un certificado nuevo con la fecha de hoy.
4. SI falta algún dato de la ficha o la Entidad no está acogida a la Ley 49/2002, ENTONCES EL Sistema NO DEBERÁ emitir un certificado nuevo (se mantiene el bloqueo de siempre).
5. LOS datos guardados antes de este extra (sin copias) DEBERÁN seguir funcionando.

### Requisito 2: panel de impacto social

**Historia de usuario:** Como ONG, quiero traducir el dinero recaudado en ejemplos concretos, y como persona donante, quiero ver qué puede hacer mi donación.

#### Criterios de aceptación

1. EL panel DEBERÁ mostrar las equivalencias del total recaudado, y la pantalla que se ve tras donar DEBERÁ mostrar las del importe donado.
2. LAS equivalencias DEBERÁN ser: 15 € = un kit de material escolar; 30 € = un mes de un vaso de leche al día para un niño de casa de acogida; 60 € = material educativo para cuatro estudiantes; 150 € = parte de una beca agrícola.
3. CADA equivalencia DEBERÁ mostrar cuántas veces cabe en el importe (división entera) y no se mostrará si no cabe ninguna vez. *(Edición puntual: se escribe como alternativa, "O bien, lo recaudado equivale a N veces ... (X € cada uno)", para que se vea que no se suman.)*
4. EL Sistema DEBERÁ mostrar de forma visible el aviso "Equivalencias ficticias para la demostración".
5. LAS equivalencias DEBERÁN estar escritas en texto (no solo con iconos) y verse bien desde 320 px.

### Requisito 3: derechos sobre los datos personales

**Historia de usuario:** Como persona donante, quiero descargar o suprimir mis datos, y como ONG, quiero una copia de seguridad de todo.

#### Criterios de aceptación

1. EN `donantes.html`, CADA Donante DEBERÁ tener "Descargar sus datos (JSON)", con su ficha, su consentimiento y sus Donaciones.
2. EN `donantes.html`, CADA Donante DEBERÁ tener "Suprimir sus datos", que pide confirmación en un `<dialog>` explicando que los certificados ya emitidos y los datos necesarios para las obligaciones fiscales se conservan bloqueados.
3. AL suprimir, EL Sistema DEBERÁ quitar de la ficha y de los listados el nombre, el domicilio y los datos de contacto del Donante, y conservar bloqueados sus Donaciones, su NIF y sus Certificados emitidos.
4. EL Sistema NO DEBERÁ permitir editar ni emitir certificados nuevos de un Donante suprimido (los ya emitidos se siguen mostrando).
5. EN `index.html`, EL Sistema DEBERÁ ofrecer "Descargar copia de seguridad (JSON)" con todos los datos guardados.
6. SI no hay datos o no se pueden leer, ENTONCES EL Sistema DEBERÁ avisarlo en `role="status"` y no descargar nada.
