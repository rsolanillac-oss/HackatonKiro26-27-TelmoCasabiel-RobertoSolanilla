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

// --- js/resumen.js ---
const __m2 = (() => {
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

// --- js/impacto.js ---
const __m3 = (() => {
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
const __m4 = (() => {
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
const __m5 = (() => {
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
const __m6 = (() => {
// Funciones de página compartidas por varias pantallas.
const { leerDatos, datosVacios } = __m0;
const { formatearEuros } = __m1;
const { AVISO_EQUIVALENCIAS, EQUIVALENCIAS, calcularEquivalencias, fraseEquivalencia } = __m3;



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

// --- js/paginas/panel.js ---
// Panel de la ONG: totales y tabla de donaciones por mes.
const { leerDatos } = __m0;
const { formatearEuros, formatearMes } = __m1;
const { calcularResumen } = __m2;
const { anunciar, marcarPaginaActual, pintarImpacto } = __m6;

function crearCelda(etiqueta, texto, esCabecera) {
  const celda = document.createElement(esCabecera ? "th" : "td");
  if (esCabecera) celda.scope = "row";
  celda.dataset.label = etiqueta; // en el móvil la tabla se ve como tarjetas con estas etiquetas
  celda.textContent = texto;
  return celda;
}

// La barra es solo decoración: el importe ya está escrito en la celda, por eso va con aria-hidden.
function crearCeldaImporte(mes) {
  const celda = crearCelda("Importe", formatearEuros(mes.totalCentimos));
  const barra = document.createElement("span");
  barra.className = "barra";
  barra.setAttribute("aria-hidden", "true");
  barra.style.setProperty("--ancho", `${mes.porcentaje}%`);
  celda.append(barra);
  return celda;
}

function pintarTabla(porMes) {
  const cuerpo = document.querySelector("#tabla-meses tbody");
  for (const mes of porMes) {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda("Mes", formatearMes(mes.mes), true),
      crearCelda("Donaciones", String(mes.numero)),
      crearCeldaImporte(mes),
    );
    cuerpo.append(fila);
  }
}

function pintarPanel(datos) {
  const resumen = calcularResumen(datos);
  document.getElementById("total-recaudado").textContent = formatearEuros(resumen.totalCentimos);
  document.getElementById("total-donantes").textContent = String(resumen.numDonantes);
  document.getElementById("total-donaciones").textContent = String(resumen.numDonaciones);
  const hayDonaciones = resumen.numDonaciones > 0;
  document.getElementById("sin-donaciones").hidden = hayDonaciones;
  document.getElementById("tabla-meses").hidden = !hayDonaciones;
  if (hayDonaciones) pintarTabla(resumen.porMes);
  pintarImpacto("Esto es lo que equivale, en ejemplos, el dinero recaudado.", resumen.totalCentimos);
}

marcarPaginaActual();
const { datos, error } = leerDatos();
if (error) anunciar(error);
pintarPanel(datos ?? { donantes: [], donaciones: [] });

})();
