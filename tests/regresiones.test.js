import test from "node:test";
import assert from "node:assert/strict";
import { calcularPorcentaje, calcularProgreso } from "../src/js/proyectos.js";
import { MENSAJE_DONANTE_SUPRIMIDO, donanteActivo, emitirYGuardar, puedeVerCertificado } from "../src/js/almacen.js";

function progreso(recaudado, objetivo) {
  const donaciones = [{ proyectoId: "p", importeCentimos: recaudado }];
  return calcularProgreso({ id: "p", objetivoCentimos: objetivo }, donaciones);
}

test("error 4: porcentaje del proyecto", () => {
  assert.equal(progreso(0, 10000).porcentaje, 0);
  assert.equal(progreso(5000, 10000).porcentaje, 50);
  assert.equal(progreso(9999, 10000).porcentaje, 99);
  assert.equal(progreso(10000, 10000).porcentaje, 100);
});

test("error 4: pasar del objetivo limita a 100 y conserva lo recaudado", () => {
  const p = progreso(12000, 10000);
  assert.equal(p.porcentaje, 100);
  assert.equal(p.recaudadoCentimos, 12000);
});

test("error 4: objetivo 0 o negativo no lanza y da 0", () => {
  assert.doesNotThrow(() => progreso(500, 0));
  assert.equal(progreso(500, 0).porcentaje, 0);
  assert.equal(calcularPorcentaje(500, -1), 0);
  assert.equal(calcularPorcentaje(500, undefined), 0);
});

test("error 1: un donante suprimido no puede ver certificados", () => {
  assert.equal(puedeVerCertificado({ id: 1 }), true);
  assert.equal(puedeVerCertificado({ id: 1, suprimido: true }), false);
  assert.equal(puedeVerCertificado(undefined), false);
  assert.doesNotMatch(MENSAJE_DONANTE_SUPRIMIDO, /\d/);
});

test("error 1 y 2: donanteActivo ignora inexistentes y suprimidos", () => {
  const datos = { donantes: [{ id: 1 }, { id: 2, suprimido: true }] };
  assert.equal(donanteActivo(datos, 1).id, 1);
  assert.equal(donanteActivo(datos, 2), null);
  assert.equal(donanteActivo(datos, 3), null);
  assert.equal(donanteActivo(undefined, 1), null);
});

test("error 3: si falla el guardado se conserva el certificado anterior", () => {
  const datos = { certificadosEmitidos: { d1: { numero: "viejo" } } };
  const fallo = () => ({ error: "lleno" });
  const resultado = emitirYGuardar(datos, "d1", { numero: "nuevo" }, fallo);
  assert.equal(resultado.error, "lleno");
  assert.equal(datos.certificadosEmitidos.d1.numero, "viejo");
});

test("error 3: si falla el guardado de uno nuevo no queda copia", () => {
  const datos = {};
  const resultado = emitirYGuardar(datos, "d2", { numero: "nuevo" }, () => ({ error: "lleno" }));
  assert.ok(resultado.error);
  assert.equal("d2" in datos.certificadosEmitidos, false);
});

test("error 3: si se guarda bien queda la copia nueva", () => {
  const datos = { certificadosEmitidos: { d1: { numero: "viejo" } } };
  assert.deepEqual(emitirYGuardar(datos, "d1", { numero: "nuevo" }, () => ({})), {});
  assert.equal(datos.certificadosEmitidos.d1.numero, "nuevo");
});
