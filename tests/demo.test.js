import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { tipoDeNif, validarNif, convertirImporteACentimos } from "../src/js/validacion.js";
import { camposQueFaltan } from "../src/js/certificado.js";

const demo = JSON.parse(readFileSync(new URL("../data/demo.json", import.meta.url), "utf8"));

test("R5.1: todos los NIF de la demo tienen letra o dígito de control válido", () => {
  const nifs = [demo.entidad.nif, ...demo.donantes.map((d) => d.nif)];
  for (const nif of nifs) assert.notEqual(tipoDeNif(nif), "", `NIF no válido: ${nif}`);
});

test("R5.1: la entidad tiene NIF de persona jurídica y puede emitir certificados", () => {
  assert.equal(validarNif(demo.entidad.nif, "juridica"), "");
  assert.deepEqual(camposQueFaltan(demo.entidad), []);
});

test("R5.1: la entidad lleva logo con texto alternativo, misión y contacto ficticio", () => {
  const { logo, logoAlt, mision, correo, telefono } = demo.entidad;
  assert.match(logo, /^data:image\//);
  assert.ok(logoAlt.trim());
  assert.ok(mision.length > 0 && mision.length <= 500);
  assert.match(correo, /\.example$/);
  assert.match(telefono, /^[6-9]\d{8}$/);
});

test("R5.1: los donantes pasan la validación de NIF según su tipo", () => {
  for (const donante of demo.donantes) {
    assert.equal(validarNif(donante.nif, donante.tipo), "", donante.nombre);
    assert.match(donante.codigoPostal, /^\d{5}$/);
    assert.equal(donante.consentimiento.aceptado, true);
  }
});

test("R5.1: hay al menos 5 donantes, de los dos tipos", () => {
  assert.ok(demo.donantes.length >= 5);
  assert.ok(demo.donantes.some((d) => d.tipo === "fisica"));
  assert.ok(demo.donantes.some((d) => d.tipo === "juridica"));
});

test("R5.1: no hay NIF repetidos ni ids repetidos", () => {
  const nifs = demo.donantes.map((d) => d.nif);
  assert.equal(new Set(nifs).size, nifs.length);
  const ids = [...demo.donantes, ...demo.donaciones].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(demo.siguienteId > Math.max(...ids));
});

test("R5.1: al menos 10 donaciones válidas en 4 meses o más", () => {
  assert.ok(demo.donaciones.length >= 10);
  const hoy = new Date().toISOString().slice(0, 10);
  const idsDonantes = demo.donantes.map((d) => d.id);
  for (const d of demo.donaciones) {
    assert.ok(idsDonantes.includes(d.donanteId), `donante inexistente en la donación ${d.id}`);
    assert.match(d.fecha, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(d.fecha <= hoy, `fecha futura en la donación ${d.id}`);
    const importe = convertirImporteACentimos(String(d.importeCentimos / 100));
    assert.equal(importe.centimos, d.importeCentimos);
  }
  const meses = new Set(demo.donaciones.map((d) => d.fecha.slice(0, 7)));
  assert.ok(meses.size >= 4);
});
