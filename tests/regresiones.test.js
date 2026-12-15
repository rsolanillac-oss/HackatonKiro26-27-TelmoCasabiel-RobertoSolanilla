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


import { validarDonacion, validarDonante } from "../src/js/validacion.js";
import { filasModelo182 } from "../src/js/modelo182.js";
import { borrarTodo, hayClaveGuardada, leerDatos } from "../src/js/almacen.js";

test("fallo 1: no se registran donaciones de un donante suprimido", () => {
  const donantes = [{ id: 1, suprimido: true }];
  const { errores } = validarDonacion({ donanteId: "1", fecha: "2026-01-01", importe: "10", formaPago: "transferencia" }, donantes, "2026-12-15");
  assert.equal(errores.donanteId, "No se pueden registrar donaciones de una persona cuyos datos se han suprimido.");
});

test("fallo 2: el modelo 182 excluye donantes suprimidos", () => {
  const donantes = [{ id: 1, suprimido: true, nif: "", nombre: "Donante suprimido", codigoPostal: "", tipo: "fisica" }];
  const donaciones = [{ donanteId: 1, importeCentimos: 1000, fecha: "2026-03-01" }];
  assert.deepEqual(filasModelo182(donantes, donaciones, 2026), []);
});

test("fallo 3: un donante suprimido no cuenta como NIF repetido", () => {
  const donantes = [{ id: 1, suprimido: true, nif: "46183925V" }];
  const errores = validarDonante({ nombre: "Lucía", nif: "46183925V", tipo: "fisica" }, donantes);
  assert.equal(errores.nif, undefined);
});

test("fallo 5: borrarTodo deja datos vacíos y la clave guardada", () => {
  const memoria = new Map();
  globalThis.localStorage = {
    getItem: (k) => (memoria.has(k) ? memoria.get(k) : null),
    setItem: (k, v) => memoria.set(k, String(v)),
    removeItem: (k) => memoria.delete(k),
  };
  borrarTodo();
  assert.equal(hayClaveGuardada(), true);
  assert.deepEqual(leerDatos().datos.donantes, []);
  delete globalThis.localStorage;
});


test("restaurar copia: el validador rechaza un JSON inválido y acepta la demo", async () => {
  const { readFile } = await import("node:fs/promises");
  const { validarDatosImportados } = await import("../src/js/validacion.js");
  const demo = JSON.parse(await readFile(new URL("../data/demo.json", import.meta.url), "utf8"));
  assert.notEqual(validarDatosImportados({ foo: 1 }, "2026-12-15"), "");
  assert.equal(validarDatosImportados(demo, "2026-12-15"), "");
});


// --- Validación de copias importadas ---
import { readFileSync } from "node:fs";
import { validarDatosImportados } from "../src/js/validacion.js";

const HOY = "2026-12-15";
const demo = () => JSON.parse(readFileSync(new URL("../data/demo.json", import.meta.url), "utf8"));

test("importar: demo.json es válido", () => {
  assert.equal(validarDatosImportados(demo(), HOY), "");
});

test("importar: versión 999 rechazada", () => {
  const d = demo();
  d.version = 999;
  assert.match(validarDatosImportados(d, HOY), /Versión de copia no compatible/);
});

test("importar: donante null da error sin excepción", () => {
  const d = demo();
  d.donantes[0] = null;
  assert.notEqual(validarDatosImportados(d, HOY), "");
});

test("importar: id de donación duplicado rechazado", () => {
  const d = demo();
  d.donaciones[1].id = d.donaciones[0].id;
  assert.equal(validarDatosImportados(d, HOY), "Hay identificadores repetidos.");
});

test("importar: siguienteId ya usado rechazado", () => {
  const d = demo();
  d.siguienteId = d.donaciones[0].id;
  assert.notEqual(validarDatosImportados(d, HOY), "");
});

test("importar: donante suprimido con sus donaciones aceptado", () => {
  const d = demo();
  const id = d.donaciones[0].donanteId;
  const i = d.donantes.findIndex((x) => x.id === id);
  d.donantes[i] = { id, suprimido: true };
  assert.equal(validarDatosImportados(d, HOY), "");
});

test("importar: entidad null aceptada", () => {
  const d = demo();
  d.entidad = null;
  assert.equal(validarDatosImportados(d, HOY), "");
});
