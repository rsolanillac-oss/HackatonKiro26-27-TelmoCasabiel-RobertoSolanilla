// Carga de los datos de demostración, compartida por la gestión y las páginas públicas.
import { hayClaveGuardada, reemplazarDatos } from "../almacen.js";
import { validarDatosImportados } from "../validacion.js";
import { fechaDeHoy } from "../formato.js";
import { anunciar } from "./comun.js";

// Con doble clic (file://) el fetch está bloqueado: los datos llegan en dist/datos-demo.js.
async function descargarDemo() {
  if (globalThis.DATOS_DEMO) return globalThis.DATOS_DEMO;
  const respuesta = await fetch("../data/demo.json");
  if (!respuesta.ok) throw new Error("No se encuentra el fichero de demostración.");
  return respuesta.json();
}

// Descarga, valida y guarda data/demo.json. Devuelve un texto de error o nada.
export async function cargarDemoDesdeFichero() {
  try {
    const demo = await descargarDemo();
    const errorDeFormato = validarDatosImportados(demo, fechaDeHoy());
    if (errorDeFormato) throw new Error(errorDeFormato);
    return reemplazarDatos(demo).error;
  } catch (fallo) {
    return `No se han podido cargar los datos de demostración. ${fallo.message}`;
  }
}

// Solo si la clave no existe: nunca pisa datos guardados (ni datos dañados).
// Devuelve true si ha cargado la demo, para que la página se pinte después.
export async function cargarDemoSiNoHayDatos() {
  if (hayClaveGuardada()) return false;
  const error = await cargarDemoDesdeFichero();
  anunciar(error ?? "Se han cargado datos de demostración ficticios.");
  return !error;
}
