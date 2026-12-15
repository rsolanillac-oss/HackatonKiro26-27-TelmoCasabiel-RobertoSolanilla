import test from "node:test";
import assert from "node:assert/strict";
import { armarCertificado } from "../src/js/certificado.js";
import { claveIndividual, claveAnual, certificadoEmitido, guardarCertificadoEmitido } from "../src/js/emitidos.js";

const entidad = {
  denominacion: "Asociación Ejemplo Solidaria", nif: "G12345674", domicilio: "Calle Inventada 1, 28000 Madrid",
  lugarExpedicion: "Madrid", acogidaLey49: true, firmanteNombre: "Ana Ficticia Lopez", firmanteCargo: "Presidenta",
  destino: "Las donaciones se destinarán a los proyectos de la entidad.",
};
const donante = { id: 3, nombre: "Luis Inventado Perez", nif: "12345678Z", direccion: "Calle Falsa 2", codigoPostal: "28001", municipio: "Madrid", provincia: "Madrid" };
const donacion = { id: 9, donanteId: 3, fecha: "2026-11-10", importeCentimos: 1999, formaPago: "bizum" };

test("Extra 1: las claves son estables y distintas para individual y anual", () => {
  assert.equal(claveIndividual(9), "d9");
  assert.equal(claveAnual(3, 2026), "a3-2026");
});

test("Extra 1.5: datos antiguos sin certificadosEmitidos no dan copia", () => {
  assert.equal(certificadoEmitido({ donantes: [], donaciones: [] }, "d9"), null);
});

test("Extra 1.1: la primera vez se guarda la copia con su fecha de emisión", () => {
  const datos = { donantes: [donante], donaciones: [donacion] };
  guardarCertificadoEmitido(datos, "d9", armarCertificado(entidad, donante, donacion, "2026-12-15"));
  assert.equal(certificadoEmitido(datos, "d9").fechaEmision, "15/12/2026");
});

test("Extra 1.2: la copia no cambia aunque cambien la ficha y el donante", () => {
  const datos = { donantes: [donante], donaciones: [donacion] };
  guardarCertificadoEmitido(datos, "d9", armarCertificado(entidad, donante, donacion, "2026-12-15"));
  const nombreAntes = certificadoEmitido(datos, "d9").entidad.denominacion;
  entidad.denominacion = "Otro nombre";
  donante.nombre = "Otra persona";
  const copia = certificadoEmitido(datos, "d9");
  assert.equal(copia.entidad.denominacion, nombreAntes);
  assert.equal(copia.donante.nombre, "Luis Inventado Perez");
});

test("Extra 1.3: volver a emitir sustituye la copia por una nueva con otra fecha", () => {
  const datos = { donantes: [donante], donaciones: [donacion] };
  guardarCertificadoEmitido(datos, "d9", armarCertificado(entidad, donante, donacion, "2026-12-15"));
  guardarCertificadoEmitido(datos, "d9", armarCertificado(entidad, donante, donacion, "2027-01-02"));
  assert.equal(certificadoEmitido(datos, "d9").fechaEmision, "02/01/2027");
  assert.equal(certificadoEmitido(datos, "d9").donante.nombre, "Otra persona");
});
