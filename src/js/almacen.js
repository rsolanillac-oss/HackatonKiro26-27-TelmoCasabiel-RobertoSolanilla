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

function cerrarSesion() {
  try {
    if (typeof sessionStorage !== "undefined") sessionStorage.removeItem("donaciones.sesion");
  } catch {
    // Sin sessionStorage no hay sesión que cerrar.
  }
}

export function reemplazarDatos(datos) {
  cerrarSesion();
  return guardarDatos(datos);
}

export function borrarTodo() {
  cerrarSesion();
  return guardarDatos(datosVacios()); // con la clave presente, la portada no vuelve a cargar la demo sola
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

export const MENSAJE_DONANTE_SUPRIMIDO = "Este certificado no está disponible: los datos de la persona donante se han suprimido.";

// Un donante suprimido no muestra certificados, ni siquiera la copia ya emitida.
export function puedeVerCertificado(donante) {
  return Boolean(donante) && !donante.suprimido;
}

// El donante con ese id si existe y no está suprimido; si no, null.
export function donanteActivo(datos, donanteId) {
  const donante = datos?.donantes?.find((d) => d.id === donanteId);
  return puedeVerCertificado(donante) ? donante : null;
}

// Guarda la copia del certificado. Si falla el guardado, deja la copia anterior como estaba.
export function emitirYGuardar(datos, clave, certificado, guardar = guardarDatos) {
  datos.certificadosEmitidos ??= {};
  const habiaAnterior = clave in datos.certificadosEmitidos;
  const anterior = datos.certificadosEmitidos[clave];
  datos.certificadosEmitidos[clave] = certificado;
  const { error } = guardar(datos);
  if (!error) return {};
  if (habiaAnterior) datos.certificadosEmitidos[clave] = anterior;
  else delete datos.certificadosEmitidos[clave];
  return { error };
}

// Entrega el siguiente identificador. La página debe guardar los datos después.
export function siguienteId(datos) {
  const id = datos.siguienteId;
  datos.siguienteId = id + 1;
  return id;
}
