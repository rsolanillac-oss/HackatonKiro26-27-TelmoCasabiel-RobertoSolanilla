// Simulador de la deducción en el IRPF: lista de donantes recurrentes y cálculo por donante.
import { leerDatos } from "../almacen.js";
import { calcularDeduccionAragon, calcularDeduccionSiAcogida, donantesRecurrentes, esRecurrente, importeDelEjercicio } from "../deduccion.js";
import { formatearEuros, fechaDeHoy } from "../formato.js";
import { convertirImporteACentimos } from "../validacion.js";
import { crearCsv, filasModelo182 } from "../modelo182.js";
import { anunciar, marcarPaginaActual, mostrarErrores } from "./comun.js";

const { datos, error } = leerDatos();
const selectorEjercicio = document.getElementById("ejercicio");
const formulario = document.getElementById("formulario-simulador");

function crearCelda(etiqueta, texto, esCabecera) {
  const celda = document.createElement(esCabecera ? "th" : "td");
  if (esCabecera) celda.scope = "row";
  celda.dataset.label = etiqueta; // en el móvil la tabla se ve como tarjetas con estas etiquetas
  celda.textContent = texto;
  return celda;
}

function crearOpcion(valor, texto) {
  const opcion = document.createElement("option");
  opcion.value = valor;
  opcion.textContent = texto;
  return opcion;
}

// Años con donaciones y el año actual, del más reciente al más antiguo.
function aniosDisponibles() {
  const anios = new Set(datos.donaciones.map((d) => Number(d.fecha.slice(0, 4))));
  anios.add(Number(fechaDeHoy().slice(0, 4)));
  return [...anios].sort((a, b) => b - a);
}

function pintarEjercicios() {
  for (const anio of aniosDisponibles()) selectorEjercicio.append(crearOpcion(anio, String(anio)));
}

function pintarDonantes() {
  const select = document.getElementById("donanteId");
  select.textContent = "";
  for (const donante of datos.donantes.filter((d) => d.tipo === "fisica")) {
    select.append(crearOpcion(donante.id, donante.nombre));
  }
}

function pintarRecurrentes(ejercicio) {
  const recurrentes = donantesRecurrentes(datos.donantes, datos.donaciones, ejercicio);
  const cuerpo = document.querySelector("#tabla-recurrentes tbody");
  cuerpo.textContent = "";
  for (const donante of recurrentes) {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda("Donante", donante.nombre, true),
      crearCelda("Tipo", donante.tipo === "fisica" ? "Persona física" : "Persona jurídica"),
      crearCelda("Importe donado", formatearEuros(importeDelEjercicio(datos.donaciones, donante.id, ejercicio))),
    );
    cuerpo.append(fila);
  }
  document.getElementById("sin-recurrentes").hidden = recurrentes.length > 0;
  document.getElementById("tabla-recurrentes").hidden = recurrentes.length === 0;
  anunciar(`Ejercicio ${ejercicio}: ${recurrentes.length} donantes recurrentes.`);
}

// Devuelve { base } con null si el campo está vacío, o { error }.
function leerBaseLiquidable(texto) {
  if (!texto.trim()) return { base: null };
  const resultado = convertirImporteACentimos(texto);
  return resultado.error ? { error: resultado.error } : { base: resultado.centimos };
}

function pintarAragon(donado, calculoEstatal, cuota) {
  const reside = formulario.elements.residenciaAragon.value === "si";
  const aragon = calcularDeduccionAragon(donado, Boolean(datos.entidad?.aragonEcoId), cuota);
  document.getElementById("resultado-aragon").hidden = !(reside && aragon.aplica);
  document.getElementById("res-limite-aragon").hidden = !(reside && aragon.limitada);
  const motivo = document.getElementById("res-motivo-aragon");
  motivo.hidden = !(reside && !aragon.aplica);
  motivo.textContent = aragon.motivo;
  document.getElementById("res-aragon").textContent = formatearEuros(aragon.deduccion);
  document.getElementById("res-total").textContent = formatearEuros(calculoEstatal.deduccion + aragon.deduccion);
  if (!reside) return "";
  return aragon.aplica ? ` Deducción de Aragón: ${formatearEuros(aragon.deduccion)}.` : ` ${aragon.motivo}`;
}

function pintarResultado(donante, ejercicio, base, cuota) {
  const donado = importeDelEjercicio(datos.donaciones, donante.id, ejercicio);
  const recurrente = esRecurrente(datos.donaciones, donante.id, ejercicio);
  const calculo = calcularDeduccionSiAcogida(datos.entidad, donado, recurrente, base);
  if (!calculo.aplica) {
    ocultarResultados();
    return anunciar(calculo.motivo);
  }
  document.getElementById("res-donado").textContent = formatearEuros(donado);
  document.getElementById("res-recurrente").textContent = recurrente ? "Sí" : "No";
  document.getElementById("res-base").textContent = formatearEuros(calculo.baseDeduccion);
  document.getElementById("res-deduccion").textContent = formatearEuros(calculo.deduccion);
  document.getElementById("res-limite").hidden = !calculo.limitada;
  document.getElementById("resultado").hidden = false;
  const textoAragon = pintarAragon(donado, calculo, cuota);
  anunciar(`${donante.nombre}, ejercicio ${ejercicio}: deducción estatal de ${formatearEuros(calculo.deduccion)} sobre ${formatearEuros(donado)} donados.${textoAragon}`);
}

function alCalcular(evento) {
  evento.preventDefault();
  const donante = datos.donantes.find((d) => String(d.id) === formulario.elements.donanteId.value);
  const lectura = leerBaseLiquidable(formulario.elements.baseLiquidable.value);
  const lecturaCuota = leerBaseLiquidable(formulario.elements.cuotaAutonomica.value);
  const errores = {};
  if (!donante) errores.donanteId = "Elige un donante.";
  if (lectura.error) errores.baseLiquidable = lectura.error;
  if (lecturaCuota.error) errores.cuotaAutonomica = lecturaCuota.error;
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;
  pintarResultado(donante, Number(selectorEjercicio.value), lectura.base, lecturaCuota.base);
}

// El BOM al principio hace que Excel lea bien las tildes.
function descargarCsv(texto, nombreFichero) {
  const fichero = new Blob(["\uFEFF" + texto], { type: "text/csv;charset=utf-8" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(fichero);
  enlace.download = nombreFichero;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

function alExportar() {
  const ejercicio = Number(selectorEjercicio.value);
  const filas = filasModelo182(datos.donantes, datos.donaciones, ejercicio);
  if (filas.length === 0) return anunciar(`No hay donaciones en ${ejercicio}: no se ha descargado nada.`);
  descargarCsv(crearCsv(filas), `modelo182-${ejercicio}.csv`);
  anunciar(`Descargado modelo182-${ejercicio}.csv con ${filas.length} donantes.`);
}

function ocultarResultados() {
  document.getElementById("resultado").hidden = true;
  document.getElementById("res-limite").hidden = true;
  document.getElementById("resultado-aragon").hidden = true;
  document.getElementById("res-limite-aragon").hidden = true;
  document.getElementById("res-motivo-aragon").hidden = true;
}

function alCambiarEjercicio() {
  ocultarResultados();
  pintarRecurrentes(Number(selectorEjercicio.value));
}

function iniciar() {
  marcarPaginaActual();
  if (error) return anunciar(error);
  if (datos.donaciones.length === 0) return (document.getElementById("sin-donaciones").hidden = false);
  document.getElementById("zona-simulador").hidden = false;
  document.getElementById("aviso-no-acogida").hidden = Boolean(datos.entidad?.acogidaLey49);
  pintarEjercicios();
  pintarDonantes();
  pintarRecurrentes(Number(selectorEjercicio.value));
  selectorEjercicio.addEventListener("change", alCambiarEjercicio);
  formulario.addEventListener("submit", alCalcular);
  document.getElementById("exportar-182").addEventListener("click", alExportar);
}

iniciar();
