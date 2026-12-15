// Portada pública: pinta proyectos, cifras de impacto y contacto con los datos guardados en el navegador.
import { leerDatos } from "../almacen.js";
import { formatearEuros } from "../formato.js";
import { calcularEquivalencias, EQUIVALENCIAS, fraseEquivalencia } from "../impacto.js";
import { nombreDelEje, progresoDeProyectos } from "../proyectos.js";
import { calcularResumen } from "../resumen.js";
import { convertirImporteACentimos, normalizarTelefono } from "../validacion.js";
import { cargarDemoSiNoHayDatos } from "./demo.js";

function crear(etiqueta, clase, texto) {
  const elemento = document.createElement(etiqueta);
  if (clase) elemento.className = clase;
  if (texto !== undefined) elemento.textContent = texto; // textContent: los datos nunca se pintan como HTML
  return elemento;
}

// Barra con role="progressbar"; el texto equivalente va debajo, a la vista.
function crearBarraDeProgreso(proyecto) {
  const barra = crear("div", "progreso-barra");
  barra.setAttribute("role", "progressbar");
  barra.setAttribute("aria-label", `Progreso de ${proyecto.titulo}`);
  barra.setAttribute("aria-valuemin", "0");
  barra.setAttribute("aria-valuemax", "100");
  barra.setAttribute("aria-valuenow", String(proyecto.porcentaje));
  const relleno = crear("span", "progreso-relleno");
  relleno.style.setProperty("--ancho", `${proyecto.porcentaje}%`);
  barra.append(relleno);
  return barra;
}

function crearTarjetaDeProyecto(proyecto) {
  const tarjeta = crear("li", "tarjeta tarjeta-proyecto");
  const texto = `${formatearEuros(proyecto.recaudadoCentimos)} de ${formatearEuros(proyecto.objetivoCentimos)} (${proyecto.porcentaje} %)`;
  const enlace = crear("a", "boton", "Apoyar este proyecto");
  enlace.setAttribute("aria-label", `Apoyar este proyecto: ${proyecto.titulo}`);
  enlace.href = `donar.html?proyecto=${encodeURIComponent(proyecto.id)}`;
  tarjeta.append(
    crear("span", "etiqueta", nombreDelEje(proyecto.eje)),
    crear("h3", "", proyecto.titulo),
    crear("p", "", proyecto.descripcion),
    crearBarraDeProgreso(proyecto),
    crear("p", "progreso-texto", texto),
    enlace,
  );
  return tarjeta;
}

function pintarProyectos(datos) {
  const proyectos = progresoDeProyectos(datos);
  document.getElementById("sin-proyectos").hidden = proyectos.length > 0;
  document.getElementById("lista-proyectos").replaceChildren(...proyectos.map(crearTarjetaDeProyecto));
  document.getElementById("cifra-proyectos").textContent = String(proyectos.length);
}

function pintarCifras(datos) {
  const resumen = calcularResumen(datos);
  document.getElementById("cifra-total").textContent = formatearEuros(resumen.totalCentimos);
  document.getElementById("cifra-donantes").textContent = String(resumen.numDonantes);
  document.getElementById("cifra-donaciones").textContent = String(resumen.numDonaciones);
}

// Misión y destino de las donaciones salen de la ficha de la entidad.
function pintarTextosDeLaFicha(entidad) {
  if (entidad.mision) document.getElementById("mision-portada").textContent = entidad.mision;
  if (entidad.destino) document.getElementById("destino-donaciones").textContent = entidad.destino;
}

// Importe elegido en euros, o 0 si "Otra cantidad" no es válida.
function leerImporteElegido(formulario) {
  const elegido = formulario.elements["importe-rapido"].value;
  const texto = elegido === "otro" ? document.getElementById("importe-otro").value : elegido;
  const { centimos } = convertirImporteACentimos(texto);
  return centimos ?? 0;
}

function actualizarSelectorDeImpacto() {
  const formulario = document.getElementById("selector-impacto");
  const esOtro = formulario.elements["importe-rapido"].value === "otro";
  const centimos = leerImporteElegido(formulario);
  document.getElementById("campo-otro").hidden = !esOtro;
  const error = document.getElementById("error-otro");
  error.hidden = !(esOtro && centimos === 0);
  error.textContent = error.hidden ? "" : "Escribe un importe mayor que 0, con 2 decimales como máximo.";
  document.getElementById("importe-otro").setAttribute("aria-invalid", String(!error.hidden));
  const enlace = document.getElementById("enlace-donar-importe");
  const euros = centimos / 100;
  enlace.href = centimos > 0 ? `donar.html?importe=${euros}` : "donar.html";
  enlace.textContent = centimos > 0 ? `Donar ${formatearEuros(centimos)}` : "Donar";
  pintarEquivalencia(centimos);
}

// Una sola frase en la zona aria-live: la equivalencia más grande que cabe.
function pintarEquivalencia(centimos) {
  const equivalencias = calcularEquivalencias(centimos);
  const texto = document.getElementById("impacto-texto");
  if (centimos === 0) texto.textContent = "Elige un importe para ver una estimación.";
  else if (equivalencias.length === 0) texto.textContent = `Con ${formatearEuros(centimos)} empezamos a sumar. La equivalencia más pequeña es de ${EQUIVALENCIAS[0].euros} €.`;
  else texto.textContent = `Con ${formatearEuros(centimos)}: ${equivalencias.map(fraseEquivalencia).join(" ")}`;
}

function iniciarSelectorDeImpacto() {
  const formulario = document.getElementById("selector-impacto");
  formulario.addEventListener("change", actualizarSelectorDeImpacto);
  formulario.addEventListener("input", actualizarSelectorDeImpacto);
  formulario.addEventListener("submit", (evento) => evento.preventDefault());
  actualizarSelectorDeImpacto();
}

// El certificado de ejemplo es el de la última donación guardada en este mismo navegador.
function pintarEnlaceAlCertificado(datos) {
  const ultima = datos.donaciones.at(-1);
  if (!ultima) return;
  const enlace = document.getElementById("enlace-certificado");
  enlace.href = `certificado.html?donacion=${ultima.id}`;
  enlace.textContent = "Ver un ejemplo de certificado";
}

function pintarContacto(entidad) {
  document.querySelectorAll(".nombre-entidad").forEach((sitio) => { sitio.textContent = entidad.denominacion; });
  const correo = document.getElementById("pie-correo");
  correo.textContent = entidad.correo;
  correo.href = `mailto:${entidad.correo}`;
  const telefono = document.getElementById("pie-telefono");
  telefono.textContent = entidad.telefono;
  telefono.href = `tel:+34${normalizarTelefono(entidad.telefono)}`;
}

function iniciar() {
  iniciarSelectorDeImpacto(); // no depende de los datos guardados
  const { datos, error } = leerDatos();
  if (error) return; // la portada se queda con su texto de ejemplo; los avisos de datos dañados salen en la gestión
  pintarProyectos(datos);
  pintarCifras(datos);
  pintarEnlaceAlCertificado(datos);
  if (datos.entidad) pintarTextosDeLaFicha(datos.entidad);
  if (datos.entidad?.denominacion && datos.entidad.correo && datos.entidad.telefono) pintarContacto(datos.entidad);
}

await cargarDemoSiNoHayDatos(); // antes de pintar, para que la portada ya vea los datos
iniciar();
