import test from "node:test";
import assert from "node:assert/strict";
import { normalizarNif, tipoDeNif, validarNif } from "../src/js/validacion.js";

test("R2.2: DNI válido y letra incorrecta", () => {
  assert.equal(tipoDeNif("12345678Z"), "dni");
  assert.equal(tipoDeNif("00000000T"), "dni");
  assert.equal(tipoDeNif("12345678A"), "");
});

test("R2.2: NIE válido y letra incorrecta", () => {
  assert.equal(tipoDeNif("X0000000T"), "nie");
  assert.equal(tipoDeNif("Y0000000Z"), "nie");
  assert.equal(tipoDeNif("Z0000000M"), "nie");
  assert.equal(tipoDeNif("X0000000A"), "");
});

test("R1.3: formato erróneo", () => {
  for (const texto of ["", "abc", "1234567Z", "123456789", "G1234567", "I12345674", "12345678ZZ"]) {
    assert.equal(tipoDeNif(texto), "", texto);
  }
});

test("normaliza mayúsculas, espacios y guiones", () => {
  assert.equal(normalizarNif(" 12345678-z "), "12345678Z");
  assert.equal(tipoDeNif("12345678 z"), "dni");
  assert.equal(tipoDeNif("g-1234567-4"), "juridica");
});

test("R1.3: control con letra obligatoria (P, Q, R, S, N, W)", () => {
  assert.equal(tipoDeNif("P1234567D"), "juridica");
  assert.equal(tipoDeNif("Q1234567D"), "juridica");
  assert.equal(tipoDeNif("P12345674"), "", "con dígito no vale");
  assert.equal(tipoDeNif("P1234567E"), "", "letra equivocada");
});

test("R1.3: control con dígito obligatorio (A, B, E, H)", () => {
  assert.equal(tipoDeNif("A12345674"), "juridica");
  assert.equal(tipoDeNif("B12345674"), "juridica");
  assert.equal(tipoDeNif("A1234567D"), "", "con letra no vale");
  assert.equal(tipoDeNif("A12345675"), "", "dígito equivocado");
});

test("R1.3: control con letra o dígito (resto de tipos)", () => {
  assert.equal(tipoDeNif("G12345674"), "juridica");
  assert.equal(tipoDeNif("G1234567D"), "juridica");
  assert.equal(tipoDeNif("G12345675"), "");
});

test("R2.2: persona física acepta DNI y NIE, y rechaza NIF jurídico", () => {
  assert.equal(validarNif("12345678Z", "fisica"), "");
  assert.equal(validarNif("X0000000T", "fisica"), "");
  assert.notEqual(validarNif("G12345674", "fisica"), "");
});

test("R2.2: persona jurídica acepta NIF jurídico y rechaza DNI", () => {
  assert.equal(validarNif("G12345674", "juridica"), "");
  assert.notEqual(validarNif("12345678Z", "juridica"), "");
});

test("R1.3: NIF vacío da error", () => {
  assert.notEqual(validarNif("", "fisica"), "");
  assert.notEqual(validarNif("  ", "juridica"), "");
});
