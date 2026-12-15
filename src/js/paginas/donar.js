// Página pública de donación: se genera con la ficha y guarda donante y donación (pago simulado).
import { leerDatos, guardarDatos, siguienteId } from "../almacen.js";
import { camposQueFaltan } from "../certificado.js";
import { crearCredencial, validarContrasena } from "../cuenta.js";
import { fechaDeHoy } from "../formato.js";
import { validarProyecto } from "../proyectos.js";
import { convertirImporteACentimos, normalizarNif, normalizarTelefono, validarDonativoPublico } from "../validacion.js";
import { anunciar, mostrarErrores, pintarCabeceraPublica } from "./comun.js";
import { cargarDemoSiNoHayDatos } from "./demo.js";

const VERSION_POLITICA = "1.0";
const formulario = document.getElementById("formulario-donar");
const botonesImporte = document.querySelectorAll("[data-importe]");

function mostrar(id, visible) {
  document.getElementById(id).hidden = !visible;
}

function pintarDatosDeLaEntidad(entidad) {
  document.getElementById("titulo").textContent = `Dona a ${entidad.denominacion}`;
  document.getElementById("mision").textContent = entidad.mision;
  document.getElementById("responsable").textContent = entidad.denominacion;
  const logo = document.getElementById("logo-donar");
  if (entidad.logo) {
    logo.src = entidad.logo; // ya validado al guardar la ficha
    logo.alt = entidad.logoAlt;
    logo.hidden = false;
  }
  const correo = document.getElementById("enlace-correo");
  correo.textContent = entidad.correo;
  correo.href = `mailto:${entidad.correo}`;
  const telefono = document.getElementById("enlace-telefono");
  telefono.textContent = entidad.telefono;
  telefono.href = `tel:+34${normalizarTelefono(entidad.telefono)}`;
  document.getElementById("fecha-hoy").textContent = new Date().toLocaleDateString("es-ES");
}

// El botón elegido lleva aria-pressed="true"; si el importe escrito no coincide con ninguno, ninguno queda marcado.
function marcarBotonElegido() {
  const { centimos } = convertirImporteACentimos(formulario.elements.importe.value);
  for (const boton of botonesImporte) {
    boton.setAttribute("aria-pressed", String(centimos === Number(boton.dataset.importe) * 100));
  }
}

function elegirImporte(boton) {
  formulario.elements.importe.value = boton.dataset.importe;
  marcarBotonElegido();
}

function cambiarEtiquetaDeNombre() {
  const juridica = formulario.elements.tipo.value === "juridica";
  document.getElementById("etiqueta-nombre").textContent = juridica ? "Razón social (obligatorio)" : "Nombre y apellidos (obligatorio)";
}

function leerFormulario() {
  const campos = ["tipo", "nombre", "nif", "direccion", "codigoPostal", "municipio", "provincia", "importe", "formaPago", "proyectoId"];
  const valores = {};
  for (const campo of campos) valores[campo] = formulario.elements[campo].value.trim();
  valores.consentimiento = formulario.elements.consentimiento.checked;
  valores.periodicidad = formulario.elements.periodicidad.value;
  valores.crearArea = formulario.elements.crearArea.checked;
  valores.contrasena = formulario.elements.contrasena.value; // sin recortar: los espacios cuentan
  return valores;
}

function crearDonante(datos, valores, hoy) {
  const donante = {
    id: siguienteId(datos), tipo: valores.tipo, nombre: valores.nombre, nif: normalizarNif(valores.nif),
    direccion: valores.direccion, codigoPostal: valores.codigoPostal, municipio: valores.municipio, provincia: valores.provincia,
    consentimiento: { aceptado: true, fecha: hoy, versionPolitica: VERSION_POLITICA },
  };
  datos.donantes.push(donante);
  return donante;
}

// Sin proyecto elegido no se guarda el campo: la donación es general.
function crearDonacion(datos, donante, valores, importeCentimos, hoy) {
  const donacion = { id: siguienteId(datos), donanteId: donante.id, fecha: hoy, importeCentimos, formaPago: valores.formaPago, periodicidad: valores.periodicidad };
  if (valores.proyectoId) donacion.proyectoId = valores.proyectoId;
  return donacion;
}

// Solo una persona nueva puede crear su área aquí: si el NIF ya existe, cualquiera podría quedarse con su cuenta.
function errorDeContrasena(valores, donanteExistente) {
  if (!valores.crearArea) return "";
  const error = validarContrasena(valores.contrasena);
  if (error) return error;
  return donanteExistente ? "Ya hay una persona registrada con ese NIF. Para crear su área, contacta con la entidad." : "";
}

async function donar(evento) {
  evento.preventDefault();
  const valores = leerFormulario();
  // La credencial se calcula antes de leer: después no hay awaits y no se pisan cambios de otra pestaña.
  const credencial = valores.crearArea ? await crearCredencial(valores.contrasena) : null;
  const { datos, error } = leerDatos();
  if (error) return anunciar("No se pueden guardar donaciones ahora mismo.");
  const { errores, donanteExistente, importeCentimos } = validarDonativoPublico(valores, datos.donantes, datos.proyectos ?? []);
  const errorContrasena = errorDeContrasena(valores, donanteExistente);
  if (errorContrasena) errores.contrasena = errorContrasena;
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;
  const hoy = fechaDeHoy();
  const donante = donanteExistente ?? crearDonante(datos, valores, hoy);
  if (credencial) donante.credencial = credencial;
  if (valores.periodicidad === "mensual") delete donante.bajaSocio; // vuelve a ser socio
  const donacion = crearDonacion(datos, donante, valores, importeCentimos, hoy);
  datos.donaciones.push(donacion);
  const resultado = guardarDatos(datos);
  if (resultado.error) return anunciar(resultado.error);
  location.href = `certificado.html?donacion=${donacion.id}&origen=donar`;
}

// Rellena el selector con los proyectos. Con ?proyecto=<id> y un proyecto que existe, viene elegido.
function pintarSelectorDeProyectos(proyectos) {
  const selector = formulario.elements.proyectoId;
  for (const proyecto of proyectos) {
    const opcion = document.createElement("option");
    opcion.value = proyecto.id;
    opcion.textContent = proyecto.titulo;
    selector.append(opcion);
  }
  const pedido = new URLSearchParams(location.search).get("proyecto");
  if (validarProyecto(pedido, proyectos) === "") selector.value = pedido ?? "";
}

// Preselecciona con ?importe=<euros> y ?periodicidad=mensual; los valores no válidos se ignoran.
function preseleccionarDesdeLaUrl() {
  const parametros = new URLSearchParams(location.search);
  const importe = parametros.get("importe");
  if (importe !== null && convertirImporteACentimos(importe).centimos) {
    formulario.elements.importe.value = importe.replace(",", ".");
    marcarBotonElegido();
  }
  const mensual = document.getElementById("periodicidad-mensual");
  if (parametros.get("periodicidad") === "mensual" && mensual) mensual.checked = true;
}

function iniciar() {
  const { datos, error } = leerDatos();
  pintarCabeceraPublica(datos?.entidad);
  if (error) return anunciar("No se pueden guardar donaciones ahora mismo.");
  if (!datos.entidad || camposQueFaltan(datos.entidad).length > 0) return mostrar("no-disponible", true);
  pintarDatosDeLaEntidad(datos.entidad);
  pintarSelectorDeProyectos(datos.proyectos ?? []);
  preseleccionarDesdeLaUrl();
  mostrar("datos-entidad", true);
  mostrar("formulario-donar", true);
  botonesImporte.forEach((boton) => boton.addEventListener("click", () => elegirImporte(boton)));
  formulario.elements.importe.addEventListener("input", marcarBotonElegido);
  formulario.elements.tipo.addEventListener("change", cambiarEtiquetaDeNombre);
  formulario.elements.crearArea.addEventListener("change", () => {
    mostrar("bloque-contrasena", formulario.elements.crearArea.checked);
  });
  formulario.addEventListener("submit", donar);
}

await cargarDemoSiNoHayDatos(); // antes de pintar, para que la página ya vea los datos
iniciar();
