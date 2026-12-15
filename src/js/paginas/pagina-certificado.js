// Página del certificado: lo ve la persona donante al donar y la ONG desde el listado.
import { MENSAJE_DONANTE_SUPRIMIDO, emitirYGuardar, leerDatos, puedeVerCertificado } from "../almacen.js";
import { armarCertificado, armarCertificadoAnual, camposQueFaltan, donacionesDelEjercicio, textoParaLeer } from "../certificado.js";
import { certificadoEmitido, claveAnual, claveIndividual } from "../emitidos.js";
import { fechaDeHoy, formatearEuros } from "../formato.js";
import { anunciar, confirmar, pintarCabeceraPublica, pintarImpacto } from "./comun.js";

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
