// Totales y donaciones por mes del panel (lógica pura). Todo en céntimos.

const MAX_MESES = 12;

function agruparPorMes(donaciones) {
  const meses = {};
  for (const donacion of donaciones) {
    const mes = donacion.fecha.slice(0, 7);
    meses[mes] ??= { mes, numero: 0, totalCentimos: 0 };
    meses[mes].numero += 1;
    meses[mes].totalCentimos += donacion.importeCentimos;
  }
  return Object.values(meses).sort((a, b) => a.mes.localeCompare(b.mes)).slice(-MAX_MESES);
}

// El mes mayor vale 100 y el resto es proporcional (mínimo 1 para que la barra se vea).
function anadirPorcentajes(meses) {
  const mayor = Math.max(...meses.map((m) => m.totalCentimos));
  return meses.map((m) => ({ ...m, porcentaje: Math.max(1, Math.round((m.totalCentimos * 100) / mayor)) }));
}

export function calcularResumen(datos) {
  const donaciones = datos.donaciones ?? [];
  return {
    totalCentimos: donaciones.reduce((suma, d) => suma + d.importeCentimos, 0),
    numDonantes: (datos.donantes ?? []).length,
    numDonaciones: donaciones.length,
    porMes: anadirPorcentajes(agruparPorMes(donaciones)),
  };
}

// Donaciones de un donante (de la más reciente a la más antigua) y sus totales por año.
export function historicoDelDonante(donaciones, donanteId) {
  const suyas = donaciones
    .filter((d) => d.donanteId === donanteId)
    .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
  const anios = {};
  for (const d of suyas) {
    const anio = Number(d.fecha.slice(0, 4));
    anios[anio] ??= { anio, cantidad: 0, totalCentimos: 0 };
    anios[anio].cantidad += 1;
    anios[anio].totalCentimos += d.importeCentimos;
  }
  return {
    donaciones: suyas,
    totalCentimos: suyas.reduce((suma, d) => suma + d.importeCentimos, 0),
    porAnio: Object.values(anios).sort((a, b) => b.anio - a.anio),
  };
}
