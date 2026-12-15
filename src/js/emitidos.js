// Certificados emitidos: copia del contenido que se guarda la primera vez que se muestra (lógica pura).
// Así el certificado no cambia aunque después cambien la ficha de la entidad o los datos del donante.

export function claveIndividual(donacionId) {
  return `d${donacionId}`;
}

export function claveAnual(donanteId, ejercicio) {
  return `a${donanteId}-${ejercicio}`;
}

// Devuelve la copia guardada o null. Los datos antiguos no tienen certificadosEmitidos.
export function certificadoEmitido(datos, clave) {
  return datos.certificadosEmitidos?.[clave] ?? null;
}

// El certificado ya lleva su fecha de emisión. La página guarda los datos después.
export function guardarCertificadoEmitido(datos, clave, certificado) {
  datos.certificadosEmitidos ??= {};
  datos.certificadosEmitidos[clave] = certificado;
}
