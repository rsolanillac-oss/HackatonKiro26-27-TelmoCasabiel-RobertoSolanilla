import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { crearCsv, filasModelo182 } from "../src/js/modelo182.js";

const demo = JSON.parse(readFileSync(new URL("../data/demo.json", import.meta.url), "utf8"));

test("R2.1: hay una fila por donante con donaciones en el ejercicio", () => {
  assert.equal(filasModelo182(demo.donantes, demo.donaciones, 2026).length, 6);
  assert.equal(filasModelo182(demo.donantes, demo.donaciones, 2025).length, 5);
  assert.deepEqual(filasModelo182(demo.donantes, demo.donaciones, 2020), []);
});

test("R2.2: la fila lleva NIF, provincia del código postal, clave A, importe, recurrencia y naturaleza", () => {
  const lucia = filasModelo182(demo.donantes, demo.donaciones, 2026).find((f) => f.nif === "46183925V");
  assert.deepEqual(lucia, {
    nif: "46183925V",
    nombre: "Lucía Marín Ficticia",
    provincia: "50",
    clave: "A",
    importeCentimos: 8000,
    recurrente: true,
    naturaleza: "F",
  });
});

test("R2.2: personas jurídicas con naturaleza J y no recurrentes con NO", () => {
  const filas = filasModelo182(demo.donantes, demo.donaciones, 2026);
  assert.equal(filas.find((f) => f.nif === "B48172639").naturaleza, "J");
  assert.equal(filas.find((f) => f.nif === "52746318G").recurrente, false);
});

test("R2.3: el CSV lleva cabecera, separador ; e importe con coma decimal", () => {
  const filas = [{ nif: "46183925V", nombre: "Lucía", provincia: "28", clave: "A", importeCentimos: 123405, recurrente: false, naturaleza: "F" }];
  assert.equal(
    crearCsv(filas),
    "NIF;Nombre o razón social;Provincia;Clave;Importe;Recurrencia;Naturaleza\r\n46183925V;Lucía;28;A;1234,05;NO;F\r\n",
  );
});

test("R2.3: se escapan ; y comillas, y se neutralizan las fórmulas", () => {
  const base = { nif: "1", provincia: "28", clave: "A", importeCentimos: 5, recurrente: true, naturaleza: "J" };
  const csv = crearCsv([
    { ...base, nombre: 'Pan; "Horno" S.L.' },
    { ...base, nombre: "=CMD()" },
  ]);
  assert.match(csv, /"Pan; ""Horno"" S\.L\."/);
  assert.match(csv, /;'=CMD\(\);/);
});

test("R2.6: el CSV no incluye datos que no exige el certificado", () => {
  const csv = crearCsv(filasModelo182(demo.donantes, demo.donaciones, 2026));
  assert.ok(!csv.includes("Calle"));
  assert.ok(!csv.includes("example"));
});
