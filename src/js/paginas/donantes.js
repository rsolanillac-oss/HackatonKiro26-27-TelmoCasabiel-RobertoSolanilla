// Zona de la ONG: alta, edición y listado de donantes.
import { leerDatos, guardarDatos, siguienteId } from "../almacen.js";
import { enmascararNif, fechaDeHoy, formatearEuros, formatearFecha, formatearFormaDePago, formatearPeriodicidad } from "../formato.js";
import { historicoDelDonante } from "../resumen.js";
import { MENSAJE_SUPRESION, exportarDatosDelDonante, suprimirDatosDelDonante } from "../privacidad-datos.js";
import { normalizarNif, validarDonante } from "../validacion.js";
import { anunciar, confirmar, datosParaGuardar, descargarJson, marcarPaginaActual, mostrarErrores } from "./comun.js";

const VERSION_POLITICA = "1.0";
const CAMPOS = ["tipo", "nombre", "nif", "direccion", "codigoPostal", "municipio", "provincia"];
const formulario = document.getElementById("formulario-donante");
let idEditado = null; // null = alta nueva

function cambiarEtiquetaDeNombre() {
  const juridica = formulario.elements.tipo.value === "juridica";
  document.getElementById("etiqueta-nombre").textContent = juridica ? "Razón social (obligatorio)" : "Nombre y apellidos (obligatorio)";
}

function leerFormulario() {
  const valores = {};
  for (const campo of CAMPOS) valores[campo] = formulario.elements[campo].value.trim();
  valores.consentimiento = formulario.elements.consentimiento.checked;
  return valores;
}

function ponerModo(editando) {
  document.getElementById("titulo-formulario").textContent = editando ? "Editar donante" : "Alta de donante";
  document.getElementById("bloque-consentimiento").hidden = editando;
  document.getElementById("boton-cancelar").hidden = !editando;
  document.getElementById("boton-guardar").textContent = editando ? "Guardar cambios" : "Guardar donante";
}

function limpiarFormulario() {
  formulario.reset();
  idEditado = null;
  ponerModo(false);
  cambiarEtiquetaDeNombre();
  mostrarErrores(formulario, {});
}

function empezarEdicion(donante) {
  idEditado = donante.id;
  for (const campo of CAMPOS) formulario.elements[campo].value = donante[campo];
  ponerModo(true);
  cambiarEtiquetaDeNombre();
  const titulo = document.getElementById("titulo-formulario");
  titulo.scrollIntoView();
  titulo.focus();
}

function crearCelda(etiqueta, texto, esCabecera) {
  const celda = document.createElement(esCabecera ? "th" : "td");
  if (esCabecera) celda.scope = "row";
  celda.dataset.label = etiqueta;
  celda.textContent = texto;
  return celda;
}

function crearBotonDeFila(texto, etiquetaAria, alPulsar) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "secundario";
  boton.textContent = texto;
  boton.setAttribute("aria-label", etiquetaAria);
  boton.addEventListener("click", alPulsar);
  return boton;
}

function crearCeldaAcciones(donante) {
  const celda = document.createElement("td");
  celda.dataset.label = "Acciones";
  const historico = crearBotonDeFila("Ver histórico", `Ver histórico de ${donante.nombre}`, () => mostrarHistorico(donante));
  celda.append(historico);
  if (donante.suprimido) return celda; // ya no hay datos que editar, descargar ni suprimir
  celda.prepend(crearBotonDeFila("Editar", `Editar a ${donante.nombre}`, () => empezarEdicion(donante)));
  celda.append(
    crearBotonDeFila("Descargar sus datos (JSON)", `Descargar los datos de ${donante.nombre} (JSON)`, () => descargarDatos(donante)),
    crearBotonDeFila("Suprimir sus datos", `Suprimir los datos de ${donante.nombre}`, () => suprimir(donante)),
  );
  return celda;
}

function descargarDatos(donante) {
  const { datos, error } = leerDatos();
  if (error) return anunciar(error);
  descargarJson(`datos-donante-${donante.id}.json`, exportarDatosDelDonante(datos, donante.id));
  anunciar(`Descargados los datos de ${donante.nombre}.`);
}

async function suprimir(donante) {
  if (!(await confirmar(MENSAJE_SUPRESION))) return;
  const datos = await datosParaGuardar();
  if (!datos || !suprimirDatosDelDonante(datos, donante.id)) return;
  const { error } = guardarDatos(datos);
  if (error) return anunciar(error);
  if (idEditado === donante.id) limpiarFormulario();
  pintarListado(datos.donantes);
  document.getElementById("historico").hidden = true;
  anunciar("Datos suprimidos. Se conservan bloqueados los certificados emitidos y los datos fiscales.");
}

function crearCeldaEnlace(etiqueta, texto, enlace, textoAria) {
  const celda = document.createElement("td");
  celda.dataset.label = etiqueta;
  const vinculo = document.createElement("a");
  vinculo.href = enlace;
  vinculo.textContent = texto;
  vinculo.setAttribute("aria-label", textoAria);
  celda.append(vinculo);
  return celda;
}

function pintarTotalesPorAnio(donante, porAnio) {
  const cuerpo = document.querySelector("#tabla-anios tbody");
  cuerpo.replaceChildren();
  for (const fila of porAnio) {
    const tr = document.createElement("tr");
    tr.append(
      crearCelda("Año", String(fila.anio), true),
      crearCelda("Donaciones", String(fila.cantidad)),
      crearCelda("Total", formatearEuros(fila.totalCentimos)),
      crearCeldaEnlace("Certificado", "Certificado anual", `certificado.html?donante=${donante.id}&ejercicio=${fila.anio}`, `Certificado anual ${fila.anio} de ${donante.nombre}`),
    );
    cuerpo.append(tr);
  }
}

function pintarDonacionesDelDonante(donante, donaciones) {
  const cuerpo = document.querySelector("#tabla-historico tbody");
  cuerpo.replaceChildren();
  for (const donacion of donaciones) {
    const tr = document.createElement("tr");
    tr.append(
      crearCelda("Fecha", formatearFecha(donacion.fecha), true),
      crearCelda("Importe", formatearEuros(donacion.importeCentimos)),
      crearCelda("Forma de pago", formatearFormaDePago(donacion.formaPago)),
      crearCelda("Periodicidad", formatearPeriodicidad(donacion.periodicidad)),
      crearCeldaEnlace("Certificado", "Ver certificado", `certificado.html?donacion=${donacion.id}`, `Ver certificado del ${formatearFecha(donacion.fecha)} de ${donante.nombre}`),
    );
    cuerpo.append(tr);
  }
}

function mostrarHistorico(donante) {
  const { datos } = leerDatos();
  const historico = historicoDelDonante(datos?.donaciones ?? [], donante.id);
  const vacio = historico.donaciones.length === 0;
  document.getElementById("titulo-historico").textContent = `Histórico de ${donante.nombre}`;
  document.getElementById("historico-vacio").hidden = !vacio;
  document.getElementById("tabla-anios").hidden = vacio;
  document.getElementById("tabla-historico").hidden = vacio;
  pintarTotalesPorAnio(donante, historico.porAnio);
  pintarDonacionesDelDonante(donante, historico.donaciones);
  document.getElementById("historico").hidden = false;
  document.getElementById("titulo-historico").focus();
  anunciar(vacio ? `${donante.nombre} no tiene donaciones` : `Histórico de ${donante.nombre}: ${formatearEuros(historico.totalCentimos)} en ${historico.donaciones.length} donaciones`);
}

function pintarListado(donantes) {
  document.getElementById("sin-donantes").hidden = donantes.length > 0;
  document.getElementById("tabla-donantes").hidden = donantes.length === 0;
  const cuerpo = document.querySelector("#tabla-donantes tbody");
  cuerpo.replaceChildren();
  for (const donante of donantes) {
    const fila = document.createElement("tr");
    fila.append(
      crearCelda("Nombre o razón social", donante.nombre, true),
      crearCelda("NIF", enmascararNif(donante.nif)),
      crearCelda("Municipio", donante.municipio),
      crearCeldaAcciones(donante),
    );
    cuerpo.append(fila);
  }
}

function crearDonante(datos, valores) {
  const { consentimiento, ...campos } = valores;
  return {
    id: siguienteId(datos), ...campos, nif: normalizarNif(campos.nif),
    consentimiento: { aceptado: true, fecha: fechaDeHoy(), versionPolitica: VERSION_POLITICA },
  };
}

function actualizarDonante(donante, valores) {
  for (const campo of CAMPOS) donante[campo] = campo === "nif" ? normalizarNif(valores.nif) : valores[campo];
}

async function guardar(evento) {
  evento.preventDefault();
  const datos = await datosParaGuardar();
  if (!datos) return;
  const valores = leerFormulario();
  const errores = validarDonante(valores, datos.donantes, idEditado);
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;
  const editando = idEditado !== null;
  if (editando) actualizarDonante(datos.donantes.find((d) => d.id === idEditado), valores);
  else datos.donantes.push(crearDonante(datos, valores));
  const { error } = guardarDatos(datos);
  if (error) return anunciar(error);
  pintarListado(datos.donantes);
  limpiarFormulario();
  anunciar(editando ? "Donante actualizado" : "Donante guardado");
}

function iniciar() {
  marcarPaginaActual();
  const { datos, error } = leerDatos();
  if (error) anunciar(error);
  if (datos?.entidad?.denominacion) document.getElementById("responsable").textContent = datos.entidad.denominacion;
  pintarListado(datos?.donantes ?? []);
  formulario.elements.tipo.addEventListener("change", cambiarEtiquetaDeNombre);
  document.getElementById("boton-cancelar").addEventListener("click", limpiarFormulario);
  formulario.addEventListener("submit", guardar);
}

iniciar();
