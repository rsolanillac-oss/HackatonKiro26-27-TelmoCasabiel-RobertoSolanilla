import test from "node:test";
import assert from "node:assert/strict";
import { calcularResumen } from "../src/js/resumen.js";

const donacion = (fecha, importeCentimos) => ({ fecha, importeCentimos });

test("R10.4: datos vacíos dan todo a cero", () => {
  assert.deepEqual(calcularResumen({ donantes: [], donaciones: [] }), { totalCentimos: 0, numDonantes: 0, numDonaciones: 0, porMes: [] });
});

test("R10.1 y R10.6: totales en céntimos", () => {
  const r = calcularResumen({ donantes: [{}, {}], donaciones: [donacion("2026-10-01", 1999), donacion("2026-10-02", 1), donacion("2026-11-03", 5000)] });
  assert.equal(r.totalCentimos, 7000);
  assert.equal(r.numDonantes, 2);
  assert.equal(r.numDonaciones, 3);
});

test("R10.2: agrupa por mes y ordena del más antiguo al más reciente", () => {
  const r = calcularResumen({ donantes: [], donaciones: [donacion("2026-11-03", 1000), donacion("2026-09-10", 500), donacion("2026-11-20", 1000)] });
  assert.deepEqual(r.porMes.map((m) => [m.mes, m.numero, m.totalCentimos]), [["2026-09", 1, 500], ["2026-11", 2, 2000]]);
});

test("R10.2: el mes mayor vale 100 y el resto es proporcional", () => {
  const r = calcularResumen({ donantes: [], donaciones: [donacion("2026-09-10", 500), donacion("2026-10-10", 1000), donacion("2026-11-10", 2000)] });
  assert.deepEqual(r.porMes.map((m) => m.porcentaje), [25, 50, 100]);
});

test("R10.2: el porcentaje mínimo es 1", () => {
  const r = calcularResumen({ donantes: [], donaciones: [donacion("2026-09-10", 1), donacion("2026-10-10", 100000)] });
  assert.equal(r.porMes[0].porcentaje, 1);
});

test("R10.2: máximo de 12 meses, los más recientes", () => {
  const donaciones = [];
  for (let mes = 1; mes <= 12; mes++) donaciones.push(donacion(`2025-${String(mes).padStart(2, "0")}-15`, 100));
  donaciones.push(donacion("2026-01-15", 100), donacion("2026-02-15", 100));
  const r = calcularResumen({ donantes: [], donaciones });
  assert.equal(r.porMes.length, 12);
  assert.equal(r.porMes[0].mes, "2025-03");
  assert.equal(r.porMes[11].mes, "2026-02");
});
