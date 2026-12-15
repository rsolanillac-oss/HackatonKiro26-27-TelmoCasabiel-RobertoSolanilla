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

// --- js/formato.js ---
const __m1 = (() => {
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

// --- js/certificado.js ---
const __m2 = (() => {
// Contenido del certificado del artículo 24 de la Ley 49/2002 (lógica pura).
const { formatearEuros, formatearFecha, formatearFormaDePago } = __m1;

const MENCION_MECENAZGO =
  "La entidad está incluida entre las entidades beneficiarias del mecenazgo reguladas en el artículo 16 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo";

const MENCION_IRREVOCABLE =
  "La donación tiene carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones";

const RESTO_IRREVOCABLE = "tienen carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles que regulan la revocación de donaciones";

// En el certificado anual hay varias donaciones, así que la mención va en plural.
const MENCION_IRREVOCABLE_ANUAL = `Las donaciones ${RESTO_IRREVOCABLE}`;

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
function camposQueFaltan(entidad) {
  const faltan = Object.entries(CAMPOS_OBLIGATORIOS)
    .filter(([clave]) => !String(entidad?.[clave] ?? "").trim())
    .map(([, texto]) => texto);
  if (!entidad?.acogidaLey49) faltan.push("Acogida al régimen fiscal de la Ley 49/2002");
  return faltan;
}

// Año de la donación y su id: la misma donación siempre tiene el mismo número.
function numeroDeCertificado(donacion) {
  return `${donacion.fecha.slice(0, 4)}-${String(donacion.id).padStart(4, "0")}`;
}

function armarCertificado(entidad, donante, donacion, hoy) {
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
function donacionesDelEjercicio(donaciones, donanteId, ejercicio) {
  return donaciones
    .filter((d) => d.donanteId === donanteId && d.fecha.startsWith(`${ejercicio}-`))
    .sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id - b.id);
}

function numeroDeCertificadoAnual(donanteId, ejercicio) {
  return `${ejercicio}-A-${String(donanteId).padStart(4, "0")}`;
}

// Mismo contenido del artículo 24 que el individual, con la lista de donaciones y la suma total.
function armarCertificadoAnual(entidad, donante, donaciones, ejercicio, hoy) {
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
function textoParaLeer(c) {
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

return { MENCION_MECENAZGO, MENCION_IRREVOCABLE, MENCION_IRREVOCABLE_ANUAL, camposQueFaltan, numeroDeCertificado, armarCertificado, donacionesDelEjercicio, numeroDeCertificadoAnual, armarCertificadoAnual, textoParaLeer };
})();

// --- js/cuenta.js ---
const __m3 = (() => {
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

// --- js/proyectos.js ---
const __m4 = (() => {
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
const __m5 = (() => {
// Validación (lógica pura). Cada función devuelve un texto de error o "" si todo va bien.
const { validarListaProyectos, validarProyecto } = __m4;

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
const __m6 = (() => {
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
const __m7 = (() => {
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
const __m8 = (() => {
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
const __m9 = (() => {
// Funciones de página compartidas por varias pantallas.
const { leerDatos, datosVacios } = __m0;
const { formatearEuros } = __m1;
const { AVISO_EQUIVALENCIAS, EQUIVALENCIAS, calcularEquivalencias, fraseEquivalencia } = __m6;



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
const __m10 = (() => {
// Carga de los datos de demostración, compartida por la gestión y las páginas públicas.
const { hayClaveGuardada, reemplazarDatos } = __m0;
const { validarDatosImportados } = __m5;
const { fechaDeHoy } = __m1;
const { anunciar } = __m9;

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

// --- js/paginas/donar.js ---
// Página pública de donación: se genera con la ficha y guarda donante y donación (pago simulado).
const { leerDatos, guardarDatos, siguienteId } = __m0;
const { camposQueFaltan } = __m2;
const { crearCredencial, validarContrasena } = __m3;
const { fechaDeHoy } = __m1;
const { validarProyecto } = __m4;
const { convertirImporteACentimos, normalizarNif, normalizarTelefono, validarDonativoPublico } = __m5;
const { anunciar, mostrarErrores, pintarCabeceraPublica } = __m9;
const { cargarDemoSiNoHayDatos } = __m10;

const VERSION_POLITICA = "1.0";
const formulario = document.getElementById("formulario-donar");
const botonesImporte = document.querySelectorAll("[data-importe]");

function mostrar(id, visible) {
  document.getElementById(id).hidden = !visible;
}

function pintarDatosDeLaEntidad(entidad) {
  document.getElementById("titulo").textContent = `Dona a ${entidad.denominacion}`;
  document.getElementById("mision").textContent = entidad.mision;
  document.getElementById("responsable").textContent = entidad.denominacion;
  const logo = document.getElementById("logo-donar");
  if (entidad.logo) {
    logo.src = entidad.logo; // ya validado al guardar la ficha
    logo.alt = entidad.logoAlt;
    logo.hidden = false;
  }
  const correo = document.getElementById("enlace-correo");
  correo.textContent = entidad.correo;
  correo.href = `mailto:${entidad.correo}`;
  const telefono = document.getElementById("enlace-telefono");
  telefono.textContent = entidad.telefono;
  telefono.href = `tel:+34${normalizarTelefono(entidad.telefono)}`;
  document.getElementById("fecha-hoy").textContent = new Date().toLocaleDateString("es-ES");
}

// El botón elegido lleva aria-pressed="true"; si el importe escrito no coincide con ninguno, ninguno queda marcado.
function marcarBotonElegido() {
  const { centimos } = convertirImporteACentimos(formulario.elements.importe.value);
  for (const boton of botonesImporte) {
    boton.setAttribute("aria-pressed", String(centimos === Number(boton.dataset.importe) * 100));
  }
}

function elegirImporte(boton) {
  formulario.elements.importe.value = boton.dataset.importe;
  marcarBotonElegido();
}

function cambiarEtiquetaDeNombre() {
  const juridica = formulario.elements.tipo.value === "juridica";
  document.getElementById("etiqueta-nombre").textContent = juridica ? "Razón social (obligatorio)" : "Nombre y apellidos (obligatorio)";
}

function leerFormulario() {
  const campos = ["tipo", "nombre", "nif", "direccion", "codigoPostal", "municipio", "provincia", "importe", "formaPago", "proyectoId"];
  const valores = {};
  for (const campo of campos) valores[campo] = formulario.elements[campo].value.trim();
  valores.consentimiento = formulario.elements.consentimiento.checked;
  valores.periodicidad = formulario.elements.periodicidad.value;
  valores.crearArea = formulario.elements.crearArea.checked;
  valores.contrasena = formulario.elements.contrasena.value; // sin recortar: los espacios cuentan
  return valores;
}

function crearDonante(datos, valores, hoy) {
  const donante = {
    id: siguienteId(datos), tipo: valores.tipo, nombre: valores.nombre, nif: normalizarNif(valores.nif),
    direccion: valores.direccion, codigoPostal: valores.codigoPostal, municipio: valores.municipio, provincia: valores.provincia,
    consentimiento: { aceptado: true, fecha: hoy, versionPolitica: VERSION_POLITICA },
  };
  datos.donantes.push(donante);
  return donante;
}

// Sin proyecto elegido no se guarda el campo: la donación es general.
function crearDonacion(datos, donante, valores, importeCentimos, hoy) {
  const donacion = { id: siguienteId(datos), donanteId: donante.id, fecha: hoy, importeCentimos, formaPago: valores.formaPago, periodicidad: valores.periodicidad };
  if (valores.proyectoId) donacion.proyectoId = valores.proyectoId;
  return donacion;
}

// Solo una persona nueva puede crear su área aquí: si el NIF ya existe, cualquiera podría quedarse con su cuenta.
function errorDeContrasena(valores, donanteExistente) {
  if (!valores.crearArea) return "";
  const error = validarContrasena(valores.contrasena);
  if (error) return error;
  return donanteExistente ? "Ya hay una persona registrada con ese NIF. Para crear su área, contacta con la entidad." : "";
}

async function donar(evento) {
  evento.preventDefault();
  const valores = leerFormulario();
  // La credencial se calcula antes de leer: después no hay awaits y no se pisan cambios de otra pestaña.
  const credencial = valores.crearArea ? await crearCredencial(valores.contrasena) : null;
  const { datos, error } = leerDatos();
  if (error) return anunciar("No se pueden guardar donaciones ahora mismo.");
  const { errores, donanteExistente, importeCentimos } = validarDonativoPublico(valores, datos.donantes, datos.proyectos ?? []);
  const errorContrasena = errorDeContrasena(valores, donanteExistente);
  if (errorContrasena) errores.contrasena = errorContrasena;
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;
  const hoy = fechaDeHoy();
  const donante = donanteExistente ?? crearDonante(datos, valores, hoy);
  if (credencial) donante.credencial = credencial;
  if (valores.periodicidad === "mensual") delete donante.bajaSocio; // vuelve a ser socio
  const donacion = crearDonacion(datos, donante, valores, importeCentimos, hoy);
  datos.donaciones.push(donacion);
  const resultado = guardarDatos(datos);
  if (resultado.error) return anunciar(resultado.error);
  location.href = `certificado.html?donacion=${donacion.id}&origen=donar`;
}

// Rellena el selector con los proyectos. Con ?proyecto=<id> y un proyecto que existe, viene elegido.
function pintarSelectorDeProyectos(proyectos) {
  const selector = formulario.elements.proyectoId;
  for (const proyecto of proyectos) {
    const opcion = document.createElement("option");
    opcion.value = proyecto.id;
    opcion.textContent = proyecto.titulo;
    selector.append(opcion);
  }
  const pedido = new URLSearchParams(location.search).get("proyecto");
  if (validarProyecto(pedido, proyectos) === "") selector.value = pedido ?? "";
}

// Preselecciona con ?importe=<euros> y ?periodicidad=mensual; los valores no válidos se ignoran.
function preseleccionarDesdeLaUrl() {
  const parametros = new URLSearchParams(location.search);
  const importe = parametros.get("importe");
  if (importe !== null && convertirImporteACentimos(importe).centimos) {
    formulario.elements.importe.value = importe.replace(",", ".");
    marcarBotonElegido();
  }
  const mensual = document.getElementById("periodicidad-mensual");
  if (parametros.get("periodicidad") === "mensual" && mensual) mensual.checked = true;
}

function iniciar() {
  const { datos, error } = leerDatos();
  pintarCabeceraPublica(datos?.entidad);
  if (error) return anunciar("No se pueden guardar donaciones ahora mismo.");
  if (!datos.entidad || camposQueFaltan(datos.entidad).length > 0) return mostrar("no-disponible", true);
  pintarDatosDeLaEntidad(datos.entidad);
  pintarSelectorDeProyectos(datos.proyectos ?? []);
  preseleccionarDesdeLaUrl();
  mostrar("datos-entidad", true);
  mostrar("formulario-donar", true);
  botonesImporte.forEach((boton) => boton.addEventListener("click", () => elegirImporte(boton)));
  formulario.elements.importe.addEventListener("input", marcarBotonElegido);
  formulario.elements.tipo.addEventListener("change", cambiarEtiquetaDeNombre);
  formulario.elements.crearArea.addEventListener("change", () => {
    mostrar("bloque-contrasena", formulario.elements.crearArea.checked);
  });
  formulario.addEventListener("submit", donar);
}

await cargarDemoSiNoHayDatos(); // antes de pintar, para que la página ya vea los datos
iniciar();

})();
