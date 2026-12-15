// Único módulo que toca localStorage. Todos los datos van bajo una sola clave versionada.

const CLAVE = "donaciones.v1";

export function datosVacios() {
  return { version: 1, siguienteId: 1, entidad: null, donantes: [], donaciones: [] };
}

function tieneFormatoValido(datos) {
  return datos && Array.isArray(datos.donantes) && Array.isArray(datos.donaciones) && Number.isInteger(datos.siguienteId);
}

// Devuelve { datos } o { error }. Nunca borra ni corrige lo guardado.
export function leerDatos() {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (texto === null) return { datos: datosVacios() };
    const datos = JSON.parse(texto);
    return tieneFormatoValido(datos) ? { datos } : { error: "Los datos guardados no tienen el formato esperado." };
  } catch {
    return { error: "No se pueden leer los datos guardados en este navegador." };
  }
}

// true si ya existe algo bajo la clave, aunque no se pueda leer.
export function hayClaveGuardada() {
  try {
    return localStorage.getItem(CLAVE) !== null;
  } catch {
    return true; // sin acceso al almacenamiento no se intenta escribir
  }
}

// Si el almacenamiento está lleno, setItem falla y lo anterior se queda como estaba.
export function guardarDatos(datos) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
    return {};
  } catch {
    return { error: "No se ha podido guardar: el almacenamiento del navegador está lleno o no está disponible." };
  }
}

export function reemplazarDatos(datos) {
  return guardarDatos(datos);
}

export function borrarTodo() {
  localStorage.removeItem(CLAVE);
}

// Preferencia de alto contraste. Va con su propia clave porque no es un dato de donaciones:
// así "Borrar todos los datos" no cambia cómo se ve la página.
const CLAVE_CONTRASTE = "donaciones.contraste";

export function leerContraste() {
  try {
    return localStorage.getItem(CLAVE_CONTRASTE) === "si";
  } catch {
    return false;
  }
}

export function guardarContraste(activo) {
  try {
    localStorage.setItem(CLAVE_CONTRASTE, activo ? "si" : "no");
  } catch {
    // Si no se puede guardar, el contraste sigue activo en esta página y ya está.
  }
}

// Entrega el siguiente identificador. La página debe guardar los datos después.
export function siguienteId(datos) {
  const id = datos.siguienteId;
  datos.siguienteId = id + 1;
  return id;
}
