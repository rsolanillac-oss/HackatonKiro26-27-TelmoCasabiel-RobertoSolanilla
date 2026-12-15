// Deducción por donativos en el IRPF (lógica pura). Todo en céntimos.
//
// Fuente: Ley 49/2002, artículo 19, con la redacción del Real Decreto-ley 6/2023.
// Cálculo orientativo: hay que consultar la normativa vigente y a la Agencia Tributaria.
// Los porcentajes van en puntos básicos (8000 = 80 %) para trabajar solo con enteros.
export const LIMITE_TRAMO_CENTIMOS = 25000; // primeros 250 euros
export const PORCENTAJE_PRIMER_TRAMO = 8000; // 80 % de los primeros 250 euros
export const PORCENTAJE_RESTO = 4000; // 40 % del resto
export const PORCENTAJE_RESTO_RECURRENTE = 4500; // 45 % del exceso si es recurrente
export const LIMITE_BASE_LIQUIDABLE = 1000; // la base de deducción no pasa del 10 % de la base liquidable

function aplicarPorcentaje(centimos, puntosBasicos) {
  return Math.round((centimos * puntosBasicos) / 10000);
}

export function importeDelEjercicio(donaciones, donanteId, anio) {
  return donaciones
    .filter((d) => d.donanteId === donanteId && d.fecha.startsWith(`${anio}-`))
    .reduce((suma, d) => suma + d.importeCentimos, 0);
}

// Recurrente en el ejercicio N: donó en N-1 y N-2, con N-1 >= N-2 y N-2 >= N-3.
// Si en N-3 no donó cuenta como 0, así que esa condición se cumple.
export function esRecurrente(donaciones, donanteId, ejercicio) {
  const hace3 = importeDelEjercicio(donaciones, donanteId, ejercicio - 3);
  const hace2 = importeDelEjercicio(donaciones, donanteId, ejercicio - 2);
  const hace1 = importeDelEjercicio(donaciones, donanteId, ejercicio - 1);
  return hace2 > 0 && hace1 > 0 && hace1 >= hace2 && hace2 >= hace3;
}

export function donantesRecurrentes(donantes, donaciones, ejercicio) {
  return donantes.filter((d) => esRecurrente(donaciones, d.id, ejercicio));
}

// Devuelve { baseDeduccion, limitada, deduccion }. La base liquidable es opcional (null o undefined).
export function calcularDeduccion(importeCentimos, recurrente, baseLiquidableCentimos) {
  let base = importeCentimos;
  let limitada = false;
  if (baseLiquidableCentimos != null) {
    const maximo = aplicarPorcentaje(baseLiquidableCentimos, LIMITE_BASE_LIQUIDABLE);
    limitada = base > maximo;
    base = Math.min(base, maximo);
  }
  const primerTramo = Math.min(base, LIMITE_TRAMO_CENTIMOS);
  const resto = base - primerTramo;
  const porcentajeResto = recurrente ? PORCENTAJE_RESTO_RECURRENTE : PORCENTAJE_RESTO;
  const deduccion = aplicarPorcentaje(primerTramo, PORCENTAJE_PRIMER_TRAMO) + aplicarPorcentaje(resto, porcentajeResto);
  return { baseDeduccion: base, limitada, deduccion };
}

export const MOTIVO_NO_ACOGIDA =
  "La entidad no está acogida al régimen fiscal de la Ley 49/2002, así que sus donaciones no dan derecho a esta deducción y no se calcula.";

// Si la entidad no está acogida a la Ley 49/2002 no hay deducción: se devuelve 0 con el motivo.
export function calcularDeduccionSiAcogida(entidad, importeCentimos, recurrente, baseLiquidableCentimos) {
  if (!entidad?.acogidaLey49) return { aplica: false, motivo: MOTIVO_NO_ACOGIDA, baseDeduccion: 0, limitada: false, deduccion: 0 };
  return { aplica: true, motivo: "", ...calcularDeduccion(importeCentimos, recurrente, baseLiquidableCentimos) };
}


// Deducción autonómica de Aragón por donativos.
// Fuente: IRPF 2025 (Agencia Tributaria) y consulta tributaria 1/2025 del Gobierno de Aragón:
// 20 % de las donaciones dinerarias a entidades sin fines lucrativos registradas en Aragón cuya
// actividad sea la protección del medio ambiente o la I+D científica y técnica, con el límite
// del 10 % de la cuota íntegra autonómica. Puede cambiar con los presupuestos de Aragón de 2027.
export const PORCENTAJE_ARAGON = 2000; // 20 % de lo donado
export const LIMITE_CUOTA_ARAGON = 1000; // 10 % de la cuota íntegra autonómica

export const MOTIVO_ARAGON_NO_APLICA =
  "La deducción de Aragón solo se aplica a donativos a entidades registradas en Aragón que se dedican al medio ambiente o a la investigación científica y técnica. Esta entidad no cumple, así que no se suma. La deducción estatal sí se aplica.";

// Devuelve { aplica, deduccion, limitada, motivo }. La cuota autonómica es opcional (null o undefined).
export function calcularDeduccionAragon(importeCentimos, entidadCumple, cuotaAutonomicaCentimos) {
  if (!entidadCumple) return { aplica: false, deduccion: 0, limitada: false, motivo: MOTIVO_ARAGON_NO_APLICA };
  let deduccion = aplicarPorcentaje(importeCentimos, PORCENTAJE_ARAGON);
  let limitada = false;
  if (cuotaAutonomicaCentimos != null) {
    const maximo = aplicarPorcentaje(cuotaAutonomicaCentimos, LIMITE_CUOTA_ARAGON);
    limitada = deduccion > maximo;
    deduccion = Math.min(deduccion, maximo);
  }
  return { aplica: true, deduccion, limitada, motivo: "" };
}
