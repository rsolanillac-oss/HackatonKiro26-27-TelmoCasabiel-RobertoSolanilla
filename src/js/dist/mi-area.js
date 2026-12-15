// Generado por scripts/empaquetar.mjs: no editar
(async () => {
// --- js/almacen.js ---
const __m0 = (() => {
// Único módulo que toca localStorage. Todos los datos van bajo una sola clave versionada.

const CLAVE = "donaciones.v1";

function datosVacios() {
  return { version: 1, siguienteId: 1, entidad: null, donantes: [], donaciones: [] };
}

function tieneFormatoValido(datos) {
  return datos && Array.isArray(datos.donantes) && Array.isArray(datos.donaciones) && Number.isInteger(datos.siguienteId);
}

// Devuelve { datos } o { error }. Nunca borra ni corrige lo guardado.
function leerDatos() {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (texto === null) return { datos: datosVacios() };
    const datos = JSON.parse(texto);
    return tieneFormatoValido(datos) ? { datos } : { error: "Los datos guardados no tienen el formato esperado." };
  } catch {
    return { error: "No se pueden leer los datos guardados en este navegador." };
  }
}

// true si ya existe algo bajo la clave, aunque no se pueda leer.
function hayClaveGuardada() {
  try {
    return localStorage.getItem(CLAVE) !== null;
  } catch {
    return true; // sin acceso al almacenamiento no se intenta escribir
  }
}

// Si el almacenamiento está lleno, setItem falla y lo anterior se queda como estaba.
function guardarDatos(datos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
    return {};
  } catch {
    return { error: "No se ha podido guardar: el almacenamiento del navegador está lleno o no está disponible." };
  }
}

function cerrarSesion() {
  try {
    if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("donaciones.sesion");
  } catch {
    // Sin sessionStorage no hay sesión que cerrar.
  }
}

function reemplazarDatos(datos) {
  cerrarSesion();
  return guardarDatos(datos);
}

function borrarTodo() {
  cerrarSesion();
  return guardarDatos(datosVacios()); // con la clave presente, la portada no vuelve a cargar la demo sola
}

// Preferencia de alto contraste. Va con su propia clave porque no es un dato de donaciones:
// así "Borrar todos los datos" no cambia cómo se ve la página.
const CLAVE_CONTRASTE = "donaciones.contraste";

function leerContraste() {
  try {
    return localStorage.getItem(CLAVE_CONTRASTE) === "si";
  } catch {
    return false;
  }
}

function guardarContraste(activo) {
  try {
    localStorage.setItem(CLAVE_CONTRASTE, activo ? "si" : "no");
  } catch {
    // Si no se puede guardar, el contraste sigue activo en esta página y ya está.
  }
}

const MENSAJE_DONANTE_SUPRIMIDO = "Este certificado no está disponible: los datos de la persona donante se han suprimido.";

// Un donante suprimido no muestra certificados, ni siquiera la copia ya emitida.
function puedeVerCertificado(donante) {
  return Boolean(donante) && !donante.suprimido;
}

// El donante con ese id si existe y no está suprimido; si no, null.
function donanteActivo(datos, donanteId) {
  const donante = datos?.donantes?.find((d) => d.id === donanteId);
  return puedeVerCertificado(donante) ? donante : null;
}

// Guarda la copia del certificado. Si falla el guardado, deja la copia anterior como estaba.
function emitirYGuardar(datos, clave, certificado, guardar = guardarDatos) {
  datos.certificadosEmitidos ??= {};
  const habiaAnterior = clave in datos.certificadosEmitidos;
  const anterior = datos.certificadosEmitidos[clave];
  datos.certificadosEmitidos[clave] = certificado;
  const { error } = guardar(datos);
  if (!error) return {};
  if (habiaAnterior) datos.certificadosEmitidos[clave] = anterior;
  else delete datos.certificadosEmitidos[clave];
  return { error };
}

// Entrega el siguiente identificador. La página debe guardar los datos después.
function siguienteId(datos) {
  const id = datos.siguienteId;
  datos.siguienteId = id + 1;
  return id;
}

return { datosVacios, leerDatos, hayClaveGuardada, guardarDatos, reemplazarDatos, borrarTodo, leerContraste, guardarContraste, MENSAJE_DONANTE_SUPRIMIDO, puedeVerCertificado, donanteActivo, emitirYGuardar, siguienteId };
})();

// --- js/cuenta.js ---
const __m1 = (() => {
// Cuenta del donante (Mi área): contraseña cifrada con PBKDF2 y estado de socio. Lógica pura.
// La contraseña nunca se guarda: solo se guardan la sal y el hash, en base64.

const ITERACIONES = 100000;
const BYTES_SAL = 16;
const BITS_HASH = 256;
const MINIMO_CONTRASENA = 8;

function aBase64(bytes) {
  return btoa(String.fromCharCode(...bytes));
}

function deBase64(texto) {
  return Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));
}

async function calcularHash(contrasena, sal) {
  const clave = await crypto.subtle.importKey("raw", new TextEncoder().encode(contrasena), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: ITERACIONES }, clave, BITS_HASH);
  return new Uint8Array(bits);
}

// Devuelve { sal, hash } en base64, con una sal aleatoria nueva.
async function crearCredencial(contrasena) {
  const sal = crypto.getRandomValues(new Uint8Array(BYTES_SAL));
  return { sal: aBase64(sal), hash: aBase64(await calcularHash(contrasena, sal)) };
}

async function comprobarCredencial(contrasena, credencial) {
  if (!credencial?.sal || !credencial?.hash) return false;
  const calculado = aBase64(await calcularHash(contrasena, deBase64(credencial.sal)));
  return calculado === credencial.hash;
}

// Texto de error o "".
function validarContrasena(contrasena) {
  return contrasena.length >= MINIMO_CONTRASENA ? "" : `La contraseña debe tener al menos ${MINIMO_CONTRASENA} caracteres.`;
}

// Es socio quien tiene alguna donación mensual y no se ha dado de baja.
function esSocio(datos, donanteId) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  const mensual = datos.donaciones.some((d) => d.donanteId === donanteId && d.periodicidad === "mensual");
  return Boolean(donante) && mensual && !donante.bajaSocio;
}

// La baja no borra donaciones ni certificados: solo marca la fecha.
function darDeBajaSocio(datos, donanteId, hoy) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  if (!donante || !esSocio(datos, donanteId)) return false;
  donante.bajaSocio = hoy;
  return true;
}

return { MINIMO_CONTRASENA, crearCredencial, comprobarCredencial, validarContrasena, esSocio, darDeBajaSocio };
})();

// --- js/formato.js ---
const __m2 = (() => {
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

function formatearEuros(centimos) {
  return formatoEuros.format(centimos / 100);
}

function formatearFecha(aaaaMmDd) {
  const [anio, mes, dia] = aaaaMmDd.split("-");
  return `${dia}/${mes}/${anio}`;
}

function formatearMes(aaaaMm) {
  const [anio, mes] = aaaaMm.split("-").map(Number);
  return formatoMes.format(new Date(Date.UTC(anio, mes - 1, 1)));
}

function formatearFormaDePago(clave) {
  return FORMAS_DE_PAGO[clave] ?? clave;
}

// Solo para listados: deja visibles 4 cifras. En la ficha y el certificado va completo.
function enmascararNif(nif) {
  return `***${nif.slice(3, 7)}**`;
}


// Fecha de hoy en hora local, como AAAA-MM-DD.
function fechaDeHoy() {
  const hoy = new Date();
  const mes = String(hoy.getMonth() + 1).padStart(2, "0");
  const dia = String(hoy.getDate()).padStart(2, "0");
  return `${hoy.getFullYear()}-${mes}-${dia}`;
}

function formatearPeriodicidad(periodicidad) {
  return periodicidad === "mensual" ? "Mensual (socio)" : "Una vez";
}

return { formatearEuros, formatearFecha, formatearMes, formatearFormaDePago, enmascararNif, fechaDeHoy, formatearPeriodicidad };
})();

// --- js/privacidad-datos.js ---
const __m3 = (() => {
// Derechos sobre los datos personales: descargar y suprimir los datos de un donante (lógica pura).

const MENSAJE_SUPRESION =
  "Se borrarán el nombre y el domicilio de esta persona. Los certificados ya emitidos y los datos necesarios para las obligaciones fiscales (NIF, donaciones y consentimiento) se conservan bloqueados y no se pueden usar para otra cosa. ¿Seguro?";

const NOMBRE_SUPRIMIDO = "Donante suprimido";

function certificadosDelDonante(datos, donanteId, donaciones) {
  const resultado = {};
  const idsDeDonaciones = donaciones.map((d) => `d${d.id}`);
  for (const [clave, certificado] of Object.entries(datos.certificadosEmitidos ?? {})) {
    if (idsDeDonaciones.includes(clave) || clave.startsWith(`a${donanteId}-`)) resultado[clave] = certificado;
  }
  return resultado;
}

// Todo lo guardado de una persona: su ficha, sus donaciones y sus certificados. null si no existe.
function exportarDatosDelDonante(datos, donanteId) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  if (!donante) return null;
  const donaciones = datos.donaciones.filter((d) => d.donanteId === donanteId);
  const { credencial, ...fichaSinCredencial } = donante; // la sal y el hash no se entregan
  return { donante: fichaSinCredencial, donaciones, certificadosEmitidos: certificadosDelDonante(datos, donanteId, donaciones) };
}

// Vacía lo que no hace falta conservar. Se queda el NIF, el consentimiento, las donaciones y los certificados.
function suprimirDatosDelDonante(datos, donanteId) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  if (!donante) return false;
  donante.nombre = NOMBRE_SUPRIMIDO;
  donante.direccion = "";
  donante.codigoPostal = "";
  donante.municipio = "";
  donante.provincia = "";
  donante.suprimido = true;
  delete donante.credencial; // sin contraseña no se puede volver a entrar en Mi área
  return true;
}

return { MENSAJE_SUPRESION, exportarDatosDelDonante, suprimirDatosDelDonante };
})();

// --- js/resumen.js ---
const __m4 = (() => {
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

function calcularResumen(datos) {
  const donaciones = datos.donaciones ?? [];
  return {
    totalCentimos: donaciones.reduce((suma, d) => suma + d.importeCentimos, 0),
    numDonantes: (datos.donantes ?? []).length,
    numDonaciones: donaciones.length,
    porMes: anadirPorcentajes(agruparPorMes(donaciones)),
  };
}

// Donaciones de un donante (de la más reciente a la más antigua) y sus totales por año.
function historicoDelDonante(donaciones, donanteId) {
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

return { calcularResumen, historicoDelDonante };
})();

// --- js/proyectos.js ---
const __m5 = (() => {
// Proyectos de la ONG y su progreso (lógica pura). Todo en céntimos.

const EJES = [
  { id: "alimentacion", nombre: "Alimentación" },
  { id: "educacion", nombre: "Educación" },
  { id: "salud", nombre: "Salud" },
  { id: "igualdad", nombre: "Igualdad" },
  { id: "emprendimiento", nombre: "Emprendimiento" },
];

function nombreDelEje(ejeId) {
  return EJES.find((eje) => eje.id === ejeId)?.nombre ?? "";
}

function recaudadoDelProyecto(donaciones, proyectoId) {
  return donaciones
    .filter((d) => d.proyectoId === proyectoId)
    .reduce((suma, d) => suma + d.importeCentimos, 0);
}

// La barra no pasa del 100 %, pero el dinero recaudado sí se muestra entero.
// Se redondea hacia abajo: 99,99 % no debe verse como 100 %.
function calcularPorcentaje(recaudadoCentimos, objetivoCentimos) {
  if (!(objetivoCentimos > 0)) return 0;
  return Math.min(100, Math.floor((recaudadoCentimos * 100) / objetivoCentimos));
}

function calcularProgreso(proyecto, donaciones) {
  const recaudadoCentimos = recaudadoDelProyecto(donaciones, proyecto.id);
  const porcentaje = calcularPorcentaje(recaudadoCentimos, proyecto.objetivoCentimos);
  return { recaudadoCentimos, objetivoCentimos: proyecto.objetivoCentimos, porcentaje };
}

function progresoDeProyectos(datos) {
  return (datos.proyectos ?? []).map((proyecto) => ({ ...proyecto, ...calcularProgreso(proyecto, datos.donaciones) }));
}

// Sin proyecto elegido ("" o sin dato) significa "Donde más se necesite".
function validarProyecto(proyectoId, proyectos) {
  if (proyectoId === undefined || proyectoId === null || proyectoId === "") return "";
  return proyectos.some((p) => p.id === proyectoId) ? "" : "Elige un proyecto de la lista o «Donde más se necesite».";
}

function validarUnProyecto(proyecto, anteriores) {
  if (!/^[a-z0-9-]+$/.test(String(proyecto.id ?? ""))) return "cada proyecto necesita un identificador con letras minúsculas, números y guiones.";
  if (anteriores.includes(proyecto.id)) return `el identificador «${proyecto.id}» está repetido.`;
  if (!String(proyecto.titulo ?? "").trim()) return `el proyecto «${proyecto.id}» necesita título.`;
  if (!nombreDelEje(proyecto.eje)) return `el proyecto «${proyecto.id}» tiene un eje desconocido.`;
  if (!String(proyecto.descripcion ?? "").trim()) return `el proyecto «${proyecto.id}» necesita descripción.`;
  if (!Number.isInteger(proyecto.objetivoCentimos) || proyecto.objetivoCentimos <= 0) return `el objetivo de «${proyecto.id}» debe ser un importe positivo.`;
  return "";
}

// Devuelve un texto de error o "" si la lista es correcta.
function validarListaProyectos(proyectos) {
  if (proyectos === undefined) return "";
  if (!Array.isArray(proyectos)) return "Proyectos: la lista no tiene el formato esperado.";
  const ids = [];
  for (const proyecto of proyectos) {
    const error = validarUnProyecto(proyecto, ids);
    if (error) return `Proyectos: ${error}`;
    ids.push(proyecto.id);
  }
  return "";
}

return { EJES, nombreDelEje, recaudadoDelProyecto, calcularPorcentaje, calcularProgreso, progresoDeProyectos, validarProyecto, validarListaProyectos };
})();

// --- js/validacion.js ---
const __m6 = (() => {
// Validación (lógica pura). Cada función devuelve un texto de error o "" si todo va bien.
const { validarListaProyectos, validarProyecto } = __m5;

const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE";
const LETRAS_JURIDICA = "ABCDEFGHJNPQRSUVW";
const CONTROL_POR_LETRA = "JABCDEFGHI";

function normalizarNif(texto) {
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
function tipoDeNif(texto) {
  const nif = normalizarNif(texto);
  if (esDniValido(nif)) return "dni";
  if (esNieValido(nif)) return "nie";
  if (esJuridicaValida(nif)) return "juridica";
  return "";
}

function validarNif(texto, tipoPersona) {
  if (!normalizarNif(texto)) return "Escribe el NIF.";
  const tipo = tipoDeNif(texto);
  if (tipoPersona === "juridica") {
    return tipo === "juridica" ? "" : "Escribe un NIF de empresa o entidad válido, por ejemplo G12345674.";
  }
  return tipo === "dni" || tipo === "nie" ? "" : "Escribe un DNI o NIE válido, por ejemplo 12345678Z.";
}

const ERROR_IMPORTE = "El importe debe ser mayor que 0 y tener como máximo 2 decimales, por ejemplo 25,50.";

// Los importes van en céntimos (enteros) para evitar errores de redondeo.
function convertirImporteACentimos(texto) {
  const limpio = String(texto ?? "").trim();
  if (!/^\d+([.,]\d{1,2})?$/.test(limpio)) return { error: ERROR_IMPORTE };
  const [euros, decimales = ""] = limpio.replace(",", ".").split(".");
  const centimos = Number(euros) * 100 + Number(decimales.padEnd(2, "0"));
  return centimos > 0 ? { centimos } : { error: ERROR_IMPORTE };
}


function validarCodigoPostal(texto) {
  return /^\d{5}$/.test(String(texto ?? "").trim()) ? "" : "El código postal debe tener 5 números, por ejemplo 28001.";
}

function validarCorreo(texto) {
  const correo = String(texto ?? "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) ? "" : "Escribe un correo válido, por ejemplo contacto@entidad.org.";
}

// Quita espacios y el prefijo +34 para dejar solo los 9 números.
function normalizarTelefono(texto) {
  return String(texto ?? "").replace(/\s/g, "").replace(/^\+34/, "");
}

function validarTelefono(texto) {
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

function validarLogo(logo, logoAlt) {
  if (!logo) return "";
  if (!TIPOS_DE_LOGO.test(logo)) return "El logo debe ser una imagen PNG, JPEG, WebP o SVG.";
  if (bytesDelLogo(logo) > MAXIMO_LOGO_BYTES) return "El logo pesa más de 200 KB. Elige una imagen más pequeña.";
  if (!String(logoAlt ?? "").trim()) return "Describe el logo con un texto alternativo.";
  return "";
}

// Devuelve { campo: error } solo con los campos erróneos.
function validarEntidad(entidad) {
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

const FORMAS_DE_PAGO_PUBLICAS = ["transferencia", "tarjeta", "bizum"];
const FORMAS_DE_PAGO_MANUALES = ["transferencia", "domiciliacion", "tarjeta", "bizum", "efectivo"];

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
function validarDonativoPublico(formulario, donantes, proyectos = []) {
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
function validarFecha(texto, hoy) {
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
function validarDonante(formulario, donantes, idEditado = null) {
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
function validarDonacion(formulario, donantes, hoy) {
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
function validarDatosImportados(datos, hoy) {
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

const PERIODICIDADES = ["unica", "mensual"];

// Una donación sin periodicidad (anterior a esta mejora) se entiende como "unica".
function validarPeriodicidad(valor) {
  return PERIODICIDADES.includes(valor ?? "unica") ? "" : "Elige si donas una vez o te haces socio.";
}

return { normalizarNif, tipoDeNif, validarNif, convertirImporteACentimos, validarCodigoPostal, validarCorreo, normalizarTelefono, validarTelefono, validarLogo, validarEntidad, FORMAS_DE_PAGO_PUBLICAS, FORMAS_DE_PAGO_MANUALES, validarDonativoPublico, validarFecha, validarDonante, validarDonacion, validarDatosImportados, PERIODICIDADES, validarPeriodicidad };
})();

// --- js/impacto.js ---
const __m7 = (() => {
// Impacto social: equivalencias del dinero en ejemplos concretos (lógica pura).

const AVISO_EQUIVALENCIAS = "Equivalencias ficticias para la demostración";

// De menos a más euros. El importe va en euros enteros y se compara en céntimos.
const EQUIVALENCIAS = [
  { euros: 15, texto: "un kit de material escolar" },
  { euros: 30, texto: "un mes de un vaso de leche al día para un niño de casa de acogida" },
  { euros: 60, texto: "material educativo para cuatro estudiantes" },
  { euros: 150, texto: "parte de una beca agrícola" },
];

// Solo devuelve las equivalencias que caben al menos una vez, con cuántas veces caben.
function calcularEquivalencias(importeCentimos) {
  return EQUIVALENCIAS
    .map((e) => ({ ...e, veces: Math.floor(importeCentimos / (e.euros * 100)) }))
    .filter((e) => e.veces >= 1);
}


// Cada frase es una alternativa: el mismo dinero se gasta en una cosa o en otra, no en todas.
function fraseEquivalencia(e) {
  const veces = e.veces === 1 ? "1 vez" : `${e.veces} veces`;
  return `O bien, equivale a ${veces} ${e.texto} (${e.euros} € cada uno).`;
}

return { AVISO_EQUIVALENCIAS, EQUIVALENCIAS, calcularEquivalencias, fraseEquivalencia };
})();

// --- js/paginas/contraste.js ---
const __m8 = (() => {
// Interruptor de alto contraste: se pone en la cabecera de todas las páginas y recuerda la preferencia.
const { guardarContraste, leerContraste } = __m0;

function aplicar(boton, activo) {
  document.documentElement.classList.toggle("alto-contraste", activo);
  boton.setAttribute("aria-pressed", String(activo)); // el texto no cambia: el estado lo dice aria-pressed
}

function crearBoton() {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "secundario";
  boton.textContent = "Alto contraste";
  return boton;
}

function iniciar() {
  const cabecera = document.querySelector("header");
  if (!cabecera) return;
  const boton = crearBoton();
  const parrafo = document.createElement("p");
  parrafo.append(boton);
  (cabecera.querySelector(".contenedor") ?? cabecera).append(parrafo);
  aplicar(boton, leerContraste());
  boton.addEventListener("click", () => {
    const activo = boton.getAttribute("aria-pressed") !== "true";
    aplicar(boton, activo);
    guardarContraste(activo);
  });
}

iniciar();

return {  };
})();

// --- js/paginas/menu.js ---
const __m9 = (() => {
// Menú hamburguesa de la cabecera pública. Se crea con JS para que sin JS la página quede igual.
function iniciarMenu() {
  const nav = document.querySelector(".cabecera-publica nav");
  if (!nav) return;
  const lista = nav.querySelector("ul");
  if (!lista) return;
  if (!lista.id) lista.id = "menu-principal";

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-menu";
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", lista.id);
  boton.textContent = "Menú";
  nav.parentNode.insertBefore(boton, nav);
  document.documentElement.classList.add("menu-js");

  function poner(abierto) {
    boton.setAttribute("aria-expanded", String(abierto));
    nav.classList.toggle("abierto", abierto);
  }

  boton.addEventListener("click", () => {
    poner(boton.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) poner(false);
  });
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && nav.classList.contains("abierto")) {
      poner(false);
      boton.focus();
    }
  });
}

iniciarMenu();

return {  };
})();

// --- js/paginas/comun.js ---
const __m10 = (() => {
// Funciones de página compartidas por varias pantallas.
const { leerDatos, datosVacios } = __m0;
const { formatearEuros } = __m2;
const { AVISO_EQUIVALENCIAS, EQUIVALENCIAS, calcularEquivalencias, fraseEquivalencia } = __m7;



// Escribe un mensaje en la zona role="status" para que lo lea el lector de pantalla.
function anunciar(mensaje) {
  const zona = document.querySelector('[role="status"]');
  if (zona) zona.textContent = mensaje;
}

// Marca con aria-current="page" el enlace del menú que apunta a esta página.
function marcarPaginaActual() {
  const actual = location.pathname.split("/").pop() || "index.html";
  const enlace = document.querySelector(`nav a[href="${actual}"]`);
  if (enlace) enlace.setAttribute("aria-current", "page");
}

function crearBoton(texto, valor, secundario) {
  const boton = document.createElement("button");
  boton.value = valor;
  boton.textContent = texto;
  if (secundario) boton.className = "secundario";
  return boton;
}

// Pregunta en un <dialog> y devuelve una promesa con true (sí) o false (cancelar o Escape).
function confirmar(texto) {
  return new Promise((resolver) => {
    const dialogo = document.createElement("dialog");
    const formulario = document.createElement("form");
    formulario.method = "dialog";
    const pregunta = document.createElement("p");
    pregunta.textContent = texto;
    const cancelar = crearBoton("Cancelar", "no", true);
    cancelar.autofocus = true; // el foco inicial va a la opción segura, porque se confirman acciones destructivas
    formulario.append(pregunta, crearBoton("Sí, continuar", "si"), cancelar);
    dialogo.append(formulario);
    dialogo.addEventListener("close", () => {
      dialogo.remove();
      resolver(dialogo.returnValue === "si");
    });
    document.body.append(dialogo);
    dialogo.showModal();
  });
}

// Devuelve los datos para modificarlos, o null si están dañados y la persona no quiere empezar de cero.
async function datosParaGuardar() {
  const { datos, error } = leerDatos();
  if (!error) return datos;
  const empezar = await confirmar(`${error} ¿Quieres empezar de cero? Se perderán los datos que no se pueden leer.`);
  return empezar ? datosVacios() : null;
}

function quitarErrores(formulario) {
  formulario.querySelectorAll(".error").forEach((p) => p.remove());
  formulario.querySelectorAll("[aria-invalid]").forEach((campo) => {
    campo.removeAttribute("aria-invalid");
    campo.removeAttribute("aria-describedby");
  });
  formulario.querySelector(".resumen-errores")?.remove();
}

function pintarErrorJuntoAlCampo(campo, texto) {
  const aviso = document.createElement("p");
  aviso.className = "error";
  aviso.id = `error-${campo.name}`;
  aviso.textContent = texto;
  campo.insertAdjacentElement("afterend", aviso);
  campo.setAttribute("aria-invalid", "true");
  campo.setAttribute("aria-describedby", aviso.id);
}

// errores = { nombreDelCampo: "texto del error" }. Con errores, el foco va al resumen.
function mostrarErrores(formulario, errores) {
  quitarErrores(formulario);
  const lista = document.createElement("ul");
  for (const [nombre, texto] of Object.entries(errores)) {
    const campo = formulario.elements[nombre];
    if (!campo) continue;
    pintarErrorJuntoAlCampo(campo, texto);
    const item = document.createElement("li");
    const enlace = document.createElement("a");
    enlace.href = `#${campo.id}`;
    enlace.textContent = texto;
    item.append(enlace);
    lista.append(item);
  }
  if (!lista.children.length) return;
  const resumen = document.createElement("div");
  resumen.className = "resumen-errores";
  resumen.tabIndex = -1;
  const titulo = document.createElement("h2");
  titulo.textContent = "Hay datos que corregir";
  resumen.append(titulo, lista);
  formulario.prepend(resumen);
  resumen.focus();
}

// Descarga un objeto como fichero JSON. Se genera en el navegador y no se envía a ningún sitio.
function descargarJson(nombreFichero, objeto) {
  const fichero = new Blob([JSON.stringify(objeto, null, 2)], { type: "application/json;charset=utf-8" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(fichero);
  enlace.download = nombreFichero;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

// Pinta las equivalencias de un importe en la sección #impacto (panel y pantalla tras donar).
// Cada una va escrita en texto, con su importe y las veces que cabe.
function pintarImpacto(introduccion, importeCentimos) {
  document.getElementById("impacto-intro").textContent = introduccion;
  document.getElementById("impacto-aviso").textContent = AVISO_EQUIVALENCIAS;
  const lista = document.getElementById("lista-impacto");
  lista.replaceChildren();
  const equivalencias = calcularEquivalencias(importeCentimos);
  if (equivalencias.length === 0) {
    const vacio = document.createElement("li");
    vacio.textContent = `Todavía no se alcanza ninguna equivalencia: la más pequeña es de ${formatearEuros(EQUIVALENCIAS[0].euros * 100)}.`;
    lista.append(vacio);
  }
  for (const e of equivalencias) {
    const item = document.createElement("li");
    item.textContent = fraseEquivalencia(e);
    lista.append(item);
  }
  document.getElementById("impacto").hidden = false;
}

// En la zona pública, sustituye "Gestor de donaciones" por el logo y la denominación.
function pintarCabeceraPublica(entidad) {
  if (entidad?.denominacion) {
    document.querySelectorAll(".nombre-entidad").forEach((sitio) => { sitio.textContent = entidad.denominacion; });
  }
  const marca = document.getElementById("marca");
  if (!marca || !entidad || !entidad.denominacion) return;
  marca.textContent = "";
  if (entidad.logo) {
    const logo = document.createElement("img");
    logo.src = entidad.logo; // ya validado al guardar la ficha
    logo.alt = entidad.logoAlt;
    marca.append(logo);
  }
  marca.append(entidad.denominacion);
}

return { anunciar, marcarPaginaActual, confirmar, datosParaGuardar, mostrarErrores, descargarJson, pintarImpacto, pintarCabeceraPublica };
})();

// --- js/paginas/demo.js ---
const __m11 = (() => {
// Carga de los datos de demostración, compartida por la gestión y las páginas públicas.
const { hayClaveGuardada, reemplazarDatos } = __m0;
const { validarDatosImportados } = __m6;
const { fechaDeHoy } = __m2;
const { anunciar } = __m10;

// Con doble clic (file://) el fetch está bloqueado: los datos llegan en dist/datos-demo.js.
async function descargarDemo() {
  if (globalThis.DATOS_DEMO) return globalThis.DATOS_DEMO;
  const respuesta = await fetch("../data/demo.json");
  if (!respuesta.ok) throw new Error("No se encuentra el fichero de demostración.");
  return respuesta.json();
}

// Descarga, valida y guarda data/demo.json. Devuelve un texto de error o nada.
async function cargarDemoDesdeFichero() {
  try {
    const demo = await descargarDemo();
    const errorDeFormato = validarDatosImportados(demo, fechaDeHoy());
    if (errorDeFormato) throw new Error(errorDeFormato);
    return reemplazarDatos(demo).error;
  } catch (fallo) {
    return `No se han podido cargar los datos de demostración. ${fallo.message}`;
  }
}

// Solo si la clave no existe: nunca pisa datos guardados (ni datos dañados).
// Devuelve true si ha cargado la demo, para que la página se pinte después.
async function cargarDemoSiNoHayDatos() {
  if (hayClaveGuardada()) return false;
  const error = await cargarDemoDesdeFichero();
  anunciar(error ?? "Se han cargado datos de demostración ficticios.");
  return !error;
}

return { cargarDemoDesdeFichero, cargarDemoSiNoHayDatos };
})();

// --- js/paginas/mi-area.js ---
// Mi área del donante: entra con NIF y contraseña y ve sus donaciones, certificados y derechos sobre sus datos.
const { donanteActivo, leerDatos, guardarDatos } = __m0;
const { comprobarCredencial, darDeBajaSocio, esSocio } = __m1;
const { fechaDeHoy, formatearEuros, formatearFecha, formatearPeriodicidad } = __m2;
const { MENSAJE_SUPRESION, exportarDatosDelDonante, suprimirDatosDelDonante } = __m3;
const { historicoDelDonante } = __m4;
const { normalizarNif } = __m6;
const { anunciar, confirmar, descargarJson, pintarImpacto } = __m10;
const { cargarDemoSiNoHayDatos } = __m11;

const CLAVE_SESION = "donaciones.sesion"; // solo el id del donante, y solo mientras dura la pestaña
const formulario = document.getElementById("formulario-acceso");
const MENSAJE_ERROR = "NIF o contraseña incorrectos";

function mostrar(id, visible) {
  document.getElementById(id).hidden = !visible;
}

function crearCelda(etiqueta, contenido, esCabecera) {
  const celda = document.createElement(esCabecera ? "th" : "td");
  if (esCabecera) celda.scope = "row";
  celda.dataset.label = etiqueta;
  if (typeof contenido === "string") celda.textContent = contenido;
  else celda.append(contenido);
  return celda;
}

function crearEnlace(texto, destino, textoAria) {
  const enlace = document.createElement("a");
  enlace.href = destino;
  enlace.textContent = texto;
  enlace.setAttribute("aria-label", textoAria);
  return enlace;
}

function pintarTabla(historico) {
  document.getElementById("sin-donaciones").hidden = historico.donaciones.length > 0;
  document.getElementById("tabla-donaciones").hidden = historico.donaciones.length === 0;
  const cuerpo = document.querySelector("#tabla-donaciones tbody");
  cuerpo.replaceChildren();
  for (const d of historico.donaciones) {
    const certificado = crearEnlace("Ver certificado", `certificado.html?donacion=${d.id}`, `Ver certificado del ${formatearFecha(d.fecha)}`);
    const fila = document.createElement("tr");
    fila.append(
      crearCelda("Fecha", formatearFecha(d.fecha), true),
      crearCelda("Importe", formatearEuros(d.importeCentimos)),
      crearCelda("Periodicidad", formatearPeriodicidad(d.periodicidad)),
      crearCelda("Certificado", certificado),
    );
    cuerpo.append(fila);
  }
}

function pintarCertificadosAnuales(donante, porAnio) {
  const lista = document.getElementById("lista-anuales");
  lista.replaceChildren();
  for (const fila of porAnio) {
    const item = document.createElement("li");
    item.append(crearEnlace(`Certificado anual ${fila.anio}`, `certificado.html?donante=${donante.id}&ejercicio=${fila.anio}`, `Certificado anual del ejercicio ${fila.anio}`));
    lista.append(item);
  }
}

function pintarArea(datos, donante) {
  const historico = historicoDelDonante(datos.donaciones, donante.id);
  const socio = esSocio(datos, donante.id);
  document.getElementById("saludo").textContent = `Hola, ${donante.nombre}`;
  document.getElementById("total-donado").textContent = formatearEuros(historico.totalCentimos);
  document.getElementById("num-donaciones").textContent = String(historico.donaciones.length);
  document.getElementById("es-socio").textContent = socio ? "Sí" : "No";
  mostrar("baja-socio", socio);
  if (historico.totalCentimos > 0) pintarImpacto("Con lo que has donado:", historico.totalCentimos);
  else mostrar("impacto", false);
  pintarTabla(historico);
  pintarCertificadosAnuales(donante, historico.porAnio);
}

// Devuelve { datos, donante } de la sesión abierta, o null si no hay sesión o ya no es válida.
function leerSesion() {
  const id = Number(sessionStorage.getItem(CLAVE_SESION));
  const { datos } = leerDatos();
  const donante = donanteActivo(datos, id);
  return donante ? { datos, donante } : null;
}

function mostrarArea() {
  const sesion = leerSesion();
  mostrar("acceso", !sesion);
  mostrar("area", Boolean(sesion));
  if (!sesion) return;
  pintarArea(sesion.datos, sesion.donante);
  document.getElementById("saludo").focus();
}

function mostrarErrorDeAcceso() {
  const error = document.getElementById("error-acceso");
  error.textContent = MENSAJE_ERROR; // el mismo texto sea cual sea el fallo
  error.hidden = false;
}

async function entrar(evento) {
  evento.preventDefault();
  const { datos } = leerDatos();
  const nif = normalizarNif(formulario.elements.nif.value);
  const donante = datos?.donantes.find((d) => d.nif === nif && !d.suprimido);
  const valida = await comprobarCredencial(formulario.elements.contrasena.value, donante?.credencial);
  formulario.elements.contrasena.value = "";
  if (!valida || !donanteActivo(leerDatos().datos, donante.id)) return mostrarErrorDeAcceso();
  sessionStorage.setItem(CLAVE_SESION, String(donante.id));
  document.getElementById("error-acceso").hidden = true;
  mostrarArea();
}

function cerrarSesion(mensaje) {
  sessionStorage.removeItem(CLAVE_SESION);
  mostrarArea();
  anunciar(mensaje);
}

function descargarMisDatos() {
  const sesion = leerSesion();
  if (!sesion) return;
  descargarJson(`mis-datos-${sesion.donante.id}.json`, exportarDatosDelDonante(sesion.datos, sesion.donante.id));
  anunciar("Descargados tus datos.");
}

async function suprimirMisDatos() {
  if (!leerSesion() || !(await confirmar(MENSAJE_SUPRESION))) return;
  const sesion = leerSesion(); // el diálogo pudo tardar: se vuelven a leer los datos y la sesión
  if (!sesion) return cerrarSesion("Tu sesión ya no es válida.");
  suprimirDatosDelDonante(sesion.datos, sesion.donante.id);
  const { error } = guardarDatos(sesion.datos);
  if (error) return anunciar(error);
  cerrarSesion("Tus datos se han suprimido. Se conservan bloqueados los certificados emitidos y los datos fiscales.");
}

async function darmeDeBaja() {
  if (!leerSesion() || !(await confirmar("¿Seguro que quieres darte de baja como socio? Tus donaciones y certificados se conservan."))) return;
  const sesion = leerSesion(); // datos y sesión actuales, no los de antes del diálogo
  if (!sesion) return cerrarSesion("Tu sesión ya no es válida.");
  darDeBajaSocio(sesion.datos, sesion.donante.id, fechaDeHoy());
  const { error } = guardarDatos(sesion.datos);
  if (error) return anunciar(error);
  pintarArea(sesion.datos, sesion.donante);
  anunciar("Te has dado de baja como socio.");
}

formulario.addEventListener("submit", entrar);
document.getElementById("cerrar-sesion").addEventListener("click", () => cerrarSesion("Has cerrado la sesión."));
document.getElementById("descargar-datos").addEventListener("click", descargarMisDatos);
document.getElementById("suprimir-datos").addEventListener("click", suprimirMisDatos);
document.getElementById("baja-socio").addEventListener("click", darmeDeBaja);
await cargarDemoSiNoHayDatos(); // antes de pintar, para que la página ya vea los datos
mostrarArea();

})();
