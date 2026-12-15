import test from "node:test";
import assert from "node:assert/strict";
import { validarFecha, validarDonante, validarDonacion } from "../src/js/validacion.js";

const HOY = "2026-12-15";
const donanteValido = {
  tipo: "fisica", nombre: "Ana Pérez Ficticia", nif: "12345678Z", direccion: "Calle Falsa 1",
  codigoPostal: "28001", municipio: "Madrid", provincia: "Madrid", consentimiento: true,
};

test("R3.3: fecha válida, inexistente y futura", () => {
  assert.equal(validarFecha("2026-12-01", HOY), "");
  assert.notEqual(validarFecha("2026-02-30", HOY), "");
  assert.notEqual(validarFecha("15/12/2026", HOY), "");
  assert.equal(validarFecha("2027-01-01", HOY), "La fecha no puede ser futura.");
});

test("R2.3: donante completo no da errores", () => {
  assert.deepEqual(validarDonante(donanteValido, []), {});
});

test("R2.3 y R2.5: faltan campos y consentimiento", () => {
  const errores = validarDonante({ ...donanteValido, nombre: "", codigoPostal: "1", consentimiento: false }, []);
  assert.deepEqual(Object.keys(errores).sort(), ["codigoPostal", "consentimiento", "nombre"]);
});

test("R2.2: NIF jurídico no vale para persona física", () => {
  assert.ok(validarDonante({ ...donanteValido, nif: "G12345674" }, []).nif);
});

test("R2.4: NIF repetido se rechaza, pero no al editar al mismo donante", () => {
  const existentes = [{ id: 1, nif: "12345678z" }];
  assert.ok(validarDonante(donanteValido, existentes).nif);
  assert.deepEqual(validarDonante(donanteValido, existentes, 1), {});
});

test("R2.7: al editar no se pide de nuevo el consentimiento", () => {
  assert.deepEqual(validarDonante({ ...donanteValido, consentimiento: false }, [], 5), {});
});

test("R3.2: donación válida devuelve céntimos", () => {
  const { errores, importeCentimos } = validarDonacion(
    { donanteId: "1", fecha: "2026-12-01", importe: "25,50", formaPago: "efectivo" }, [{ id: 1 }], HOY);
  assert.deepEqual(errores, {});
  assert.equal(importeCentimos, 2550);
});

test("R3.2: donación sin donante, con importe cero y forma de pago rara", () => {
  const { errores } = validarDonacion({ donanteId: "", fecha: "2026-12-01", importe: "0", formaPago: "oro" }, [{ id: 1 }], HOY);
  assert.deepEqual(Object.keys(errores).sort(), ["donanteId", "formaPago", "importe"]);
});
