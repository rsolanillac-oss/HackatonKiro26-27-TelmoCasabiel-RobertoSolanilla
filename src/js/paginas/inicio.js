// Página de inicio: cargar los datos de demostración y borrar todos los datos.
import { leerDatos, borrarTodo } from "../almacen.js";
import { fechaDeHoy } from "../formato.js";
import { anunciar, confirmar, descargarJson, marcarPaginaActual } from "./comun.js";
import { cargarDemoDesdeFichero } from "./demo.js";

function hayDatosGuardados() {
  const { datos, error } = leerDatos();
  if (error) return true; // datos ilegibles: también hay que pedir permiso antes de pisarlos
  return Boolean(datos.entidad) || datos.donantes.length > 0 || datos.donaciones.length > 0;
}

async function cargarDemo() {
  if (hayDatosGuardados() && !(await confirmar("Ya hay datos guardados. ¿Quieres sustituirlos por los de demostración?"))) return;
  const error = await cargarDemoDesdeFichero();
  anunciar(error ?? "Datos de demostración cargados.");
}

async function borrarDatos() {
  if (!(await confirmar("Se borrarán todos los datos guardados en este navegador. ¿Seguro?"))) return;
  borrarTodo();
  anunciar("Todos los datos se han borrado.");
}

function descargarCopia() {
  const { datos, error } = leerDatos();
  if (error) return anunciar(error);
  if (!hayDatosGuardados()) return anunciar("No hay datos que descargar.");
  descargarJson(`copia-de-seguridad-${fechaDeHoy()}.json`, datos);
  anunciar("Copia de seguridad descargada.");
}

marcarPaginaActual();
document.getElementById("cargar-demo").addEventListener("click", cargarDemo);
document.getElementById("copia-seguridad").addEventListener("click", descargarCopia);
document.getElementById("borrar-datos").addEventListener("click", borrarDatos);
