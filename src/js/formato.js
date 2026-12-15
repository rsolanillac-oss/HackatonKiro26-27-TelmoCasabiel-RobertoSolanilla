// Formato para mostrar (lógica pura).

const FORMAS_DE_PAGO = {
  transferencia: "Transferencia",
  domiciliacion: "Domiciliación bancaria",
  tarjeta: "Tarjeta",
  bizum: "Bizum",
  efectivo: "Efectivo",
};

// useGrouping "always" para que 1234,56 salga como 1.234,56 €
const formatoEuros = new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR", useGrouping: "always" });
const formatoMes = new Intl.DateTimeFormat("es-ES", { month: "long", year: "numeric", timeZone: "UTC" });

export function formatearEuros(centimos) {
  return formatoEuros.format(centimos / 100);
}

export function formatearFecha(aaaaMmDd) {
  const [anio, mes, dia] = aaaaMmDd.split("-");
  return `${dia}/${mes}/${anio}`;
}

export function formatearMes(aaaaMm) {
  const [anio, mes] = aaaaMm.split("-").map(Number);
  return formatoMes.format(new Date(Date.UTC(anio, mes - 1, 1)));
}

export function formatearFormaDePago(clave) {
  return FORMAS_DE_PAGO[clave] ?? clave;
}

// Solo para listados: deja visibles 4 cifras. En la ficha y el certificado va completo.
export function enmascararNif(nif) {
  return `***${nif.slice(3, 7)}**`;
}


// Fecha de hoy en hora local, como AAAA-MM-DD.
export function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

export function formatearPeriodicidad(periodicidad) {
  return periodicidad === "mensual" ? "Mensual (socio)" : "Una vez";
}
