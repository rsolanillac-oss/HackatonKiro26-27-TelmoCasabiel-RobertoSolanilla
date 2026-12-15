// Mi área del donante: entra con NIF y contraseña y ve sus donaciones, certificados y derechos sobre sus datos.
import { donanteActivo, leerDatos, guardarDatos } from "../almacen.js";
import { comprobarCredencial, darDeBajaSocio, esSocio } from "../cuenta.js";
import { fechaDeHoy, formatearEuros, formatearFecha, formatearPeriodicidad } from "../formato.js";
import { MENSAJE_SUPRESION, exportarDatosDelDonante, suprimirDatosDelDonante } from "../privacidad-datos.js";
import { historicoDelDonante } from "../resumen.js";
import { normalizarNif } from "../validacion.js";
import { anunciar, confirmar, descargarJson, pintarImpacto } from "./comun.js";
import { cargarDemoSiNoHayDatos } from "./demo.js";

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
