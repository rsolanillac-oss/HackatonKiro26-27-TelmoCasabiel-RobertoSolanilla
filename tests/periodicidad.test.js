import test from "node:test";
import assert from "node:assert/strict";
import { validarPeriodicidad, validarDonativoPublico } from "../src/js/validacion.js";
import { formatearPeriodicidad } from "../src/js/formato.js";
import { armarCertificado } from "../src/js/certificado.js";

const formulario = {
  tipo: "fisica", nombre: "Ana Prueba Inventada", nif: "69000001R", direccion: "Calle Falsa 2",
  codigoPostal: "28001", municipio: "Madrid", provincia: "Madrid",
  importe: "35", formaPago: "bizum", consentimiento: true,
};

test("Mejora 3.5: solo vale una vez o mensual", () => {
  assert.equal(validarPeriodicidad("unica"), "");
  assert.equal(validarPeriodicidad("mensual"), "");
  assert.notEqual(validarPeriodicidad("semanal"), "");
  assert.notEqual(validarPeriodicidad(""), "");
});

test("Mejora 3.6: sin periodicidad se entiende una vez", () => {
  assert.equal(validarPeriodicidad(undefined), "");
  assert.deepEqual(validarDonativoPublico(formulario, []).errores, {});
});

test("Mejora 3.5: el donativo público rechaza una periodicidad inválida", () => {
  const { errores } = validarDonativoPublico({ ...formulario, periodicidad: "anual" }, []);
  assert.deepEqual(Object.keys(errores), ["periodicidad"]);
  assert.deepEqual(validarDonativoPublico({ ...formulario, periodicidad: "mensual" }, []).errores, {});
});

test("Mejora 3.4: el texto de periodicidad y el tipo del certificado", () => {
  assert.equal(formatearPeriodicidad("mensual"), "Mensual (socio)");
  assert.equal(formatearPeriodicidad(undefined), "Una vez");
  const entidad = { denominacion: "E", nif: "G12345674", domicilio: "D", lugarExpedicion: "M", firmanteNombre: "F", firmanteCargo: "C" };
  const donante = { nombre: "N", nif: "12345678Z", direccion: "C", codigoPostal: "28001", municipio: "M", provincia: "M" };
  const donacion = { id: 1, fecha: "2026-01-01", importeCentimos: 2000, formaPago: "bizum" };
  assert.equal(armarCertificado(entidad, donante, donacion, "2026-12-15").tipoDonacion, "Donación dineraria");
  assert.equal(armarCertificado(entidad, donante, { ...donacion, periodicidad: "mensual" }, "2026-12-15").tipoDonacion, "Donación dineraria periódica (mensual)");
});
