// Ficha de la entidad: formulario, guardado y enlace a la página pública.
import { leerDatos, guardarDatos } from "../almacen.js";
import { validarEntidad } from "../validacion.js";
import { anunciar, datosParaGuardar, marcarPaginaActual, mostrarErrores } from "./comun.js";

const CAMPOS_DE_TEXTO = ["denominacion", "nif", "domicilio", "lugarExpedicion", "firmanteNombre", "firmanteCargo", "mision", "correo", "telefono"];
const formulario = document.getElementById("formulario-entidad");

function rellenarFormulario(entidad) {
  for (const campo of CAMPOS_DE_TEXTO) formulario.elements[campo].value = entidad[campo] ?? "";
  formulario.elements.acogidaLey49.checked = Boolean(entidad.acogidaLey49);
}

function leerFormulario() {
  const entidad = {};
  for (const campo of CAMPOS_DE_TEXTO) entidad[campo] = formulario.elements[campo].value.trim();
  entidad.acogidaLey49 = formulario.elements.acogidaLey49.checked;
  return entidad;
}

function actualizarAvisos(entidad) {
  document.getElementById("aviso-no-acogida").hidden = !entidad || entidad.acogidaLey49;
  document.getElementById("enlace-publico").hidden = !entidad;
}

async function guardarFicha(evento) {
  evento.preventDefault();
  const entidad = leerFormulario();
  const errores = validarEntidad(entidad);
  mostrarErrores(formulario, errores);
  if (Object.keys(errores).length > 0) return;
  const datos = await datosParaGuardar();
  if (!datos) return;
  datos.entidad = { ...datos.entidad, ...entidad }; // conserva campos que este formulario no toca
  const { error } = guardarDatos(datos);
  if (error) return anunciar(error);
  actualizarAvisos(datos.entidad);
  anunciar("Datos de la entidad guardados");
}

marcarPaginaActual();
const { datos, error } = leerDatos();
if (error) anunciar(error);
if (datos?.entidad) rellenarFormulario(datos.entidad);
actualizarAvisos(datos?.entidad);
formulario.addEventListener("submit", guardarFicha);
