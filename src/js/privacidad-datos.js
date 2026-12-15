// Derechos sobre los datos personales: descargar y suprimir los datos de un donante (lógica pura).

export const MENSAJE_SUPRESION =
  "Se borrarán el nombre y el domicilio de esta persona. Los certificados ya emitidos y los datos necesarios para las obligaciones fiscales (NIF, donaciones y consentimiento) se conservan bloqueados y no se pueden usar para otra cosa. ¿Seguro?";

const NOMBRE_SUPRIMIDO = "Donante suprimido";

function certificadosDelDonante(datos, donanteId, donaciones) {
  const resultado = {};
  const idsDeDonaciones = donaciones.map((d) => `d${d.id}`);
  for (const [clave, certificado] of Object.entries(datos.certificadosEmitidos ?? {})) {
    if (idsDeDonaciones.includes(clave) || clave.startsWith(`a${donanteId}-`)) resultado[clave] = certificado;
  }
  return resultado;
}

// Todo lo guardado de una persona: su ficha, sus donaciones y sus certificados. null si no existe.
export function exportarDatosDelDonante(datos, donanteId) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  if (!donante) return null;
  const donaciones = datos.donaciones.filter((d) => d.donanteId === donanteId);
  const { credencial, ...fichaSinCredencial } = donante; // la sal y el hash no se entregan
  return { donante: fichaSinCredencial, donaciones, certificadosEmitidos: certificadosDelDonante(datos, donanteId, donaciones) };
}

// Vacía lo que no hace falta conservar. Se queda el NIF, el consentimiento, las donaciones y los certificados.
export function suprimirDatosDelDonante(datos, donanteId) {
  const donante = datos.donantes.find((d) => d.id === donanteId);
  if (!donante) return false;
  donante.nombre = NOMBRE_SUPRIMIDO;
  donante.direccion = "";
  donante.codigoPostal = "";
  donante.municipio = "";
  donante.provincia = "";
  donante.suprimido = true;
  delete donante.credencial; // sin contraseña no se puede volver a entrar en Mi área
  return true;
}
