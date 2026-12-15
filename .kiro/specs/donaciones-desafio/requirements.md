# Documento de requisitos: desafío (simulador IRPF y modelo 182)

## Introducción

Desafío del reto sobre el núcleo y las mejoras (specs `donaciones-nucleo` y `donaciones-mejoras`): un simulador de la deducción por donativos en el IRPF con detección de donantes recurrentes, y una exportación de datos de apoyo para el modelo 182. Todo sigue en localhost, con los datos en el navegador, y se aplican los mismos steering de accesibilidad, protección de datos y código sencillo.

## Glosario

- **Sistema**, **Usuario**, **Entidad**, **Donante** y **Donación**: igual que en `donaciones-nucleo`.
- **Ejercicio**: año natural de la fecha de las Donaciones.
- **Donante recurrente en el ejercicio N**: Donante que ha donado a la Entidad en N-1 y en N-2 (ambos importes mayores que 0), con N-1 igual o superior a N-2 y N-2 igual o superior a N-3. Si en N-3 no donó, cuenta como 0 y se cumple; no se exige donación en N-3. Es la condición del artículo 19 de la Ley 49/2002 tras el RDL 6/2023 para el tramo del 45 %.
- **Base de deducción**: importe donado en el ejercicio, limitado al 10 % de la base liquidable si se conoce.

## Requisitos

### Requisito 1: simulador de la deducción por donativos (personas físicas)

**Historia de usuario:** Como persona de la ONG, quiero calcular cuánto se deduce una persona donante en el IRPF, para informarle sin hacer cuentas a mano.

#### Criterios de aceptación

1. EL Sistema DEBERÁ calcular la deducción de una persona física así: 80 % de los primeros 250 euros y 40 % del resto; y, si el Donante es recurrente, 45 % (en vez de 40 %) del importe que exceda de 250 euros.
2. EL Sistema DEBERÁ ofrecer un campo opcional "base liquidable". SI se rellena, ENTONCES la base de deducción NO DEBERÁ superar el 10 % de esa base, y el Sistema DEBERÁ decir que se ha aplicado el límite.
3. EL Sistema DEBERÁ detectar automáticamente con los datos guardados qué Donantes son recurrentes en el Ejercicio elegido y mostrarlos en una lista, y el simulador DEBERÁ usar ese resultado.
4. EL Sistema DEBERÁ guardar los porcentajes y el tramo de 250 euros como constantes en un solo módulo puro, con un comentario que cite la fuente (Ley 49/2002, art. 19, redacción del RDL 6/2023).
5. LA página DEBERÁ mostrar siempre el aviso "Cálculo orientativo; consulta la normativa vigente y a la Agencia Tributaria".
6. EL simulador DEBERÁ ofrecer solo Donantes personas físicas. SI la base liquidable no es un importe válido, ENTONCES NO DEBERÁ calcular y DEBERÁ mostrar el error junto al campo.
7. EL resultado DEBERÁ anunciarse en una zona `role="status"`.

### Requisito 2: exportación de datos para el modelo 182

**Historia de usuario:** Como persona de la ONG, quiero descargar los datos de las donaciones de un ejercicio en un fichero, para preparar la declaración informativa de donativos (modelo 182).

#### Criterios de aceptación

1. CUANDO el Usuario pulse "Exportar datos para el modelo 182 (CSV)" con un Ejercicio elegido, EL Sistema DEBERÁ descargar un CSV con una fila por Donante con donaciones en ese Ejercicio.
2. CADA fila DEBERÁ tener: NIF del declarado, nombre o razón social, código de provincia (los dos primeros dígitos del código postal), clave `A`, importe del ejercicio (suma de sus donaciones), indicador de recurrencia (`SI` o `NO`) y naturaleza (`F` persona física, `J` persona jurídica).
3. EL fichero DEBERÁ ir separado por punto y coma, con el importe en euros con coma decimal, con una primera línea de cabecera, y los textos con `;` o comillas entre comillas. Los textos que empiecen por `=`, `+`, `-` o `@` se prefijarán para que una hoja de cálculo no los ejecute.
4. LA página DEBERÁ avisar de que es un fichero de apoyo y no el formato oficial de la AEAT.
5. SI el Ejercicio no tiene donaciones, ENTONCES EL Sistema NO DEBERÁ descargar nada y DEBERÁ decirlo en la zona `role="status"`.
6. EL fichero solo DEBERÁ incluir los datos que ya exige el certificado (sin correo, teléfono ni datos bancarios).

### Requisito 3: deducción autonómica de Aragón por donativos

**Historia de usuario:** Como persona de la ONG, quiero que el simulador tenga en cuenta la deducción de Aragón, para informar bien a las personas donantes que residen en esta comunidad.

Fuente: IRPF 2025 (Agencia Tributaria) y consulta tributaria 1/2025 del Gobierno de Aragón.

#### Criterios de aceptación

1. LA ficha de la Entidad DEBERÁ tener una casilla "Entidad registrada en Aragón con finalidad ecológica o de I+D" (protección del medio ambiente o investigación y desarrollo científico y técnico). En la demo de Singa Camerun estará SIN marcar, porque es una entidad de cooperación al desarrollo.
2. EL simulador DEBERÁ preguntar si el Donante reside en Aragón.
3. SI el Donante reside en Aragón Y la Entidad cumple lo del criterio 1, ENTONCES EL Sistema DEBERÁ sumar a la deducción estatal una deducción autonómica del 20 % de las donaciones dinerarias del ejercicio.
4. EL simulador DEBERÁ ofrecer un campo opcional "cuota íntegra autonómica". SI se rellena, ENTONCES la deducción de Aragón NO DEBERÁ superar el 10 % de esa cuota, y el Sistema DEBERÁ decir que se ha aplicado el límite. SI no es un importe válido, ENTONCES NO DEBERÁ calcular y DEBERÁ mostrar el error junto al campo.
5. SI el Donante reside en Aragón Y la Entidad NO cumple, ENTONCES la deducción de Aragón DEBERÁ ser 0 y el Sistema DEBERÁ explicar en lenguaje claro por qué no se aplica (la entidad no está registrada en Aragón con finalidad ecológica o de I+D) y que sí se aplica la deducción estatal.
6. SI el Donante no reside en Aragón, ENTONCES NO DEBERÁ mostrarse ningún cálculo de Aragón.
7. EL porcentaje y el límite de Aragón DEBERÁN ser constantes en `deduccion.js`, con un comentario que cite la fuente.
8. EL aviso de cálculo orientativo DEBERÁ mencionar que puede cambiar con los presupuestos de Aragón de 2027.
9. EL resultado de Aragón DEBERÁ anunciarse en la zona `role="status"`.


### Requisito 4: entidad acogida a la Ley 49/2002

**Historia de usuario:** Como persona de la ONG, quiero que el simulador no calcule deducciones si la entidad no está acogida a la Ley 49/2002, para no dar a nadie una cifra que no le corresponde.

#### Criterios de aceptación

1. SI la Entidad está acogida a la Ley 49/2002, ENTONCES EL Sistema DEBERÁ calcular la deducción como indican los requisitos 1 y 3.
2. SI la Entidad no está acogida a la Ley 49/2002 o no hay ficha de la Entidad, ENTONCES EL Sistema NO DEBERÁ calcular la deducción de ese régimen (deducción 0), DEBERÁ mostrar un aviso visible en la página, con un enlace a la ficha, y DEBERÁ anunciar el motivo en la zona `role="status"` al intentar calcular.
