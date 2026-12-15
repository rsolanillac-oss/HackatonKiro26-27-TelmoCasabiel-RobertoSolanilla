import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { comprobarCredencial, crearCredencial, darDeBajaSocio, esSocio, validarContrasena } from "../src/js/cuenta.js";
import { exportarDatosDelDonante, suprimirDatosDelDonante } from "../src/js/privacidad-datos.js";

const demo = JSON.parse(readFileSync(new URL("../data/demo.json", import.meta.url), "utf8"));

test("cuenta: la credencial guarda sal y hash en base64, nunca la contraseña", async () => {
  const credencial = await crearCredencial("clave-de-prueba");
  assert.deepEqual(Object.keys(credencial).sort(), ["hash", "sal"]);
  assert.equal(Buffer.from(credencial.sal, "base64").length, 16);
  assert.equal(Buffer.from(credencial.hash, "base64").length, 32);
  assert.ok(!JSON.stringify(credencial).includes("clave-de-prueba"));
});

test("cuenta: la contraseña correcta entra y la incorrecta no", async () => {
  const credencial = await crearCredencial("clave-de-prueba");
  assert.equal(await comprobarCredencial("clave-de-prueba", credencial), true);
  assert.equal(await comprobarCredencial("otra-clave-distinta", credencial), false);
  assert.equal(await comprobarCredencial("clave-de-prueba", undefined), false);
});

test("cuenta: la misma contraseña da sal y hash distintos cada vez", async () => {
  const a = await crearCredencial("clave-de-prueba");
  const b = await crearCredencial("clave-de-prueba");
  assert.notEqual(a.sal, b.sal);
  assert.notEqual(a.hash, b.hash);
});

test("cuenta: mínimo de 8 caracteres", () => {
  assert.notEqual(validarContrasena("1234567"), "");
  assert.equal(validarContrasena("12345678"), "");
});

test("demo: Lucía entra con la contraseña de demostración y es socia", async () => {
  const lucia = demo.donantes.find((d) => d.nif === "46183925V");
  assert.equal(await comprobarCredencial("demo-singa-2026", lucia.credencial), true);
  assert.equal(await comprobarCredencial("demo-singa-2027", lucia.credencial), false);
  assert.ok(!JSON.stringify(demo).includes("demo-singa-2026"));
  assert.equal(esSocio(demo, lucia.id), true);
});

test("socio: la baja marca la fecha y deja de ser socio, sin tocar las donaciones", () => {
  const datos = structuredClone(demo);
  const antes = datos.donaciones.length;
  assert.equal(darDeBajaSocio(datos, 1, "2026-12-15"), true);
  assert.equal(esSocio(datos, 1), false);
  assert.equal(datos.donaciones.length, antes);
  assert.equal(darDeBajaSocio(datos, 1, "2026-12-16"), false);
});

test("derechos: la exportación no lleva la credencial y suprimir la borra", () => {
  const datos = structuredClone(demo);
  assert.equal(exportarDatosDelDonante(datos, 1).donante.credencial, undefined);
  assert.ok(datos.donantes[0].credencial);
  suprimirDatosDelDonante(datos, 1);
  assert.equal(datos.donantes[0].credencial, undefined);
});
