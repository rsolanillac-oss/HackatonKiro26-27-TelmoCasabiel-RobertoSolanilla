import test from "node:test";
import assert from "node:assert/strict";
import { historicoDelDonante } from "../src/js/resumen.js";

const donaciones = [
  { id: 1, donanteId: 1, fecha: "2025-12-20", importeCentimos: 2000, formaPago: "bizum" },
  { id: 2, donanteId: 1, fecha: "2026-01-05", importeCentimos: 1050, formaPago: "bizum" },
  { id: 3, donanteId: 2, fecha: "2026-01-06", importeCentimos: 9900, formaPago: "tarjeta" },
  { id: 4, donanteId: 1, fecha: "2026-01-05", importeCentimos: 29, formaPago: "tarjeta" },
  { id: 5, donanteId: 1, fecha: "2026-06-01", importeCentimos: 1000, formaPago: "efectivo" },
];

test("Mejora 2.1: solo las donaciones del donante, de la más reciente a la más antigua", () => {
  const { donaciones: lista } = historicoDelDonante(donaciones, 1);
  assert.deepEqual(lista.map((d) => d.id), [5, 4, 2, 1]);
});

test("Mejora 2.1: totales por año en céntimos, del año más reciente al más antiguo", () => {
  const { porAnio, totalCentimos } = historicoDelDonante(donaciones, 1);
  assert.deepEqual(porAnio, [
    { anio: 2026, cantidad: 3, totalCentimos: 2079 },
    { anio: 2025, cantidad: 1, totalCentimos: 2000 },
  ]);
  assert.equal(totalCentimos, 4079);
});

test("Mejora 2.3: un donante sin donaciones da todo vacío", () => {
  assert.deepEqual(historicoDelDonante(donaciones, 99), { donaciones: [], totalCentimos: 0, porAnio: [] });
});
