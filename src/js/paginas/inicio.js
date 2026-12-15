// Página de inicio: cargar los datos de demostración y borrar todos los datos.
import { leerDatos, reemplazarDatos, borrarTodo } from "../almacen.js";
import { validarDatosImportados } from "../validacion.js";
import { fechaDeHoy } from "../formato.js";
import { anunciar, confirmar, marcarPaginaActual } from "./comun.js";

function hayDatosGuardados() {
  const { datos, error } = leerDatos();
  if (error) return true; // datos ilegibles: también hay que pedir permiso antes de pisarlos
  return Boolean(datos.entidad) || datos.donantes.length > 0 || datos.donaciones.length > 0;
}

async function descargarDemo() {
  const respuesta = await fetch("../data/demo.json");
  if (!respuesta.ok) throw new Error("No se encuentra el fichero de demostración.");
  return respuesta.json();
}

async function cargarDemo() {
  if (hayDatosGuardados() && !(await confirmar("Ya hay datos guardados. ¿Quieres sustituirlos por los de demostración?"))) return;
  try {
    const demo = await descargarDemo();
    const errorDeFormato = validarDatosImportados(demo, fechaDeHoy());
    if (errorDeFormato) throw new Error(errorDeFormato);
    const { error } = reemplazarDatos(demo);
    anunciar(error ?? "Datos de demostración cargados.");
  } catch (fallo) {
    anunciar(`No se han podido cargar los datos de demostración. ${fallo.message}`);
  }
}

async function borrarDatos() {
  if (!(await confirmar("Se borrarán todos los datos guardados en este navegador. ¿Seguro?"))) return;
  borrarTodo();
  anunciar("Todos los datos se han borrado.");
}

marcarPaginaActual();
document.getElementById("cargar-demo").addEventListener("click", cargarDemo);
document.getElementById("borrar-datos").addEventListener("click", borrarDatos);
