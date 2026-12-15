// Datos de apoyo para el modelo 182 (lógica pura). No es el formato oficial de la AEAT.
import { esRecurrente, importeDelEjercicio } from "./deduccion.js";

const CABECERA = ["NIF", "Nombre o razón social", "Provincia", "Clave", "Importe", "Recurrencia", "Naturaleza"];
const CLAVE_DONATIVO = "A";

// Una fila por donante con donaciones en el ejercicio.
export function filasModelo182(donantes, donaciones, ejercicio) {
  return donantes
    .filter((d) => !d.suprimido) // sin datos fiscales completos
    .map((d) => ({ donante: d, importeCentimos: importeDelEjercicio(donaciones, d.id, ejercicio) }))
    .filter((x) => x.importeCentimos > 0)
    .map(({ donante, importeCentimos }) => ({
      nif: donante.nif,
      nombre: donante.nombre,
      provincia: donante.codigoPostal.slice(0, 2),
      clave: CLAVE_DONATIVO,
      importeCentimos,
      recurrente: esRecurrente(donaciones, donante.id, ejercicio),
      naturaleza: donante.tipo === "fisica" ? "F" : "J",
    }));
}

// Un texto que empieza por = + - o @ lo ejecutaría una hoja de cálculo: se le antepone una comilla simple.
function prepararTexto(texto) {
  const seguro = /^[=+\-@]/.test(texto) ? `'${texto}` : texto;
  return /[;"\r\n]/.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro;
}

function importeConComa(centimos) {
  return `${Math.floor(centimos / 100)},${String(centimos % 100).padStart(2, "0")}`;
}

// Separado por ; porque en español la coma es el separador decimal.
export function crearCsv(filas) {
  const lineas = filas.map((f) =>
    [f.nif, f.nombre, f.provincia, f.clave, importeConComa(f.importeCentimos), f.recurrente ? "SI" : "NO", f.naturaleza]
      .map((valor) => prepararTexto(String(valor)))
      .join(";"),
  );
  return [CABECERA.join(";"), ...lineas].join("\r\n") + "\r\n";
}
