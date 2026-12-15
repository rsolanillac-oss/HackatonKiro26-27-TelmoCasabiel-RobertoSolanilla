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

// --- js/emitidos.js ---
const __m3 = (() => {
// Certificados emitidos: copia del contenido que se guarda la primera vez que se muestra (lógica pura).
// Así el certificado no cambia aunque después cambien la ficha de la entidad o los datos del donante.

function claveIndividual(donacionId) {
  return `d${donacionId}`;
}

function claveAnual(donanteId, ejercicio) {
  return `a${donanteId}-${ejercicio}`;
}

// Devuelve la copia guardada o null. Los datos antiguos no tienen certificadosEmitidos.
function certificadoEmitido(datos, clave) {
  return datos.certificadosEmitidos?.[clave] ?? null;
}

// El certificado ya lleva su fecha de emisión. La página guarda los datos después.
function guardarCertificadoEmitido(datos, clave, certificado) {
  datos.certificadosEmitidos ??= {};
  datos.certificadosEmitidos[clave] = certificado;
}

return { claveIndividual, claveAnual, certificadoEmitido, guardarCertificadoEmitido };
})();

// --- js/impacto.js ---
const __m4 = (() => {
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
const __m5 = (() => {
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
const __m6 = (() => {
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
const __m7 = (() => {
// Funciones de página compartidas por varias pantallas.
const { leerDatos, datosVacios } = __m0;
const { formatearEuros } = __m1;
const { AVISO_EQUIVALENCIAS, EQUIVALENCIAS, calcularEquivalencias, fraseEquivalencia } = __m4;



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

// --- js/paginas/pagina-certificado.js ---
// Página del certificado: lo ve la persona donante al donar y la ONG desde el listado.
const { MENSAJE_DONANTE_SUPRIMIDO, emitirYGuardar, leerDatos, puedeVerCertificado } = __m0;
const { armarCertificado, armarCertificadoAnual, camposQueFaltan, donacionesDelEjercicio, textoParaLeer } = __m2;
const { certificadoEmitido, claveAnual, claveIndividual } = __m3;
const { fechaDeHoy, formatearEuros } = __m1;
const { anunciar, confirmar, pintarCabeceraPublica, pintarImpacto } = __m7;

const parametros = new URLSearchParams(location.search);
const contenedor = document.getElementById("certificado");

function crear(etiqueta, texto) {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  return elemento;
}

function crearLista(pares) {
  const lista = document.createElement("dl");
  for (const [termino, valor] of pares) lista.append(crear("dt", termino), crear("dd", valor));
  return lista;
}

function crearCabecera(entidad, c) {
  const cabecera = document.createElement("div");
  cabecera.className = "cert-cabecera";
  if (entidad?.logo) {
    const logo = document.createElement("img");
    logo.src = entidad.logo; // ya validado al guardar la ficha
    logo.alt = entidad.logoAlt;
    cabecera.append(logo);
  }
  const numero = crear("p", `Nº ${c.numero}`);
  numero.className = "cert-numero";
  cabecera.append(crear("p", c.entidad.denominacion), crear("h2", c.titulo), numero);
  return cabecera;
}

function crearSeccion(titulo, ...contenido) {
  const seccion = document.createElement("section");
  seccion.className = "cert-seccion";
  seccion.append(crear("h3", titulo), ...contenido);
  return seccion;
}

function crearFirma(c) {
  const firma = document.createElement("div");
  firma.className = "cert-firma";
  firma.append(
    crear("p", `Expedido en ${c.lugarExpedicion}, el ${c.fechaEmision}.`),
    Object.assign(document.createElement("div"), { className: "espacio-firma" }),
    crear("p", `${c.firmanteNombre}, ${c.firmanteCargo}`),
  );
  return firma;
}

function crearCeldaTabla(etiqueta, texto) {
  const celda = crear("td", texto);
  celda.dataset.label = etiqueta;
  return celda;
}

function crearTablaAnual(c) {
  const tabla = document.createElement("table");
  const cuerpo = document.createElement("tbody");
  const cabecera = document.createElement("thead");
  const filaCabecera = document.createElement("tr");
  for (const titulo of ["Fecha", "Importe", "Forma de pago"]) {
    const th = crear("th", titulo);
    th.scope = "col";
    filaCabecera.append(th);
  }
  cabecera.append(filaCabecera);
  for (const linea of c.lineas) {
    const fila = document.createElement("tr");
    fila.append(crearCeldaTabla("Fecha", linea.fecha), crearCeldaTabla("Importe", linea.importe), crearCeldaTabla("Forma de pago", linea.formaPago));
    cuerpo.append(fila);
  }
  tabla.append(crear("caption", `Donaciones del ejercicio ${c.ejercicio}`), cabecera, cuerpo);
  return tabla;
}

function crearSeccionDonacion(c) {
  if (!c.ejercicio) {
    return crearSeccion("Donación", crearLista([["Tipo", c.tipoDonacion], ["Fecha", c.fecha], ["Importe", c.importe], ["Forma de pago", c.formaPago]]));
  }
  const total = crear("p", `Total donado en ${c.ejercicio}: ${c.total}`);
  total.className = "cert-total";
  return crearSeccion(`Donaciones del ejercicio ${c.ejercicio}`, crearTablaAnual(c), total);
}

// Lectura en voz alta con la voz del navegador. Si no la tiene, los botones siguen ocultos.
function configurarLectura(c) {
  if (!("speechSynthesis" in window)) return;
  const leer = document.getElementById("leer");
  const parar = document.getElementById("parar");
  leer.hidden = false;
  parar.hidden = false;
  // onclick y no addEventListener: al volver a emitir se pinta otra vez y no deben acumularse lecturas.
  leer.onclick = () => {
    window.speechSynthesis.cancel();
    const lectura = new SpeechSynthesisUtterance(textoParaLeer(c));
    lectura.lang = "es-ES";
    window.speechSynthesis.speak(lectura);
    anunciar("Leyendo el certificado en voz alta.");
  };
  parar.onclick = () => {
    window.speechSynthesis.cancel();
    anunciar("Lectura detenida.");
  };
}

function pintarCertificado(entidad, c) {
  contenedor.replaceChildren();
  contenedor.append(
    crearCabecera(entidad, c),
    crearSeccion("Entidad que recibe la donación", crearLista([["Denominación", c.entidad.denominacion], ["NIF", c.entidad.nif], ["Domicilio fiscal", c.entidad.domicilio]])),
    crearSeccion("Persona donante", crearLista([["Nombre y apellidos o razón social", c.donante.nombre], ["NIF", c.donante.nif], ["Domicilio fiscal", c.donante.domicilio]])),
    crear("p", c.mencionMecenazgo + "."),
    crearSeccionDonacion(c),
    crear("p", c.mencionIrrevocable + "."),
    crearSeccion("Destino de las donaciones", crear("p", c.destino)),
    crearFirma(c),
  );
  contenedor.hidden = false;
  document.getElementById("acciones").hidden = false;
  configurarLectura(c);
}

function mostrarMensaje(texto, enlace, textoEnlace) {
  const aviso = crear("p", texto);
  aviso.className = "aviso";
  const vinculo = crear("a", textoEnlace);
  vinculo.href = enlace;
  const parrafo = document.createElement("p");
  parrafo.append(vinculo);
  document.getElementById("mensaje").append(aviso, parrafo);
}

function configurarVuelta(pedido) {
  const enlace = document.getElementById("volver");
  if (pedido.anual) {
    enlace.href = "donantes.html";
    enlace.textContent = "Volver a los donantes";
  } else if (parametros.get("origen") === "donar") {
    enlace.href = "donar.html";
    enlace.textContent = "Volver a la página de donación";
  }
}

// Devuelve { clave, armar, anual } o { mensaje, enlace, textoEnlace } si no se encuentra lo pedido.
function pedidoAnual(datos) {
  const donante = datos.donantes.find((d) => String(d.id) === parametros.get("donante"));
  const ejercicio = Number(parametros.get("ejercicio"));
  if (!donante || !Number.isInteger(ejercicio)) return { mensaje: "No se ha encontrado ese donante o ese ejercicio.", enlace: "donantes.html", textoEnlace: "Ir a los donantes" };
  if (!puedeVerCertificado(donante)) return { mensaje: MENSAJE_DONANTE_SUPRIMIDO, enlace: "donantes.html", textoEnlace: "Volver a los donantes" };
  if (donacionesDelEjercicio(datos.donaciones, donante.id, ejercicio).length === 0) {
    return { mensaje: "Esta persona no tiene donaciones en ese ejercicio.", enlace: "donantes.html", textoEnlace: "Volver a los donantes" };
  }
  return { clave: claveAnual(donante.id, ejercicio), donante, anual: true, armar: () => armarCertificadoAnual(datos.entidad, donante, datos.donaciones, ejercicio, fechaDeHoy()) };
}

function pedidoIndividual(datos) {
  const donacion = datos.donaciones.find((d) => String(d.id) === parametros.get("donacion"));
  const donante = datos.donantes.find((d) => d.id === donacion?.donanteId);
  if (!donacion || !donante) return { mensaje: "No se ha encontrado esa donación.", enlace: "donaciones.html", textoEnlace: "Ir al listado de donaciones" };
  return { clave: claveIndividual(donacion.id), donante, importeCentimos: donacion.importeCentimos, armar: () => armarCertificado(datos.entidad, donante, donacion, fechaDeHoy()) };
}

function buscarPedido(datos) {
  return parametros.has("ejercicio") ? pedidoAnual(datos) : pedidoIndividual(datos);
}

// Lo que impide emitir un certificado nuevo ({ mensaje, enlace, textoEnlace }), o null si se puede.
function motivoDeBloqueo(datos, pedido) {
  if (pedido.donante.suprimido) {
    return { mensaje: "No se puede emitir un certificado nuevo: los datos de esta persona se han suprimido.", enlace: "donantes.html", textoEnlace: "Volver a los donantes" };
  }
  const faltan = datos.entidad ? camposQueFaltan(datos.entidad) : ["Ficha de la entidad"];
  if (faltan.length === 0) return null;
  return { mensaje: `No se puede emitir el certificado. Falta en la ficha de la entidad: ${faltan.join(", ")}.`, enlace: "entidad.html", textoEnlace: "Ir a la ficha de la entidad" };
}

// Guarda la copia: a partir de aquí el certificado se muestra siempre tal como está guardado.
// Devuelve { certificado } o { error }; si falla el guardado, la copia anterior se conserva.
function emitirNuevo(datos, pedido) {
  const certificado = pedido.armar();
  const { error } = emitirYGuardar(datos, pedido.clave, certificado);
  return error ? { error } : { certificado };
}

function mostrar(datos, certificado, pedido) {
  pintarCertificado(datos.entidad, certificado);
  configurarVuelta(pedido);
  document.getElementById("reemitir").hidden = false;
  if (parametros.get("origen") === "donar" && pedido.importeCentimos) {
    pintarImpacto(`Gracias por tu donación de ${formatearEuros(pedido.importeCentimos)}. Esto es lo que equivale, en ejemplos.`, pedido.importeCentimos);
  }
}

// Lee los datos y el pedido otra vez y devuelve { datos, pedido } o { aviso } con el motivo de no seguir.
function leerPedidoActual() {
  const { datos, error } = leerDatos(); // se lee otra vez por si otra pestaña ha cambiado los datos
  if (error) return { aviso: error };
  const pedido = buscarPedido(datos);
  const bloqueo = pedido.mensaje ? pedido : motivoDeBloqueo(datos, pedido);
  return bloqueo ? { aviso: bloqueo.mensaje } : { datos, pedido };
}

async function volverAEmitir() {
  const previo = leerPedidoActual();
  if (previo.aviso) return anunciar(previo.aviso);
  if (!(await confirmar("Se creará un certificado nuevo con los datos actuales y la fecha de hoy. El anterior dejará de mostrarse. ¿Seguro?"))) return;
  const { datos, pedido, aviso } = leerPedidoActual(); // los datos pueden haber cambiado mientras estaba el diálogo
  if (aviso) return anunciar(aviso);
  const { certificado, error } = emitirNuevo(datos, pedido);
  if (error) return anunciar(`${error} El certificado anterior sigue igual. Inténtalo de nuevo.`);
  mostrar(datos, certificado, pedido);
  anunciar("Certificado emitido de nuevo con los datos actuales.");
}

function iniciar() {
  const { datos, error } = leerDatos();
  pintarCabeceraPublica(datos?.entidad);
  if (error) return mostrarMensaje(error, "donaciones.html", "Ir a las donaciones");
  const pedido = buscarPedido(datos);
  if (pedido.mensaje) return mostrarMensaje(pedido.mensaje, pedido.enlace, pedido.textoEnlace);
  if (!puedeVerCertificado(pedido.donante)) return mostrarMensaje(MENSAJE_DONANTE_SUPRIMIDO, "donantes.html", "Volver a los donantes");
  const copia = certificadoEmitido(datos, pedido.clave);
  if (copia) return mostrar(datos, copia, pedido);
  const bloqueo = motivoDeBloqueo(datos, pedido);
  if (bloqueo) return mostrarMensaje(bloqueo.mensaje, bloqueo.enlace, bloqueo.textoEnlace);
  const emitido = emitirNuevo(datos, pedido);
  if (emitido.error) return mostrarMensaje(`${emitido.error} El certificado no se ha emitido. Recarga la página para reintentarlo.`, location.href, "Reintentar");
  mostrar(datos, emitido.certificado, pedido);
}

document.getElementById("imprimir").addEventListener("click", () => window.print());
document.getElementById("reemitir").addEventListener("click", volverAEmitir);
iniciar();

})();
