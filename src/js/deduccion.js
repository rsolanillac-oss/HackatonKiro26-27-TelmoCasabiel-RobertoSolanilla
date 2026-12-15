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

// Recurrente en el ejercicio N: donó en N-3, N-2 y N-1, y cada año igual o más que el anterior.
export function esRecurrente(donaciones, donanteId, ejercicio) {
  const hace3 = importeDelEjercicio(donaciones, donanteId, ejercicio - 3);
  const hace2 = importeDelEjercicio(donaciones, donanteId, ejercicio - 2);
  const hace1 = importeDelEjercicio(donaciones, donanteId, ejercicio - 1);
  return hace3 > 0 && hace2 >= hace3 && hace1 >= hace2;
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
