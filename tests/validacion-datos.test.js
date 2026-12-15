import test from "node:test";
import assert from "node:assert/strict";
import { convertirImporteACentimos } from "../src/js/validacion.js";

test("R3.2: acepta coma y punto", () => {
  assert.deepEqual(convertirImporteACentimos("25,50"), { centimos: 2550 });
  assert.deepEqual(convertirImporteACentimos("25.50"), { centimos: 2550 });
});

test("R3.5: guarda céntimos enteros sin errores de redondeo", () => {
  assert.deepEqual(convertirImporteACentimos("0,29"), { centimos: 29 });
  assert.deepEqual(convertirImporteACentimos("19.99"), { centimos: 1999 });
  assert.deepEqual(convertirImporteACentimos("5"), { centimos: 500 });
  assert.deepEqual(convertirImporteACentimos("5,5"), { centimos: 550 });
  assert.deepEqual(convertirImporteACentimos(" 100 "), { centimos: 10000 });
});

test("R3.2: rechaza 0, negativos, 3 decimales, vacío y texto", () => {
  for (const texto of ["0", "0,00", "-5", "1,234", "", "  ", "abc", "1,2,3", "12 €"]) {
    assert.ok(convertirImporteACentimos(texto).error, `"${texto}" debería dar error`);
  }
});

test("R9.6: el error explica el formato esperado", () => {
  assert.match(convertirImporteACentimos("0").error, /2 decimales/);
});
