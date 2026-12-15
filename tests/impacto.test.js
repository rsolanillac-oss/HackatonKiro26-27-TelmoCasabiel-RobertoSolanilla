import test from "node:test";
import assert from "node:assert/strict";
import { EQUIVALENCIAS, AVISO_EQUIVALENCIAS, calcularEquivalencias, fraseEquivalencia } from "../src/js/impacto.js";

test("Extra 2.2: las cuatro equivalencias tienen los importes pedidos", () => {
  assert.deepEqual(EQUIVALENCIAS.map((e) => e.euros), [15, 30, 60, 150]);
  assert.match(EQUIVALENCIAS[0].texto, /kit de material escolar/);
  assert.match(EQUIVALENCIAS[1].texto, /vaso de leche/);
  assert.match(EQUIVALENCIAS[2].texto, /cuatro estudiantes/);
  assert.match(EQUIVALENCIAS[3].texto, /beca agrícola/);
});

test("Extra 2.4: el aviso dice que son ficticias", () => {
  assert.equal(AVISO_EQUIVALENCIAS, "Equivalencias ficticias para la demostración");
});

test("Extra 2.3: por debajo de 15 € no hay ninguna equivalencia", () => {
  assert.deepEqual(calcularEquivalencias(1499), []);
  assert.deepEqual(calcularEquivalencias(0), []);
});

test("Extra 2.3: exactamente 15 € da un kit y nada más", () => {
  const r = calcularEquivalencias(1500);
  assert.equal(r.length, 1);
  assert.equal(r[0].veces, 1);
});

test("Extra 2.3: 100 € caben 6 veces en 15 €, 3 en 30 € y 1 en 60 €, y no llegan a 150 €", () => {
  const r = calcularEquivalencias(10000);
  assert.deepEqual(r.map((e) => [e.euros, e.veces]), [[15, 6], [30, 3], [60, 1]]);
});

test("Extra 2.3: un importe grande cuenta en céntimos sin errores de redondeo", () => {
  const r = calcularEquivalencias(45099); // 450,99 €
  assert.deepEqual(r.map((e) => e.veces), [30, 15, 7, 3]);
});


test("Extra 2.3: la frase deja claro que cada equivalencia es una alternativa", () => {
  const [kit] = calcularEquivalencias(10000);
  assert.equal(fraseEquivalencia(kit), "O bien, lo recaudado equivale a 6 veces un kit de material escolar (15 € cada uno).");
  assert.match(fraseEquivalencia({ ...kit, veces: 1 }), /equivale a 1 vez /);
});
