// Contenido del certificado del artículo 24 de la Ley 49/2002 (lógica pura).
import { formatearEuros, formatearFecha, formatearFormaDePago } from "./formato.js";

export const MENCION_MECENAZGO =
  "La entidad está incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo";

export const MENCION_IRREVOCABLE =
  "La donación tiene carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones";

const RESTO_IRREVOCABLE = "tienen carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones";

// En el certificado anual hay varias donaciones, así que la mención va en plural.
export const MENCION_IRREVOCABLE_ANUAL = `Las donaciones ${RESTO_IRREVOCABLE}`;

const CAMPOS_OBLIGATORIOS = {
  denominacion: "Denominación",
  nif: "NIF",
  domicilio: "Domicilio fiscal",
  lugarExpedicion: "Lugar de expedición",
  firmanteNombre: "Nombre de la persona que firma",
  firmanteCargo: "Cargo de la persona que firma",
  destino: "Destino de las donaciones",
};

// Lista (en texto) lo que impide emitir certificados: campos vacíos o falta de acogida a la Ley 49/2002.
export function camposQueFaltan(entidad) {
  const faltan = Object.entries(CAMPOS_OBLIGATORIOS)
    .filter(([clave]) => !String(entidad?.[clave] ?? "").trim())
    .map(([, texto]) => texto);
  if (!entidad?.acogidaLey49) faltan.push("Acogida al régimen fiscal de la Ley 49/2002");
  return faltan;
}

// Año de la donación y su id: la misma donación siempre tiene el mismo número.
export function numeroDeCertificado(donacion) {
  return `${donacion.fecha.slice(0, 4)}-${String(donacion.id).padStart(4, "0")}`;
}

export function armarCertificado(entidad, donante, donacion, hoy) {
  return {
    titulo: "Certificado de donativo",
    numero: numeroDeCertificado(donacion),
    entidad: { denominacion: entidad.denominacion, nif: entidad.nif, domicilio: entidad.domicilio },
    donante: {
      nombre: donante.nombre,
      nif: donante.nif,
      domicilio: `${donante.direccion}, ${donante.codigoPostal} ${donante.municipio} (${donante.provincia})`,
    },
    mencionMecenazgo: MENCION_MECENAZGO,
    tipoDonacion: donacion.periodicidad === "mensual" ? "Donación dineraria periódica (mensual)" : "Donación dineraria",
    fecha: formatearFecha(donacion.fecha),
    importe: formatearEuros(donacion.importeCentimos),
    formaPago: formatearFormaDePago(donacion.formaPago),
    mencionIrrevocable: MENCION_IRREVOCABLE,
    destino: entidad.destino, // art. 24.3.e: destino que la entidad dará a lo donado
    lugarExpedicion: entidad.lugarExpedicion,
    fechaEmision: formatearFecha(hoy),
    firmanteNombre: entidad.firmanteNombre,
    firmanteCargo: entidad.firmanteCargo,
  };
}

// Donaciones de un donante dentro de un ejercicio (año natural), de la más antigua a la más reciente.
export function donacionesDelEjercicio(donaciones, donanteId, ejercicio) {
  return donaciones
    .filter((d) => d.donanteId === donanteId && d.fecha.startsWith(`${ejercicio}-`))
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id);
}

export function numeroDeCertificadoAnual(donanteId, ejercicio) {
  return `${ejercicio}-A-${String(donanteId).padStart(4, "0")}`;
}

// Mismo contenido del artículo 24 que el individual, con la lista de donaciones y la suma total.
export function armarCertificadoAnual(entidad, donante, donaciones, ejercicio, hoy) {
  const lista = donacionesDelEjercicio(donaciones, donante.id, ejercicio);
  const total = lista.reduce((suma, d) => suma + d.importeCentimos, 0); // en céntimos para no perder exactitud
  const base = armarCertificado(entidad, donante, lista[0] ?? { id: 0, fecha: `${ejercicio}-01-01`, importeCentimos: 0, formaPago: "" }, hoy);
  return {
    ...base,
    numero: numeroDeCertificadoAnual(donante.id, ejercicio),
    titulo: "Certificado anual de donativos",
    mencionIrrevocable: MENCION_IRREVOCABLE_ANUAL,
    ejercicio,
    tipoDonacion: "Donaciones dinerarias",
    lineas: lista.map((d) => ({ fecha: formatearFecha(d.fecha), importe: formatearEuros(d.importeCentimos), formaPago: formatearFormaDePago(d.formaPago) })),
    total: formatearEuros(total),
  };
}

function frasesDeLaDonacion(c) {
  if (!c.ejercicio) return [`${c.tipoDonacion}. Fecha ${c.fecha}. Importe ${c.importe}. Forma de pago: ${c.formaPago}.`];
  const lineas = c.lineas.map((l) => `${l.fecha}, ${l.importe}, ${l.formaPago}.`);
  return [`Donaciones del ejercicio ${c.ejercicio}.`, ...lineas, `Total donado: ${c.total}.`];
}

// Texto que lee la voz del navegador. Va aparte para poder probarlo sin navegador.
export function textoParaLeer(c) {
  return [
    `${c.titulo}. Número ${c.numero}.`,
    `Entidad: ${c.entidad.denominacion}, NIF ${c.entidad.nif}, domicilio fiscal ${c.entidad.domicilio}.`,
    `Persona donante: ${c.donante.nombre}, NIF ${c.donante.nif}, domicilio fiscal ${c.donante.domicilio}.`,
    `${c.mencionMecenazgo}.`,
    ...frasesDeLaDonacion(c),
    `${c.mencionIrrevocable}.`,
    `Destino de las donaciones: ${c.destino}`,
    `Expedido en ${c.lugarExpedicion}, el ${c.fechaEmision}. Firma: ${c.firmanteNombre}, ${c.firmanteCargo}.`,
  ].join(" ");
}
