// Zona de la ONG: registro y listado de donaciones.
import { leerDatos, guardarDatos, siguienteId } from "../almacen.js";
import { fechaDeHoy, formatearEuros, formatearFecha, formatearFormaDePago, formatearPeriodicidad } from "../formato.js";
import { validarDonacion } from "../validacion.js";
import { anunciar, datosParaGuardar, marcarPaginaActual, mostrarErrores } from "./comun.js";

const formulario = document.getElementById("formulario-donacion");

function pintarSelectorDeDonantes(donantes) {
  const selector = formulario.elements.donanteId;
  selector.replaceChildren(new Option("Elige un donante", ""));
  for (const donante of donantes) selector.append(new Option(donante.nombre, String(donante.id)));
}

function crearCelda(etiqueta, texto, esCabecera) {
  const celda = document.createElement(esCabecera ? "th" : "td");
  if (esCabecera) celda.scope = "row";
  celda.dataset.label = etiqueta;
  celda.textContent = texto;
  return celda;
}

function crearCeldaCertificado(donacion, donante) {
  const celda = document.createElement("td");
  celda.dataset.label = "Certificado";
  const enlace = document.createElement("a");
  enlace.href = `certificado.html?donacion=${donacion.id}`;
  enlace.textContent = "Ver certificado";
  enlace.setAttribute("aria-label", `Ver certificado de ${donante?.nombre ?? "donante"} del ${formatearFecha(donacion.fecha)}`);
  celda.append(enlace);
  return celda;
}

// Más reciente primero; a igual fecha, la última registrada.
function ordenarPorFecha(donaciones) {
  return [...donaciones].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);
}

function pintarListado(datos) {
  document.getElementById("sin-donaciones").hidden = datos.donaciones.length > 0;
  document.getElementById("tabla-donaciones").hidden = datos.donaciones.length === 0;
  const cuerpo = document.querySelector("#tabla-donaciones tbody");
  cuerpo.replaceChildren();
  for (const donacion of ordenarPorFecha(datos.donaciones)) {
    const donante = datos.donantes.find((d) => d.id === donacion.donanteId);
    const fila = document.createElement("tr");
    fila.append(
      crearCelda("Fecha", formatearFecha(donacion.fecha), true),
      crearCelda("Donante", donante?.nombre ?? "Donante borrado"),
      crearCelda("Importe", formatearEuros(donacion.importeCentimos)),
      crearCelda("Forma de pago", formatearFormaDePago(donacion.formaPago)),
      crearCelda("Periodicidad", formatearPeriodicidad(donacion.periodicidad)),
      crearCeldaCertificado(donacion, donante),
    );
    cuerpo.append(fila);
  }
}

function leerFormulario() {
  const valores = {};
  for (const campo of ["donanteId", "fecha", "importe", "formaPago"]) valores[campo] = formulario.elements[campo].value.trim();
  return valores;
}

async function guardar(evento) {
  evento.preventDefault();
  const datos = await datosParaGuardar();
  if (!datos) return;
  const valores = leerFormulario();
  const { errores, importeCentimos } = validarDonacion(valores, datos.donantes, fechaDeHoy());
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;
  const donacion = { id: siguienteId(datos), donanteId: Number(valores.donanteId), fecha: valores.fecha, importeCentimos, formaPago: valores.formaPago };
  datos.donaciones.push(donacion);
  const { error } = guardarDatos(datos);
  if (error) return anunciar(error);
  pintarListado(datos);
  formulario.reset();
  formulario.elements.fecha.value = fechaDeHoy();
  anunciar("Donación guardada");
}

function iniciar() {
  marcarPaginaActual();
  const { datos, error } = leerDatos();
  if (error) return anunciar(error);
  const hayDonantes = datos.donantes.length > 0;
  document.getElementById("sin-donantes").hidden = hayDonantes;
  formulario.hidden = !hayDonantes;
  pintarSelectorDeDonantes(datos.donantes);
  formulario.elements.fecha.value = fechaDeHoy();
  formulario.elements.fecha.max = fechaDeHoy();
  pintarListado(datos);
  formulario.addEventListener("submit", guardar);
}

iniciar();
