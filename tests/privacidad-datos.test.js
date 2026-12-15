import test from "node:test";
import assert from "node:assert/strict";
import { exportarDatosDelDonante, suprimirDatosDelDonante, MENSAJE_SUPRESION } from "../src/js/privacidad-datos.js";
import { validarDonativoPublico } from "../src/js/validacion.js";

function crearDatos() {
  return {
    siguienteId: 20,
    entidad: { denominacion: "Entidad Ejemplo" },
    donantes: [
      { id: 3, tipo: "fisica", nombre: "Luis Inventado Perez", nif: "12345678Z", direccion: "Calle Falsa 2", codigoPostal: "28001", municipio: "Madrid", provincia: "Madrid", consentimiento: { aceptado: true, fecha: "2026-01-02", versionPolitica: "1.0" } },
      { id: 4, tipo: "fisica", nombre: "Otra Persona", nif: "00000001R", direccion: "Calle Otra 1", codigoPostal: "50001", municipio: "Zaragoza", provincia: "Zaragoza" },
    ],
    donaciones: [
      { id: 9, donanteId: 3, fecha: "2026-02-01", importeCentimos: 1000, formaPago: "bizum" },
      { id: 10, donanteId: 4, fecha: "2026-02-02", importeCentimos: 2000, formaPago: "bizum" },
    ],
    certificadosEmitidos: { d9: { numero: "2026-0009" }, d10: { numero: "2026-0010" }, "a3-2026": { numero: "2026-A-0003" }, "a4-2026": { numero: "2026-A-0004" } },
  };
}

test("Extra 3.1: exportar incluye ficha, consentimiento, donaciones y certificados de esa persona y de nadie más", () => {
  const copia = exportarDatosDelDonante(crearDatos(), 3);
  assert.equal(copia.donante.nombre, "Luis Inventado Perez");
  assert.equal(copia.donante.consentimiento.versionPolitica, "1.0");
  assert.deepEqual(copia.donaciones.map((d) => d.id), [9]);
  assert.deepEqual(Object.keys(copia.certificadosEmitidos).sort(), ["a3-2026", "d9"]);
});

test("Extra 3.1: exportar un donante que no existe devuelve null", () => {
  assert.equal(exportarDatosDelDonante(crearDatos(), 99), null);
});

test("Extra 3.3: suprimir vacía nombre y domicilio y marca al donante", () => {
  const datos = crearDatos();
  assert.equal(suprimirDatosDelDonante(datos, 3), true);
  const d = datos.donantes[0];
  assert.equal(d.nombre, "Donante suprimido");
  assert.deepEqual([d.direccion, d.codigoPostal, d.municipio, d.provincia], ["", "", "", ""]);
  assert.equal(d.suprimido, true);
});

test("Extra 3.3: suprimir conserva NIF, consentimiento, donaciones y certificados emitidos", () => {
  const datos = crearDatos();
  suprimirDatosDelDonante(datos, 3);
  assert.equal(datos.donantes[0].nif, "12345678Z");
  assert.equal(datos.donantes[0].consentimiento.fecha, "2026-01-02");
  assert.equal(datos.donaciones.length, 2);
  assert.equal(Object.keys(datos.certificadosEmitidos).length, 4);
});

test("Extra 3.3: suprimir no toca a los demás donantes y un id inexistente devuelve false", () => {
  const datos = crearDatos();
  assert.equal(suprimirDatosDelDonante(datos, 99), false);
  suprimirDatosDelDonante(datos, 3);
  assert.equal(datos.donantes[1].nombre, "Otra Persona");
});

test("Extra 3.2: el mensaje de confirmación explica qué se conserva bloqueado", () => {
  assert.match(MENSAJE_SUPRESION, /certificados ya emitidos/);
  assert.match(MENSAJE_SUPRESION, /obligaciones fiscales/);
  assert.match(MENSAJE_SUPRESION, /bloqueados/);
});

test("Extra 3.3: quien donó, pidió suprimir sus datos y vuelve a donar, no se confunde con el donante suprimido", () => {
  const datos = crearDatos();
  suprimirDatosDelDonante(datos, 3);
  const formulario = {
    tipo: "fisica", nombre: "Luis Inventado Perez", nif: "12345678Z", direccion: "Calle Nueva 5", codigoPostal: "28002",
    municipio: "Madrid", provincia: "Madrid", importe: "20", formaPago: "bizum", periodicidad: "unica", consentimiento: true,
  };
  const { errores, donanteExistente } = validarDonativoPublico(formulario, datos.donantes);
  assert.deepEqual(errores, {});
  assert.equal(donanteExistente, null);
});
