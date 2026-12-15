// Página del certificado: lo ve la persona donante al donar y la ONG desde el listado.
import { leerDatos } from "../almacen.js";
import { armarCertificado, armarCertificadoAnual, camposQueFaltan, textoParaLeer } from "../certificado.js";
import { fechaDeHoy } from "../formato.js";
import { anunciar, pintarCabeceraPublica } from "./comun.js";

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
  if (entidad.logo) {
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
  leer.addEventListener("click", () => {
    window.speechSynthesis.cancel();
    const lectura = new SpeechSynthesisUtterance(textoParaLeer(c));
    lectura.lang = "es-ES";
    window.speechSynthesis.speak(lectura);
    anunciar("Leyendo el certificado en voz alta.");
  });
  parar.addEventListener("click", () => {
    window.speechSynthesis.cancel();
    anunciar("Lectura detenida.");
  });
}

function pintarCertificado(entidad, c) {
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

function configurarVuelta() {
  if (parametros.get("origen") !== "donar") return;
  const enlace = document.getElementById("volver");
  enlace.href = "donar.html";
  enlace.textContent = "Volver a la página de donación";
}

function pintarCertificadoAnual(datos) {
  const donante = datos.donantes.find((d) => String(d.id) === parametros.get("donante"));
  const ejercicio = Number(parametros.get("ejercicio"));
  if (!donante || !Number.isInteger(ejercicio)) return mostrarMensaje("No se ha encontrado ese donante o ese ejercicio.", "donantes.html", "Ir a los donantes");
  const certificado = armarCertificadoAnual(datos.entidad, donante, datos.donaciones, ejercicio, fechaDeHoy());
  if (certificado.lineas.length === 0) return mostrarMensaje(`${donante.nombre} no tiene donaciones en ${ejercicio}.`, "donantes.html", "Volver a los donantes");
  pintarCertificado(datos.entidad, certificado);
  const volver = document.getElementById("volver");
  volver.href = "donantes.html";
  volver.textContent = "Volver a los donantes";
}

function iniciar() {
  const { datos, error } = leerDatos();
  pintarCabeceraPublica(datos?.entidad);
  if (error) return mostrarMensaje(error, "donaciones.html", "Ir a las donaciones");
  const faltan = datos.entidad ? camposQueFaltan(datos.entidad) : ["Ficha de la entidad"];
  if (faltan.length > 0) {
    return mostrarMensaje(`No se puede mostrar el certificado. Falta en la ficha de la entidad: ${faltan.join(", ")}.`, "entidad.html", "Ir a la ficha de la entidad");
  }
  if (parametros.has("ejercicio")) return pintarCertificadoAnual(datos);
  const donacion = datos.donaciones.find((d) => String(d.id) === parametros.get("donacion"));
  const donante = datos.donantes.find((d) => d.id === donacion?.donanteId);
  if (!donacion || !donante) return mostrarMensaje("No se ha encontrado esa donación.", "donaciones.html", "Ir al listado de donaciones");
  pintarCertificado(datos.entidad, armarCertificado(datos.entidad, donante, donacion, fechaDeHoy()));
  configurarVuelta();
}

document.getElementById("imprimir").addEventListener("click", () => window.print());
iniciar();
