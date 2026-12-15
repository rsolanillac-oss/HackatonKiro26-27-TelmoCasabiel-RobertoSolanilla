// Ficha de la entidad: formulario, guardado y enlace a la página pública.
import { leerDatos, guardarDatos } from "../almacen.js";
import { validarEntidad, validarLogo } from "../validacion.js";
import { anunciar, datosParaGuardar, marcarPaginaActual, mostrarErrores } from "./comun.js";

const CAMPOS_DE_TEXTO = ["denominacion", "nif", "domicilio", "lugarExpedicion", "firmanteNombre", "firmanteCargo", "mision", "destino", "correo", "telefono"];
const formulario = document.getElementById("formulario-entidad");
let logoActual = ""; // data: del logo elegido; vacío si no hay

function pintarLogo() {
  const vista = document.getElementById("vista-logo");
  vista.src = logoActual;
  vista.alt = formulario.elements.logoAlt.value.trim() || "Vista previa del logo";
  document.getElementById("bloque-vista-logo").hidden = !logoActual;
}

function elegirLogo() {
  const fichero = formulario.elements.logo.files[0];
  if (!fichero) return;
  const lector = new FileReader();
  lector.onload = () => {
    const error = validarLogo(lector.result, "x"); // el texto alternativo se pide al guardar
    if (error) {
      formulario.elements.logo.value = "";
      return mostrarErrores(formulario, { logo: error });
    }
    mostrarErrores(formulario, {});
    logoActual = lector.result;
    pintarLogo();
  };
  lector.readAsDataURL(fichero);
}

function quitarLogo() {
  logoActual = "";
  formulario.elements.logo.value = "";
  formulario.elements.logoAlt.value = "";
  pintarLogo();
  formulario.elements.logo.focus();
  anunciar("Logo quitado. Guarda los datos para confirmar el cambio.");
}

function rellenarFormulario(entidad) {
  for (const campo of CAMPOS_DE_TEXTO) formulario.elements[campo].value = entidad[campo] ?? "";
  formulario.elements.acogidaLey49.checked = Boolean(entidad.acogidaLey49);
  formulario.elements.aragonEcoId.checked = Boolean(entidad.aragonEcoId);
  formulario.elements.logoAlt.value = entidad.logoAlt ?? "";
  logoActual = entidad.logo ?? "";
  pintarLogo();
}

function leerFormulario() {
  const entidad = {};
  for (const campo of CAMPOS_DE_TEXTO) entidad[campo] = formulario.elements[campo].value.trim();
  entidad.acogidaLey49 = formulario.elements.acogidaLey49.checked;
  entidad.aragonEcoId = formulario.elements.aragonEcoId.checked;
  entidad.logo = logoActual;
  entidad.logoAlt = logoActual ? formulario.elements.logoAlt.value.trim() : "";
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
formulario.elements.logo.addEventListener("change", elegirLogo);
formulario.elements.logoAlt.addEventListener("input", pintarLogo);
document.getElementById("quitar-logo").addEventListener("click", quitarLogo);
