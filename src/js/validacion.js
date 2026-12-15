// Validación (lógica pura). Cada función devuelve un texto de error o "" si todo va bien.
import { validarListaProyectos, validarProyecto } from "./proyectos.js";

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


export function validarCodigoPostal(texto) {
  return /^\d{5}$/.test(String(texto ?? "").trim()) ? "" : "El código postal debe tener 5 números, por ejemplo 28001.";
}

export function validarCorreo(texto) {
  const correo = String(texto ?? "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ? "" : "Escribe un correo válido, por ejemplo contacto@entidad.org.";
}

// Quita espacios y el prefijo +34 para dejar solo los 9 números.
export function normalizarTelefono(texto) {
  return String(texto ?? "").replace(/\s/g, "").replace(/^\+34/, "");
}

export function validarTelefono(texto) {
  return /^[6-9]\d{8}$/.test(normalizarTelefono(texto)) ? "" : "Escribe un teléfono español de 9 números, por ejemplo 910 000 000.";
}

const OBLIGATORIOS_ENTIDAD = {
  denominacion: "Escribe la denominación de la entidad.",
  domicilio: "Escribe el domicilio fiscal.",
  lugarExpedicion: "Escribe el municipio desde el que se emiten los certificados.",
  firmanteNombre: "Escribe el nombre de la persona que firma.",
  firmanteCargo: "Escribe el cargo de la persona que firma.",
  mision: "Escribe la misión de la entidad.",
  destino: "Escribe el destino que la entidad dará a las donaciones.",
};

const TIPOS_DE_LOGO = /^data:image\/(png|jpeg|webp|svg\+xml)[;,]/;
const MAXIMO_LOGO_BYTES = 200 * 1024;

// El logo es opcional. Se guarda como texto data:, así que el tamaño real es el del texto
// (o tres cuartas partes si va en base64).
function bytesDelLogo(logo) {
  return logo.includes(";base64,") ? Math.floor((logo.length * 3) / 4) : logo.length;
}

export function validarLogo(logo, logoAlt) {
  if (!logo) return "";
  if (!TIPOS_DE_LOGO.test(logo)) return "El logo debe ser una imagen PNG, JPEG, WebP o SVG.";
  if (bytesDelLogo(logo) > MAXIMO_LOGO_BYTES) return "El logo pesa más de 200 KB. Elige una imagen más pequeña.";
  if (!String(logoAlt ?? "").trim()) return "Describe el logo con un texto alternativo.";
  return "";
}

// Devuelve { campo: error } solo con los campos erróneos.
export function validarEntidad(entidad) {
  const errores = {};
  for (const [campo, mensaje] of Object.entries(OBLIGATORIOS_ENTIDAD)) {
    if (!String(entidad[campo] ?? "").trim()) errores[campo] = mensaje;
  }
  const errorNif = validarNif(entidad.nif, "juridica");
  if (errorNif) errores.nif = errorNif;
  if (String(entidad.mision ?? "").length > 500) errores.mision = "La misión puede tener como máximo 500 caracteres.";
  const errorCorreo = validarCorreo(entidad.correo);
  if (errorCorreo) errores.correo = errorCorreo;
  const errorTelefono = validarTelefono(entidad.telefono);
  if (errorTelefono) errores.telefono = errorTelefono;
  const errorLogo = validarLogo(entidad.logo, entidad.logoAlt);
  if (errorLogo) errores.logo = errorLogo;
  return errores;
}

export const FORMAS_DE_PAGO_PUBLICAS = ["transferencia", "tarjeta", "bizum"];
export const FORMAS_DE_PAGO_MANUALES = ["transferencia", "domiciliacion", "tarjeta", "bizum", "efectivo"];

const OBLIGATORIOS_DOMICILIO = {
  direccion: "Escribe la dirección.",
  municipio: "Escribe el municipio.",
  provincia: "Escribe la provincia.",
};

function normalizarNombre(texto) {
  return String(texto ?? "").trim().replace(/\s+/g, " ").toLowerCase();
}

function validarDomicilio(formulario) {
  const errores = {};
  for (const [campo, mensaje] of Object.entries(OBLIGATORIOS_DOMICILIO)) {
    if (!String(formulario[campo] ?? "").trim()) errores[campo] = mensaje;
  }
  const errorPostal = validarCodigoPostal(formulario.codigoPostal);
  if (errorPostal) errores.codigoPostal = errorPostal;
  return errores;
}

// Compara el NIF con los donantes guardados sin revelar sus datos si el nombre no coincide.
function buscarDonanteExistente(formulario, donantes, errores) {
  const nif = normalizarNif(formulario.nif);
  const existente = donantes.find((d) => !d.suprimido && normalizarNif(d.nif) === nif); // un donante suprimido ya no se reconoce
  if (!existente) return null;
  if (normalizarNombre(existente.nombre) === normalizarNombre(formulario.nombre)) return existente;
  errores.nif = "No se ha podido registrar con este NIF. Revisa los datos o contacta con la entidad.";
  return null;
}

// Formulario de donar.html. Devuelve { errores, donanteExistente, importeCentimos }.
export function validarDonativoPublico(formulario, donantes, proyectos = []) {
  const errores = {};
  if (!String(formulario.nombre ?? "").trim()) errores.nombre = "Escribe tu nombre y apellidos o la razón social.";
  const errorNif = validarNif(formulario.nif, formulario.tipo);
  if (errorNif) errores.nif = errorNif;
  const donanteExistente = errorNif ? null : buscarDonanteExistente(formulario, donantes, errores);
  if (!donanteExistente) Object.assign(errores, validarDomicilio(formulario));
  const importe = convertirImporteACentimos(formulario.importe);
  if (importe.error) errores.importe = importe.error;
  if (!FORMAS_DE_PAGO_PUBLICAS.includes(formulario.formaPago)) errores.formaPago = "Elige una forma de pago.";
  const errorPeriodicidad = validarPeriodicidad(formulario.periodicidad);
  if (errorPeriodicidad) errores.periodicidad = errorPeriodicidad;
  const errorProyecto = validarProyecto(formulario.proyectoId, proyectos);
  if (errorProyecto) errores.proyectoId = errorProyecto;
  if (!formulario.consentimiento) errores.consentimiento = "Para donar tienes que aceptar el tratamiento de tus datos.";
  return { errores, donanteExistente, importeCentimos: importe.centimos };
}

// Fecha AAAA-MM-DD que existe en el calendario y no es futura (hoy = AAAA-MM-DD).
export function validarFecha(texto, hoy) {
  const error = "Escribe una fecha válida, por ejemplo 15/12/2026.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(texto ?? ""))) return error;
  const [anio, mes, dia] = texto.split("-").map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));
  const existe = fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia;
  if (!existe) return error;
  return texto > hoy ? "La fecha no puede ser futura." : "";
}

// Alta o edición de un donante desde la zona de la ONG. idEditado es el id del donante que se edita (o null).
// Devuelve { campo: error }. En la edición el consentimiento ya se dio, así que no se vuelve a pedir.
export function validarDonante(formulario, donantes, idEditado = null) {
  const errores = {};
  if (!String(formulario.nombre ?? "").trim()) errores.nombre = "Escribe el nombre y apellidos o la razón social.";
  const errorNif = validarNif(formulario.nif, formulario.tipo);
  if (errorNif) errores.nif = errorNif;
  const repetido = donantes.some((d) => !d.suprimido && d.id !== idEditado && normalizarNif(d.nif) === normalizarNif(formulario.nif));
  if (!errorNif && repetido) errores.nif = "Ya hay un donante con ese NIF.";
  Object.assign(errores, validarDomicilio(formulario));
  if (idEditado === null && !formulario.consentimiento) errores.consentimiento = "Para guardar el donante hay que marcar el consentimiento.";
  return errores;
}

// Donación registrada a mano. Devuelve { errores, importeCentimos }.
export function validarDonacion(formulario, donantes, hoy) {
  const errores = {};
  const elegido = donantes.find((d) => String(d.id) === String(formulario.donanteId));
  if (!elegido) errores.donanteId = "Elige un donante.";
  else if (elegido.suprimido) errores.donanteId = "No se pueden registrar donaciones de una persona cuyos datos se han suprimido.";
  const errorFecha = validarFecha(formulario.fecha, hoy);
  if (errorFecha) errores.fecha = errorFecha;
  const importe = convertirImporteACentimos(formulario.importe);
  if (importe.error) errores.importe = importe.error;
  if (!FORMAS_DE_PAGO_MANUALES.includes(formulario.formaPago)) errores.formaPago = "Elige una forma de pago.";
  return { errores, importeCentimos: importe.centimos };
}


function primerError(errores) {
  return Object.values(errores)[0] ?? "";
}

// Comprueba un fichero entero (demo o importado). Devuelve un texto de error o "" si todo es correcto.
// Reutiliza los validadores de la ficha, los donantes y las donaciones; un solo dato erróneo rechaza el fichero.
export function validarDatosImportados(datos, hoy) {
  if (!datos || !Array.isArray(datos.donantes) || !Array.isArray(datos.donaciones)) {
    return "El fichero no tiene el formato esperado.";
  }
  if (datos.version !== 1) return "Versión de copia no compatible.";
  const esObjeto = (x) => x !== null && typeof x === "object";
  if (!datos.donantes.every(esObjeto) || !datos.donaciones.every(esObjeto)) {
    return "El fichero no tiene el formato esperado.";
  }
  const idsDonantes = datos.donantes.map((d) => d.id);
  const idsDonaciones = datos.donaciones.map((d) => d.id);
  if (new Set(idsDonantes).size !== idsDonantes.length || new Set(idsDonaciones).size !== idsDonaciones.length) {
    return "Hay identificadores repetidos.";
  }
  const idsProyectos = (Array.isArray(datos.proyectos) ? datos.proyectos : []).map((p) => p?.id);
  const numericos = [...idsDonantes, ...idsDonaciones, ...idsProyectos].filter((id) => typeof id === "number");
  if (!Number.isInteger(datos.siguienteId) || datos.siguienteId <= Math.max(0, ...numericos)) {
    return "El siguiente identificador no es válido.";
  }
  if (datos.entidad !== null && datos.entidad !== undefined) {
    const errorEntidad = primerError(validarEntidad(datos.entidad));
    if (errorEntidad) return `Entidad: ${errorEntidad}`;
  }
  const errorProyectos = validarListaProyectos(datos.proyectos);
  if (errorProyectos) return errorProyectos;
  for (const donante of datos.donantes) {
    // Un donante suprimido está anonimizado: solo se exige su id.
    if (donante.suprimido === true) {
      if (donante.id === undefined || donante.id === null) return "Donante suprimido sin identificador.";
      continue;
    }
    const errorDonante = primerError(validarDonante(donante, datos.donantes, donante.id));
    if (errorDonante) return `Donante ${donante.nombre ?? ""}: ${errorDonante}`;
  }
  // Las donaciones de donantes suprimidos se conservan por obligación fiscal: se validan con un donante no suprimido.
  const donantesParaDonaciones = datos.donantes.map((d) => ({ ...d, suprimido: false }));
  for (const donacion of datos.donaciones) {
    const formulario = { ...donacion, importe: String((donacion.importeCentimos ?? 0) / 100) };
    const errorDonacion = primerError(validarDonacion(formulario, donantesParaDonaciones, hoy).errores);
    if (errorDonacion) return `Donación ${donacion.id}: ${errorDonacion}`;
    const errorProyecto = validarProyecto(donacion.proyectoId, datos.proyectos ?? []);
    if (errorProyecto) return `Donación ${donacion.id}: ${errorProyecto}`;
  }
  return "";
}

export const PERIODICIDADES = ["unica", "mensual"];

// Una donación sin periodicidad (anterior a esta mejora) se entiende como "unica".
export function validarPeriodicidad(valor) {
  return PERIODICIDADES.includes(valor ?? "unica") ? "" : "Elige si donas una vez o te haces socio.";
}
