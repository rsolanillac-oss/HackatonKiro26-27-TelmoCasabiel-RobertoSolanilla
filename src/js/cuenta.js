// Cuenta del donante (Mi área): contraseña cifrada con PBKDF2 y estado de socio. Lógica pura.
// La contraseña nunca se guarda: solo se guardan la sal y el hash, en base64.

const ITERACIONES = 100000;
const BYTES_SAL = 16;
const BITS_HASH = 256;
export const MINIMO_CONTRASENA = 8;

function aBase64(bytes) {
  return btoa(String.fromCharCode(...bytes));
}

function deBase64(texto) {
  return Uint8Array.from(atob(texto), (c) => c.charCodeAt(0));
}

async function calcularHash(contrasena, sal) {
  const clave = await crypto.subtle.importKey("raw", new TextEncoder().encode(contrasena), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: ITERACIONES }, clave, BITS_HASH);
  return new Uint8Array(bits);
}

// Devuelve { sal, hash } en base64, con una sal aleatoria nueva.
export async function crearCredencial(contrasena) {
  const sal = crypto.getRandomValues(new Uint8Array(BYTES_SAL));
  return { sal: aBase64(sal), hash: aBase64(await calcularHash(contrasena, sal)) };
}

export async function comprobarCredencial(contrasena, credencial) {
  if (!credencial?.sal || !credencial?.hash) return false;
  const calculado = aBase64(await calcularHash(contrasena, deBase64(credencial.sal)));
  return calculado === credencial.hash;
}

// Texto de error o "".
export function validarContrasena(contrasena) {
  return contrasena.length >= MINIMO_CONTRASENA ? "" : `La contraseña debe tener al menos ${MINIMO_CONTRASENA} caracteres.`;
}

// Es socio quien tiene alguna donación mensual y no se ha dado de baja.
export function esSocio(datos, donanteId) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  const mensual = datos.donaciones.some((d) => d.donanteId === donanteId && d.periodicidad === "mensual");
  return Boolean(donante) && mensual && !donante.bajaSocio;
}

// La baja no borra donaciones ni certificados: solo marca la fecha.
export function darDeBajaSocio(datos, donanteId, hoy) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  if (!donante || !esSocio(datos, donanteId)) return false;
  donante.bajaSocio = hoy;
  return true;
}
