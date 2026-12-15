// Validación (lógica pura). Cada función devuelve un texto de error o "" si todo va bien.

const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE";
const LETRAS_JURIDICA = "ABCDEFGHJNPQRSUVW";
const CONTROL_POR_LETRA = "JABCDEFGHI";

export function normalizarNif(texto) {
  return String(texto ?? "").toUpperCase().replace(/[\s-]/g, "");
}

function letraDni(numero) {
  return LETRAS_DNI[Number(numero) % 23];
}

function sumarCifras(numero) {
  return String(numero).split("").reduce((suma, cifra) => suma + Number(cifra), 0);
}

// Control del NIF jurídico: pares sumados, impares doblados y con las cifras sumadas.
function calcularControlJuridica(siete) {
  const cifras = siete.split("").map(Number);
  const pares = cifras[1] + cifras[3] + cifras[5];
  const impares = [0, 2, 4, 6].reduce((suma, i) => suma + sumarCifras(cifras[i] * 2), 0);
  return (10 - ((pares + impares) % 10)) % 10;
}

function esDniValido(nif) {
  return /^\d{8}[A-Z]$/.test(nif) && nif[8] === letraDni(nif.slice(0, 8));
}

function esNieValido(nif) {
  if (!/^[XYZ]\d{7}[A-Z]$/.test(nif)) return false;
  const numero = "XYZ".indexOf(nif[0]) + nif.slice(1, 8);
  return nif[8] === letraDni(numero);
}

function esJuridicaValida(nif) {
  if (!/^[A-Z]\d{7}[A-Z0-9]$/.test(nif) || !LETRAS_JURIDICA.includes(nif[0])) return false;
  const control = calcularControlJuridica(nif.slice(1, 8));
  const letra = CONTROL_POR_LETRA[control];
  if ("PQRSNW".includes(nif[0])) return nif[8] === letra;
  if ("ABEH".includes(nif[0])) return nif[8] === String(control);
  return nif[8] === letra || nif[8] === String(control);
}

// Devuelve "dni", "nie", "juridica" o "" si no es un NIF válido.
export function tipoDeNif(texto) {
  const nif = normalizarNif(texto);
  if (esDniValido(nif)) return "dni";
  if (esNieValido(nif)) return "nie";
  if (esJuridicaValida(nif)) return "juridica";
  return "";
}

export function validarNif(texto, tipoPersona) {
  if (!normalizarNif(texto)) return "Escribe el NIF.";
  const tipo = tipoDeNif(texto);
  if (tipoPersona === "juridica") {
    return tipo === "juridica" ? "" : "Escribe un NIF de empresa o entidad válido, por ejemplo G12345674.";
  }
  return tipo === "dni" || tipo === "nie" ? "" : "Escribe un DNI o NIE válido, por ejemplo 12345678Z.";
}

const ERROR_IMPORTE = "El importe debe ser mayor que 0 y tener como máximo 2 decimales, por ejemplo 25,50.";

// Los importes van en céntimos (enteros) para evitar errores de redondeo.
export function convertirImporteACentimos(texto) {
  const limpio = String(texto ?? "").trim();
  if (!/^\d+([.,]\d{1,2})?$/.test(limpio)) return { error: ERROR_IMPORTE };
  const [euros, decimales = ""] = limpio.replace(",", ".").split(".");
  const centimos = Number(euros) * 100 + Number(decimales.padEnd(2, "0"));
  return centimos > 0 ? { centimos } : { error: ERROR_IMPORTE };
}
