// Portada pública: pinta proyectos, cifras de impacto y contacto con los datos guardados en el navegador.
import { leerDatos } from "../almacen.js";
import { formatearEuros } from "../formato.js";
import { nombreDelEje, progresoDeProyectos } from "../proyectos.js";
import { calcularResumen } from "../resumen.js";
import { normalizarTelefono } from "../validacion.js";
import { pintarImpacto } from "./comun.js";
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
  const enlace = crear("a", "boton", `Donar a «${proyecto.titulo}»`);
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
}

function pintarCifras(datos) {
  const resumen = calcularResumen(datos);
  document.getElementById("cifra-total").textContent = formatearEuros(resumen.totalCentimos);
  document.getElementById("cifra-donantes").textContent = String(resumen.numDonantes);
  document.getElementById("cifra-donaciones").textContent = String(resumen.numDonaciones);
  if (resumen.numDonaciones > 0) pintarImpacto("Con lo recaudado hasta ahora:", resumen.totalCentimos);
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
  const { datos, error } = leerDatos();
  if (error) return; // la portada se queda con su texto de ejemplo; los avisos de datos dañados salen en la gestión
  pintarProyectos(datos);
  pintarCifras(datos);
  pintarEnlaceAlCertificado(datos);
  if (datos.entidad?.denominacion && datos.entidad.correo && datos.entidad.telefono) pintarContacto(datos.entidad);
}

await cargarDemoSiNoHayDatos(); // antes de pintar, para que la portada ya vea los datos
iniciar();
