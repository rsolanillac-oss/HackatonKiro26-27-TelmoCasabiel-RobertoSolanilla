import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calcularDeduccion, calcularDeduccionAragon, calcularDeduccionSiAcogida, MOTIVO_NO_ACOGIDA, esRecurrente, donantesRecurrentes, importeDelEjercicio } from "../src/js/deduccion.js";

const demo = JSON.parse(readFileSync(new URL("../data/demo.json", import.meta.url), "utf8"));

test("R1.1: 100 € = 80 € (80 % de los primeros 250 €)", () => {
  assert.equal(calcularDeduccion(10000, false).deduccion, 8000);
});

test("R1.1: 250 € = 200 €", () => {
  assert.equal(calcularDeduccion(25000, false).deduccion, 20000);
});

test("R1.1: 500 € no recurrente = 200 + 40 % de 250 = 300 €", () => {
  assert.equal(calcularDeduccion(50000, false).deduccion, 30000);
});

test("R1.1: 500 € recurrente = 200 + 45 % de 250 = 312,50 €", () => {
  assert.equal(calcularDeduccion(50000, true).deduccion, 31250);
});

test("R1.1: ser recurrente no cambia lo que no pasa de 250 €", () => {
  assert.equal(calcularDeduccion(10000, true).deduccion, 8000);
});

test("R1.1: el importe redondea al céntimo (0,01 € * 80 % = 0,01 €)", () => {
  assert.equal(calcularDeduccion(1, false).deduccion, 1);
});

test("R1.2: base liquidable de 3.000 € limita la base a 300 €: 200 + 40 % de 50 = 220 €", () => {
  const r = calcularDeduccion(50000, false, 300000);
  assert.deepEqual(r, { baseDeduccion: 30000, limitada: true, deduccion: 22000 });
});

test("R1.2: base liquidable de 2.000 € limita la base a 200 €: 160 €", () => {
  assert.equal(calcularDeduccion(50000, true, 200000).deduccion, 16000);
});

test("R1.2: si el límite no se alcanza, no se marca como limitada", () => {
  const r = calcularDeduccion(10000, false, 1000000);
  assert.equal(r.limitada, false);
  assert.equal(r.deduccion, 8000);
});

test("R1.3: importe del ejercicio suma solo las donaciones de ese donante y año", () => {
  assert.equal(importeDelEjercicio(demo.donaciones, 1, 2026), 8000);
  assert.equal(importeDelEjercicio(demo.donaciones, 1, 2025), 7500);
});

test("R1.3: recurrente exige donar en N-1 y N-2 sin bajar el importe", () => {
  const d = (anio, importeCentimos) => ({ donanteId: 1, fecha: `${anio}-05-01`, importeCentimos });
  assert.equal(esRecurrente([d(2023, 100), d(2024, 100), d(2025, 150)], 1, 2026), true);
  assert.equal(esRecurrente([d(2023, 100), d(2024, 90), d(2025, 150)], 1, 2026), false);
  assert.equal(esRecurrente([d(2023, 100), d(2024, 100), d(2025, 99)], 1, 2026), false);
  assert.equal(esRecurrente([d(2025, 100)], 1, 2026), false);
});

test("R1.3: sin donación en N-3 sí es recurrente (cuenta como 0)", () => {
  const d = (anio, importeCentimos) => ({ donanteId: 1, fecha: `${anio}-05-01`, importeCentimos });
  assert.equal(esRecurrente([d(2024, 100), d(2025, 100)], 1, 2026), true);
});

test("R1.3: con N-1 menor que N-2 no es recurrente", () => {
  const d = (anio, importeCentimos) => ({ donanteId: 1, fecha: `${anio}-05-01`, importeCentimos });
  assert.equal(esRecurrente([d(2024, 200), d(2025, 100)], 1, 2026), false);
});

test("R1.3: la demo tiene al menos dos donantes recurrentes en 2026", () => {
  const nombres = donantesRecurrentes(demo.donantes, demo.donaciones, 2026).map((x) => x.id);
  assert.deepEqual(nombres, [1, 3, 5]);
});


test("R3.3: 1.000 € a entidad que cumple, cuota 3.000 € = 200 € sin límite", () => {
  assert.deepEqual(calcularDeduccionAragon(100000, true, 300000), { aplica: true, deduccion: 20000, limitada: false, motivo: "" });
});

test("R3.4: con cuota de 1.500 € el máximo es 150 € y se marca como limitada", () => {
  const r = calcularDeduccionAragon(100000, true, 150000);
  assert.equal(r.deduccion, 15000);
  assert.equal(r.limitada, true);
});

test("R3.4: sin cuota no hay límite", () => {
  assert.equal(calcularDeduccionAragon(100000, true, null).deduccion, 20000);
});

test("R3.5: entidad que no cumple = 0 con motivo que cita la estatal", () => {
  const r = calcularDeduccionAragon(100000, false, 300000);
  assert.equal(r.aplica, false);
  assert.equal(r.deduccion, 0);
  assert.match(r.motivo, /deducción estatal sí se aplica/);
});

test("R3.1: la entidad de la demo (cooperación al desarrollo) no cumple lo de Aragón", () => {
  assert.equal(demo.entidad.aragonEcoId, false);
  assert.equal(calcularDeduccionAragon(8000, demo.entidad.aragonEcoId).deduccion, 0);
});

test("R4.1: entidad acogida a la Ley 49/2002 = mismo cálculo que calcularDeduccion", () => {
  const r = calcularDeduccionSiAcogida({ acogidaLey49: true }, 50000, true, 300000);
  assert.deepEqual(r, { aplica: true, motivo: "", ...calcularDeduccion(50000, true, 300000) });
});

test("R4.2: entidad no acogida = sin deducción y con motivo", () => {
  const r = calcularDeduccionSiAcogida({ acogidaLey49: false }, 50000, true, null);
  assert.deepEqual(r, { aplica: false, motivo: MOTIVO_NO_ACOGIDA, baseDeduccion: 0, limitada: false, deduccion: 0 });
});

test("R4.2: sin ficha de entidad tampoco se calcula", () => {
  assert.equal(calcularDeduccionSiAcogida(null, 10000, false).aplica, false);
  assert.equal(calcularDeduccionSiAcogida(undefined, 10000, false).deduccion, 0);
});

test("R4.1: la entidad de la demo está acogida", () => {
  assert.equal(calcularDeduccionSiAcogida(demo.entidad, 10000, false).deduccion, 8000);
});
