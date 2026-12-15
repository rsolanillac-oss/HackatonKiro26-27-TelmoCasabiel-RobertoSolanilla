// Página de inicio: cargar los datos de demostración y borrar todos los datos.
import { leerDatos, borrarTodo, reemplazarDatos } from "../almacen.js";
import { validarDatosImportados } from "../validacion.js";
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
  const { error } = borrarTodo();
  if (error) return anunciar(error);
  anunciar("Todos los datos se han borrado.");
}

function descargarCopia() {
  const { datos, error } = leerDatos();
  if (error) return anunciar(error);
  if (!hayDatosGuardados()) return anunciar("No hay datos que descargar.");
  descargarJson(`copia-de-seguridad-${fechaDeHoy()}.json`, datos);
  anunciar("Copia de seguridad descargada.");
}

async function restaurarCopia(evento) {
  const entrada = evento.target;
  const fichero = entrada.files[0];
  if (!fichero) return;
  let datos;
  try {
    datos = JSON.parse(await fichero.text());
  } catch {
    entrada.value = "";
    return anunciar("El fichero no es un JSON válido. No se ha cambiado ningún dato.");
  }
  const errorDeFormato = validarDatosImportados(datos, fechaDeHoy());
  if (errorDeFormato) {
    entrada.value = "";
    return anunciar(`${errorDeFormato} No se ha cambiado ningún dato.`);
  }
  if (await confirmar("Se reemplazarán todos los datos de este navegador por los de la copia. ¿Seguro?")) {
    const { error } = reemplazarDatos(datos);
    anunciar(error ?? "Copia de seguridad restaurada.");
  }
  entrada.value = "";
}

marcarPaginaActual();
document.getElementById("restaurar-copia").addEventListener("change", restaurarCopia);
document.getElementById("cargar-demo").addEventListener("click", cargarDemo);
document.getElementById("copia-seguridad").addEventListener("click", descargarCopia);
document.getElementById("borrar-datos").addEventListener("click", borrarDatos);
