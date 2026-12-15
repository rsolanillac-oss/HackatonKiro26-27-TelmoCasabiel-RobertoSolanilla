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

// --- js/deduccion.js ---
const __m1 = (() => {
// Deducción por donativos en el IRPF (lógica pura). Todo en céntimos.
//
// Fuente: Ley 49/2002, artículo 19, con la redacción del Real Decreto-ley 6/2023.
// Cálculo orientativo: hay que consultar la normativa vigente y a la Agencia Tributaria.
// Los porcentajes van en puntos básicos (8000 = 80 %) para trabajar solo con enteros.
const LIMITE_TRAMO_CENTIMOS = 25000; // primeros 250 euros
const PORCENTAJE_PRIMER_TRAMO = 8000; // 80 % de los primeros 250 euros
const PORCENTAJE_RESTO = 4000; // 40 % del resto
const PORCENTAJE_RESTO_RECURRENTE = 4500; // 45 % del exceso si es recurrente
const LIMITE_BASE_LIQUIDABLE = 1000; // la base de deducción no pasa del 10 % de la base liquidable

function aplicarPorcentaje(centimos, puntosBasicos) {
  return Math.round((centimos * puntosBasicos) / 10000);
}

function importeDelEjercicio(donaciones, donanteId, anio) {
  return donaciones
    .filter((d) => d.donanteId === donanteId && d.fecha.startsWith(`${anio}-`))
    .reduce((suma, d) => suma + d.importeCentimos, 0);
}

// Recurrente en el ejercicio N: donó en N-1 y N-2, con N-1 >= N-2 y N-2 >= N-3.
// Si en N-3 no donó cuenta como 0, así que esa condición se cumple.
function esRecurrente(donaciones, donanteId, ejercicio) {
  const hace3 = importeDelEjercicio(donaciones, donanteId, ejercicio - 3);
  const hace2 = importeDelEjercicio(donaciones, donanteId, ejercicio - 2);
  const hace1 = importeDelEjercicio(donaciones, donanteId, ejercicio - 1);
  return hace2 > 0 && hace1 > 0 && hace1 >= hace2 && hace2 >= hace3;
}

function donantesRecurrentes(donantes, donaciones, ejercicio) {
  return donantes.filter((d) => esRecurrente(donaciones, d.id, ejercicio));
}

// Devuelve { baseDeduccion, limitada, deduccion }. La base liquidable es opcional (null o undefined).
function calcularDeduccion(importeCentimos, recurrente, baseLiquidableCentimos) {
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

const MOTIVO_NO_ACOGIDA =
  "La entidad no está acogida al régimen fiscal de la Ley 49/2002, así que sus donaciones no dan derecho a esta deducción y no se calcula.";

// Si la entidad no está acogida a la Ley 49/2002 no hay deducción: se devuelve 0 con el motivo.
function calcularDeduccionSiAcogida(entidad, importeCentimos, recurrente, baseLiquidableCentimos) {
  if (!entidad?.acogidaLey49) return { aplica: false, motivo: MOTIVO_NO_ACOGIDA, baseDeduccion: 0, limitada: false, deduccion: 0 };
  return { aplica: true, motivo: "", ...calcularDeduccion(importeCentimos, recurrente, baseLiquidableCentimos) };
}


// Deducción autonómica de Aragón por donativos.
// Fuente: IRPF 2025 (Agencia Tributaria) y consulta tributaria 1/2025 del Gobierno de Aragón:
// 20 % de las donaciones dinerarias a entidades sin fines lucrativos registradas en Aragón cuya
// actividad sea la protección del medio ambiente o la I+D científica y técnica, con el límite
// del 10 % de la cuota íntegra autonómica. Puede cambiar con los presupuestos de Aragón de 2027.
const PORCENTAJE_ARAGON = 2000; // 20 % de lo donado
const LIMITE_CUOTA_ARAGON = 1000; // 10 % de la cuota íntegra autonómica

const MOTIVO_ARAGON_NO_APLICA =
  "La deducción de Aragón solo se aplica a donativos a entidades registradas en Aragón que se dedican al medio ambiente o a la investigación científica y técnica. Esta entidad no cumple, así que no se suma. La deducción estatal sí se aplica.";

// Devuelve { aplica, deduccion, limitada, motivo }. La cuota autonómica es opcional (null o undefined).
function calcularDeduccionAragon(importeCentimos, entidadCumple, cuotaAutonomicaCentimos) {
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

return { LIMITE_TRAMO_CENTIMOS, PORCENTAJE_PRIMER_TRAMO, PORCENTAJE_RESTO, PORCENTAJE_RESTO_RECURRENTE, LIMITE_BASE_LIQUIDABLE, importeDelEjercicio, esRecurrente, donantesRecurrentes, calcularDeduccion, MOTIVO_NO_ACOGIDA, calcularDeduccionSiAcogida, PORCENTAJE_ARAGON, LIMITE_CUOTA_ARAGON, MOTIVO_ARAGON_NO_APLICA, calcularDeduccionAragon };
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

// --- js/proyectos.js ---
const __m3 = (() => {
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
const __m4 = (() => {
// Validación (lógica pura). Cada función devuelve un texto de error o "" si todo va bien.
const { validarListaProyectos, validarProyecto } = __m3;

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

// --- js/modelo182.js ---
const __m5 = (() => {
// Datos de apoyo para el modelo 182 (lógica pura). No es el formato oficial de la AEAT.
const { esRecurrente, importeDelEjercicio } = __m1;

const CABECERA = ["NIF", "Nombre o razón social", "Provincia", "Clave", "Importe", "Recurrencia", "Naturaleza"];
const CLAVE_DONATIVO = "A";

// Una fila por donante con donaciones en el ejercicio.
function filasModelo182(donantes, donaciones, ejercicio) {
  return donantes
    .filter((d) => !d.suprimido) // sin datos fiscales completos
    .map((d) => ({ donante: d, importeCentimos: importeDelEjercicio(donaciones, d.id, ejercicio) }))
    .filter((x) => x.importeCentimos > 0)
    .map(({ donante, importeCentimos }) => ({
      nif: donante.nif,
      nombre: donante.nombre,
      provincia: donante.codigoPostal.slice(0, 2),
      clave: CLAVE_DONATIVO,
      importeCentimos,
      recurrente: esRecurrente(donaciones, donante.id, ejercicio),
      naturaleza: donante.tipo === "fisica" ? "F" : "J",
    }));
}

// Un texto que empieza por = + - o @ lo ejecutaría una hoja de cálculo: se le antepone una comilla simple.
function prepararTexto(texto) {
  const seguro = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return /[;"\r\n]/.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro;
}

function importeConComa(centimos) {
  return `${Math.floor(centimos / 100)},${String(centimos % 100).padStart(2, "0")}`;
}

// Separado por ; porque en español la coma es el separador decimal.
function crearCsv(filas) {
  const lineas = filas.map((f) =>
    [f.nif, f.nombre, f.provincia, f.clave, importeConComa(f.importeCentimos), f.recurrente ? "SI" : "NO", f.naturaleza]
      .map((valor) => prepararTexto(String(valor)))
      .join(";"),
  );
  return [CABECERA.join(";"), ...lineas].join("\r\n") + "\r\n";
}

return { filasModelo182, crearCsv };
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
const { formatearEuros } = __m2;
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

// --- js/paginas/simulador.js ---
// Simulador de la deducción en el IRPF: lista de donantes recurrentes y cálculo por donante.
const { leerDatos } = __m0;
const { calcularDeduccionAragon, calcularDeduccionSiAcogida, donantesRecurrentes, esRecurrente, importeDelEjercicio } = __m1;
const { formatearEuros, fechaDeHoy } = __m2;
const { convertirImporteACentimos } = __m4;
const { crearCsv, filasModelo182 } = __m5;
const { anunciar, marcarPaginaActual, mostrarErrores } = __m9;

const { datos, error } = leerDatos();
const selectorEjercicio = document.getElementById("ejercicio");
const formulario = document.getElementById("formulario-simulador");

function crearCelda(etiqueta, texto, esCabecera) {
  const celda = document.createElement(esCabecera ? "th" : "td");
  if (esCabecera) celda.scope = "row";
  celda.dataset.label = etiqueta; // en el móvil la tabla se ve como tarjetas con estas etiquetas
  celda.textContent = texto;
  return celda;
}

function crearOpcion(valor, texto) {
  const opcion = document.createElement("option");
  opcion.value = valor;
  opcion.textContent = texto;
  return opcion;
}

// Años con donaciones y el año actual, del más reciente al más antiguo.
function aniosDisponibles() {
  const anios = new Set(datos.donaciones.map((d) => Number(d.fecha.slice(0, 4))));
  anios.add(Number(fechaDeHoy().slice(0, 4)));
  return [...anios].sort((a, b) => b - a);
}

function pintarEjercicios() {
  for (const anio of aniosDisponibles()) selectorEjercicio.append(crearOpcion(anio, String(anio)));
}

function pintarDonantes() {
  const select = document.getElementById("donanteId");
  select.textContent = "";
  for (const donante of datos.donantes.filter((d) => d.tipo === "fisica")) {
    select.append(crearOpcion(donante.id, donante.nombre));
  }
}

function pintarRecurrentes(ejercicio) {
  const recurrentes = donantesRecurrentes(datos.donantes, datos.donaciones, ejercicio);
  const cuerpo = document.querySelector("#tabla-recurrentes tbody");
  cuerpo.textContent = "";
  for (const donante of recurrentes) {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda("Donante", donante.nombre, true),
      crearCelda("Tipo", donante.tipo === "fisica" ? "Persona física" : "Persona jurídica"),
      crearCelda("Importe donado", formatearEuros(importeDelEjercicio(datos.donaciones, donante.id, ejercicio))),
    );
    cuerpo.append(fila);
  }
  document.getElementById("sin-recurrentes").hidden = recurrentes.length > 0;
  document.getElementById("tabla-recurrentes").hidden = recurrentes.length === 0;
  anunciar(`Ejercicio ${ejercicio}: ${recurrentes.length} donantes recurrentes.`);
}

// Devuelve { base } con null si el campo está vacío, o { error }.
function leerBaseLiquidable(texto) {
  if (!texto.trim()) return { base: null };
  const resultado = convertirImporteACentimos(texto);
  return resultado.error ? { error: resultado.error } : { base: resultado.centimos };
}

function pintarAragon(donado, calculoEstatal, cuota) {
  const reside = formulario.elements.residenciaAragon.value === "si";
  const aragon = calcularDeduccionAragon(donado, Boolean(datos.entidad?.aragonEcoId), cuota);
  document.getElementById("resultado-aragon").hidden = !(reside && aragon.aplica);
  document.getElementById("res-limite-aragon").hidden = !(reside && aragon.limitada);
  const motivo = document.getElementById("res-motivo-aragon");
  motivo.hidden = !(reside && !aragon.aplica);
  motivo.textContent = aragon.motivo;
  document.getElementById("res-aragon").textContent = formatearEuros(aragon.deduccion);
  document.getElementById("res-total").textContent = formatearEuros(calculoEstatal.deduccion + aragon.deduccion);
  if (!reside) return "";
  return aragon.aplica ? ` Deducción de Aragón: ${formatearEuros(aragon.deduccion)}.` : ` ${aragon.motivo}`;
}

function pintarResultado(donante, ejercicio, base, cuota) {
  const donado = importeDelEjercicio(datos.donaciones, donante.id, ejercicio);
  const recurrente = esRecurrente(datos.donaciones, donante.id, ejercicio);
  const calculo = calcularDeduccionSiAcogida(datos.entidad, donado, recurrente, base);
  if (!calculo.aplica) {
    ocultarResultados();
    return anunciar(calculo.motivo);
  }
  document.getElementById("res-donado").textContent = formatearEuros(donado);
  document.getElementById("res-recurrente").textContent = recurrente ? "Sí" : "No";
  document.getElementById("res-base").textContent = formatearEuros(calculo.baseDeduccion);
  document.getElementById("res-deduccion").textContent = formatearEuros(calculo.deduccion);
  document.getElementById("res-limite").hidden = !calculo.limitada;
  document.getElementById("resultado").hidden = false;
  const textoAragon = pintarAragon(donado, calculo, cuota);
  anunciar(`${donante.nombre}, ejercicio ${ejercicio}: deducción estatal de ${formatearEuros(calculo.deduccion)} sobre ${formatearEuros(donado)} donados.${textoAragon}`);
}

function alCalcular(evento) {
  evento.preventDefault();
  const donante = datos.donantes.find((d) => String(d.id) === formulario.elements.donanteId.value);
  const lectura = leerBaseLiquidable(formulario.elements.baseLiquidable.value);
  const lecturaCuota = leerBaseLiquidable(formulario.elements.cuotaAutonomica.value);
  const errores = {};
  if (!donante) errores.donanteId = "Elige un donante.";
  if (lectura.error) errores.baseLiquidable = lectura.error;
  if (lecturaCuota.error) errores.cuotaAutonomica = lecturaCuota.error;
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;
  pintarResultado(donante, Number(selectorEjercicio.value), lectura.base, lecturaCuota.base);
}

// El BOM al principio hace que Excel lea bien las tildes.
function descargarCsv(texto, nombreFichero) {
  const fichero = new Blob(["\uFEFF" + texto], { type: "text/csv;charset=utf-8" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(fichero);
  enlace.download = nombreFichero;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

function alExportar() {
  const ejercicio = Number(selectorEjercicio.value);
  const filas = filasModelo182(datos.donantes, datos.donaciones, ejercicio);
  if (filas.length === 0) return anunciar(`No hay donaciones en ${ejercicio}: no se ha descargado nada.`);
  descargarCsv(crearCsv(filas), `modelo182-${ejercicio}.csv`);
  anunciar(`Descargado modelo182-${ejercicio}.csv con ${filas.length} donantes.`);
}

function ocultarResultados() {
  document.getElementById("resultado").hidden = true;
  document.getElementById("res-limite").hidden = true;
  document.getElementById("resultado-aragon").hidden = true;
  document.getElementById("res-limite-aragon").hidden = true;
  document.getElementById("res-motivo-aragon").hidden = true;
}

function alCambiarEjercicio() {
  ocultarResultados();
  pintarRecurrentes(Number(selectorEjercicio.value));
}

function iniciar() {
  marcarPaginaActual();
  if (error) return anunciar(error);
  if (datos.donaciones.length === 0) return (document.getElementById("sin-donaciones").hidden = false);
  document.getElementById("zona-simulador").hidden = false;
  document.getElementById("aviso-no-acogida").hidden = Boolean(datos.entidad?.acogidaLey49);
  pintarEjercicios();
  pintarDonantes();
  pintarRecurrentes(Number(selectorEjercicio.value));
  selectorEjercicio.addEventListener("change", alCambiarEjercicio);
  formulario.addEventListener("submit", alCalcular);
  document.getElementById("exportar-182").addEventListener("click", alExportar);
}

iniciar();

})();
