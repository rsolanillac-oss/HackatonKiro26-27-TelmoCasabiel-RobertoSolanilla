import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { calcularProgreso, progresoDeProyectos, recaudadoDelProyecto, validarListaProyectos, validarProyecto } from "../src/js/proyectos.js";
import { validarDatosImportados, validarDonativoPublico } from "../src/js/validacion.js";

const demo = JSON.parse(readFileSync(new URL("../data/demo.json", import.meta.url), "utf8"));

const leche = { id: "leche", titulo: "Un vaso de leche al día", eje: "alimentacion", descripcion: "Desayunos.", objetivoCentimos: 10000 };
const donaciones = [
  { id: 1, importeCentimos: 2500, proyectoId: "leche" },
  { id: 2, importeCentimos: 1500, proyectoId: "leche" },
  { id: 3, importeCentimos: 9900, proyectoId: "salud" },
  { id: 4, importeCentimos: 5000 },
];

test("recaudado: suma solo las donaciones de ese proyecto", () => {
  assert.equal(recaudadoDelProyecto(donaciones, "leche"), 4000);
  assert.equal(recaudadoDelProyecto(donaciones, "otro"), 0);
});

test("progreso: porcentaje redondeado sobre el objetivo", () => {
  assert.deepEqual(calcularProgreso(leche, donaciones), { recaudadoCentimos: 4000, objetivoCentimos: 10000, porcentaje: 40 });
});

test("progreso: la barra se limita a 100 % pero el recaudado se conserva", () => {
  const pasado = calcularProgreso({ ...leche, objetivoCentimos: 1000 }, donaciones);
  assert.equal(pasado.porcentaje, 100);
  assert.equal(pasado.recaudadoCentimos, 4000);
});

test("progreso: sin donaciones es 0 y sin proyectos la lista sale vacía", () => {
  assert.equal(calcularProgreso(leche, []).porcentaje, 0);
  assert.deepEqual(progresoDeProyectos({ donaciones }), []);
});

test("validarProyecto: acepta vacío (donde más se necesite) y un proyecto que existe", () => {
  assert.equal(validarProyecto("", [leche]), "");
  assert.equal(validarProyecto(undefined, [leche]), "");
  assert.equal(validarProyecto("leche", [leche]), "");
});

test("validarProyecto: rechaza un proyecto que no existe", () => {
  assert.notEqual(validarProyecto("inventado", [leche]), "");
  assert.notEqual(validarProyecto("leche", []), "");
});

test("validarListaProyectos: acepta la lista correcta y la ausencia de lista", () => {
  assert.equal(validarListaProyectos([leche]), "");
  assert.equal(validarListaProyectos(undefined), "");
});

test("validarListaProyectos: rechaza ids repetidos, ejes desconocidos y objetivos no válidos", () => {
  assert.match(validarListaProyectos([leche, leche]), /repetido/);
  assert.match(validarListaProyectos([{ ...leche, eje: "ocio" }]), /eje/);
  assert.match(validarListaProyectos([{ ...leche, objetivoCentimos: 0 }]), /objetivo/);
  assert.match(validarListaProyectos([{ ...leche, id: "Con espacios" }]), /identificador/);
  assert.match(validarListaProyectos([{ ...leche, titulo: " " }]), /título/);
});

test("donar: el proyecto elegido tiene que existir", () => {
  const formulario = {
    tipo: "fisica", nombre: "Lucía Marín Ficticia", nif: "46183925V", direccion: "Calle Ejemplo 12", codigoPostal: "50001",
    municipio: "Zaragoza", provincia: "Zaragoza", importe: "20", formaPago: "bizum", periodicidad: "unica", consentimiento: true,
  };
  assert.deepEqual(validarDonativoPublico(formulario, [], [leche]).errores, {});
  assert.deepEqual(validarDonativoPublico({ ...formulario, proyectoId: "leche" }, [], [leche]).errores, {});
  const conError = validarDonativoPublico({ ...formulario, proyectoId: "inventado" }, [], [leche]).errores;
  assert.ok(conError.proyectoId);
});

test("demo: tiene al menos 4 proyectos válidos y las donaciones apuntan a proyectos que existen", () => {
  assert.ok(demo.proyectos.length >= 4);
  assert.equal(validarListaProyectos(demo.proyectos), "");
  const ids = demo.proyectos.map((p) => p.id);
  const conProyecto = demo.donaciones.filter((d) => d.proyectoId);
  assert.ok(conProyecto.length > 0 && conProyecto.length < demo.donaciones.length);
  for (const d of conProyecto) assert.ok(ids.includes(d.proyectoId), `proyecto inexistente en la donación ${d.id}`);
});

test("demo: cada proyecto tiene algo recaudado y por debajo del objetivo", () => {
  for (const p of progresoDeProyectos(demo)) {
    assert.ok(p.recaudadoCentimos > 0 && p.porcentaje < 100, p.titulo);
  }
});

test("importar: una donación con un proyecto inexistente rechaza el fichero", () => {
  assert.equal(validarDatosImportados(demo, "2026-12-15"), "");
  const roto = structuredClone(demo);
  roto.donaciones[0].proyectoId = "inventado";
  assert.match(validarDatosImportados(roto, "2026-12-15"), /Donación/);
  const sinProyectos = structuredClone(demo);
  sinProyectos.proyectos[1].objetivoCentimos = -5;
  assert.match(validarDatosImportados(sinProyectos, "2026-12-15"), /Proyectos/);
});
