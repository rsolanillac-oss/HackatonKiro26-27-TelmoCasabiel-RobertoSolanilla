import test from "node:test";
import assert from "node:assert/strict";
import { camposQueFaltan, numeroDeCertificado, armarCertificado, textoParaLeer, MENCION_MECENAZGO, MENCION_IRREVOCABLE } from "../src/js/certificado.js";

const entidad = {
  denominacion: "Asociación Ejemplo Solidaria", nif: "G12345674", domicilio: "Calle Inventada 1, 28000 Madrid",
  lugarExpedicion: "Madrid", acogidaLey49: true, firmanteNombre: "Ana Ficticia Lopez", firmanteCargo: "Presidenta",
  destino: "Las donaciones se destinarán a los proyectos de la entidad, en cumplimiento de sus fines.",
};
const donante = {
  nombre: "Luis Inventado Perez", nif: "12345678Z", direccion: "Calle Falsa 2",
  codigoPostal: "28001", municipio: "Madrid", provincia: "Madrid",
};
const donacion = { id: 7, donanteId: 1, fecha: "2026-11-30", importeCentimos: 123456, formaPago: "transferencia" };

test("R4.1: contiene todos los datos del artículo 24", () => {
  const c = armarCertificado(entidad, donante, donacion, "2026-12-15");
  assert.equal(c.titulo, "Certificado de donativo");
  assert.deepEqual(c.entidad, { denominacion: entidad.denominacion, nif: "G12345674", domicilio: entidad.domicilio });
  assert.equal(c.donante.nombre, "Luis Inventado Perez");
  assert.equal(c.donante.nif, "12345678Z");
  assert.match(c.donante.domicilio, /Calle Falsa 2, 28001 Madrid \(Madrid\)/);
  assert.equal(c.fecha, "30/11/2026");
  assert.match(c.importe, /1\.234,56/);
  assert.equal(c.formaPago, "Transferencia");
  assert.equal(c.tipoDonacion, "Donación dineraria");
  assert.equal(c.fechaEmision, "15/12/2026");
  assert.equal(c.lugarExpedicion, "Madrid");
  assert.equal(c.firmanteNombre, "Ana Ficticia Lopez");
  assert.equal(c.firmanteCargo, "Presidenta");
  assert.equal(c.destino, entidad.destino);
});

test("R4.1.3 y R4.1.5: las menciones literales no cambian", () => {
  const c = armarCertificado(entidad, donante, donacion, "2026-12-15");
  assert.equal(c.mencionMecenazgo, MENCION_MECENAZGO);
  assert.equal(c.mencionIrrevocable, MENCION_IRREVOCABLE);
  assert.match(MENCION_MECENAZGO, /artículo 16 de la Ley 49\/2002, de 23 de diciembre/);
  assert.match(MENCION_IRREVOCABLE, /^La donación tiene carácter irrevocable, sin perjuicio de lo establecido en las normas imperativas civiles/);
});

test("R4.1.6: el número de certificado es estable y único por donación", () => {
  assert.equal(numeroDeCertificado(donacion), "2026-0007");
  assert.equal(numeroDeCertificado({ ...donacion }), numeroDeCertificado(donacion));
  assert.notEqual(numeroDeCertificado({ ...donacion, id: 8 }), numeroDeCertificado(donacion));
});

test("R4.2: entidad completa no tiene campos pendientes", () => {
  assert.deepEqual(camposQueFaltan(entidad), []);
});

test("R4.2: indica el campo que falta", () => {
  const faltan = camposQueFaltan({ ...entidad, firmanteCargo: "  ", lugarExpedicion: "" });
  assert.deepEqual(faltan, ["Lugar de expedición", "Cargo de la persona que firma"]);
});

test("R4.1.7 y R4.2: sin destino de las donaciones no se puede emitir el certificado", () => {
  assert.deepEqual(camposQueFaltan({ ...entidad, destino: "  " }), ["Destino de las donaciones"]);
  assert.deepEqual(camposQueFaltan({ ...entidad, destino: undefined }), ["Destino de las donaciones"]);
});

test("R4.1.7: el texto para leer en voz alta incluye el destino", () => {
  const c = armarCertificado(entidad, donante, donacion, "2026-12-15");
  assert.match(textoParaLeer(c), /Destino de las donaciones: Las donaciones se destinarán a los proyectos/);
});

test("R4.2 y R9.2: entidad no acogida o inexistente", () => {
  assert.deepEqual(camposQueFaltan({ ...entidad, acogidaLey49: false }), ["Acogida al régimen fiscal de la Ley 49/2002"]);
  assert.equal(camposQueFaltan(null).length, 8);
});
