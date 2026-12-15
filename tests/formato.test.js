import test from "node:test";
import assert from "node:assert/strict";
import { formatearEuros, formatearFecha, formatearMes, formatearFormaDePago, enmascararNif, fechaDeHoy } from "../src/js/formato.js";

// Intl usa un espacio duro antes de €; lo cambiamos por uno normal para comparar.
const sinEspacioDuro = (texto) => texto.replace(/\u00a0/g, " ");

test("R3.6: euros con formato español", () => {
  assert.equal(sinEspacioDuro(formatearEuros(123456)), "1.234,56 €");
  assert.equal(sinEspacioDuro(formatearEuros(5000)), "50,00 €");
  assert.equal(sinEspacioDuro(formatearEuros(1234567)), "12.345,67 €");
});

test("R3.6: fecha dd/mm/aaaa", () => {
  assert.equal(formatearFecha("2026-11-05"), "05/11/2026");
});

test("R10.2: mes en texto", () => {
  assert.equal(formatearMes("2026-11"), "noviembre de 2026");
  assert.equal(formatearMes("2026-01"), "enero de 2026");
});

test("R3.1: forma de pago legible", () => {
  assert.equal(formatearFormaDePago("bizum"), "Bizum");
  assert.equal(formatearFormaDePago("domiciliacion"), "Domiciliación bancaria");
});

test("extra: enmascara el NIF dejando 4 cifras", () => {
  assert.equal(enmascararNif("12345678Z"), "***4567**");
});


test("fechaDeHoy devuelve AAAA-MM-DD", () => {
  assert.match(fechaDeHoy(), /^\d{4}-\d{2}-\d{2}$/);
});
