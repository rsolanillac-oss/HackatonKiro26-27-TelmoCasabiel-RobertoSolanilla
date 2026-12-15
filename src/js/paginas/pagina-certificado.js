// Página del certificado: lo ve la persona donante al donar y la ONG desde el listado.
import { leerDatos } from "../almacen.js";
import { armarCertificado, camposQueFaltan } from "../certificado.js";
import { fechaDeHoy } from "../formato.js";
import { pintarCabeceraPublica } from "./comun.js";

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

function pintarCertificado(c) {
  contenedor.append(
    crear("p", `Certificado número ${c.numero}`),
    crear("h2", "Entidad que recibe la donación"),
    crearLista([["Denominación", c.entidad.denominacion], ["NIF", c.entidad.nif], ["Domicilio fiscal", c.entidad.domicilio]]),
    crear("h2", "Persona donante"),
    crearLista([["Nombre y apellidos o razón social", c.donante.nombre], ["NIF", c.donante.nif], ["Domicilio fiscal", c.donante.domicilio]]),
    crear("p", c.mencionMecenazgo + "."),
    crear("h2", "Donación"),
    crearLista([["Tipo", c.tipoDonacion], ["Fecha", c.fecha], ["Importe", c.importe], ["Forma de pago", c.formaPago]]),
    crear("p", c.mencionIrrevocable + "."),
    crear("p", `Expedido en ${c.lugarExpedicion}, el ${c.fechaEmision}.`),
    crear("p", "Firma:"),
    Object.assign(document.createElement("div"), { className: "espacio-firma" }),
    crear("p", `${c.firmanteNombre}, ${c.firmanteCargo}`),
  );
  contenedor.hidden = false;
  document.getElementById("acciones").hidden = false;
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

function iniciar() {
  const { datos, error } = leerDatos();
  pintarCabeceraPublica(datos?.entidad);
  if (error) return mostrarMensaje(error, "donaciones.html", "Ir a las donaciones");
  const faltan = datos.entidad ? camposQueFaltan(datos.entidad) : ["Ficha de la entidad"];
  if (faltan.length > 0) {
    return mostrarMensaje(`No se puede mostrar el certificado. Falta en la ficha de la entidad: ${faltan.join(", ")}.`, "entidad.html", "Ir a la ficha de la entidad");
  }
  const donacion = datos.donaciones.find((d) => String(d.id) === parametros.get("donacion"));
  const donante = datos.donantes.find((d) => d.id === donacion?.donanteId);
  if (!donacion || !donante) return mostrarMensaje("No se ha encontrado esa donación.", "donaciones.html", "Ir al listado de donaciones");
  pintarCertificado(armarCertificado(datos.entidad, donante, donacion, fechaDeHoy()));
  configurarVuelta();
}

document.getElementById("imprimir").addEventListener("click", () => window.print());
iniciar();
