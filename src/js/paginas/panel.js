// Panel de la ONG: totales y tabla de donaciones por mes.
import { leerDatos } from "../almacen.js";
import { formatearEuros, formatearMes } from "../formato.js";
import { calcularResumen } from "../resumen.js";
import { anunciar, marcarPaginaActual, pintarImpacto } from "./comun.js";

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
