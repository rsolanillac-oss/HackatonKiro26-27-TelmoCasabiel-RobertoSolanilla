# Requisitos: auditoría de calidad

## Requisito 1: certificados de donantes suprimidos
**Historia de usuario:** como persona que ha suprimido sus datos, quiero que mis certificados dejen de mostrarse.

1. CUANDO se pida un certificado individual o anual de un donante suprimido, EL SISTEMA DEBERÁ comprobar el estado suprimido antes de mostrar la copia guardada.
2. MIENTRAS el donante esté suprimido, EL SISTEMA DEBERÁ mostrar un mensaje sin datos personales en lugar del certificado.
3. CUANDO se abra Mi área, EL SISTEMA DEBERÁ tratar como sin sesión a un donante suprimido o inexistente.

## Requisito 2: datos actuales tras un diálogo de confirmación
**Historia de usuario:** como persona usuaria, quiero que mi acción no pise cambios hechos mientras el diálogo estaba abierto.

1. CUANDO se cierre un diálogo de confirmación en Mi área, EL SISTEMA DEBERÁ volver a leer los datos y comprobar la sesión y que el donante sigue existiendo antes de aplicar el cambio.
2. SI la sesión ya no es válida, ENTONCES EL SISTEMA DEBERÁ cancelar la operación sin guardar.
3. CUANDO se confirme volver a emitir un certificado, EL SISTEMA DEBERÁ volver a leer los datos y repetir las comprobaciones antes de emitir.

## Requisito 3: fallo al guardar un certificado
**Historia de usuario:** como persona usuaria, quiero saber si el certificado no se ha guardado y poder reintentarlo.

1. SI falla el guardado de datos al emitir un certificado, ENTONCES EL SISTEMA DEBERÁ devolver el error y no mostrar el certificado como emitido.
2. SI falla el guardado, ENTONCES EL SISTEMA DEBERÁ conservar el certificado anterior sin sustituirlo.
3. SI falla el guardado, ENTONCES EL SISTEMA DEBERÁ anunciar el error en la zona accesible existente e indicar cómo reintentar.

## Requisito 4: porcentaje de progreso de un proyecto
**Historia de usuario:** como persona donante, quiero que la barra no marque 100 % si el proyecto aún no ha llegado al objetivo.

1. EL SISTEMA DEBERÁ calcular el porcentaje redondeando hacia abajo (9999 de 10000 céntimos da 99 %).
2. EL SISTEMA DEBERÁ limitar el porcentaje a 100 y mostrar íntegro el importe recaudado.
3. SI el objetivo es 0 o negativo, ENTONCES EL SISTEMA DEBERÁ devolver 0 % sin dividir por cero.
