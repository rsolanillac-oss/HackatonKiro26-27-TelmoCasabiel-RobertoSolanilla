import test from "node:test";
import assert from "node:assert/strict";
import { leerDatos, guardarDatos, reemplazarDatos, borrarTodo, siguienteId, datosVacios, leerContraste, guardarContraste } from "../src/js/almacen.js";

// localStorage simulado. "lleno" hace que setItem falle, como cuando se acaba el espacio.
function simularAlmacenamiento() {
  const guardado = new Map();
  globalThis.localStorage = {
    lleno: false,
    getItem: (clave) => (guardado.has(clave) ? guardado.get(clave) : null),
    setItem(clave, valor) {
      if (this.lleno) throw new Error("QuotaExceededError");
      guardado.set(clave, valor);
    },
    removeItem: (clave) => guardado.delete(clave),
  };
  return guardado;
}

test("R6.1: sin nada guardado devuelve datos vacíos", () => {
  simularAlmacenamiento();
  assert.deepEqual(leerDatos(), { datos: datosVacios() });
});

test("R6.1: guardar y leer devuelve lo mismo", () => {
  simularAlmacenamiento();
  const datos = { ...datosVacios(), donantes: [{ id: 1, nombre: "Luis" }], siguienteId: 2 };
  assert.deepEqual(guardarDatos(datos), {});
  assert.deepEqual(leerDatos().datos, datos);
});

test("R6.2: JSON dañado devuelve error y no borra nada", () => {
  const guardado = simularAlmacenamiento();
  guardado.set("donaciones.v1", "{esto no es json");
  assert.ok(leerDatos().error);
  assert.equal(guardado.get("donaciones.v1"), "{esto no es json");
});

test("R6.2: formato inesperado devuelve error", () => {
  const guardado = simularAlmacenamiento();
  guardado.set("donaciones.v1", JSON.stringify({ hola: 1 }));
  assert.ok(leerDatos().error);
});

test("R6.2: almacenamiento no disponible devuelve error", () => {
  delete globalThis.localStorage;
  assert.ok(leerDatos().error);
});

test("R6.3: almacenamiento lleno devuelve error y conserva lo anterior", () => {
  const guardado = simularAlmacenamiento();
  const anterior = { ...datosVacios(), siguienteId: 5 };
  guardarDatos(anterior);
  localStorage.lleno = true;
  assert.ok(guardarDatos({ ...anterior, siguienteId: 99 }).error);
  assert.deepEqual(JSON.parse(guardado.get("donaciones.v1")), anterior);
});

test("R5.1: reemplazarDatos sustituye lo guardado", () => {
  simularAlmacenamiento();
  guardarDatos(datosVacios());
  const nuevos = { ...datosVacios(), siguienteId: 12 };
  assert.deepEqual(reemplazarDatos(nuevos), {});
  assert.equal(leerDatos().datos.siguienteId, 12);
});

test("R5.3: borrarTodo deja datos vacíos", () => {
  const guardado = simularAlmacenamiento();
  guardarDatos({ ...datosVacios(), donantes: [{ id: 1 }] });
  borrarTodo();
  assert.equal(guardado.size, 1);
  assert.deepEqual(JSON.parse([...guardado.values()][0]), datosVacios());
});

test("siguienteId entrega ids distintos y crecientes", () => {
  const datos = datosVacios();
  assert.equal(siguienteId(datos), 1);
  assert.equal(siguienteId(datos), 2);
  assert.equal(datos.siguienteId, 3);
});

test("Extra 14: la preferencia de alto contraste se guarda, se lee y no depende de los datos", () => {
  simularAlmacenamiento();
  assert.equal(leerContraste(), false);
  guardarContraste(true);
  assert.equal(leerContraste(), true);
  borrarTodo();
  assert.equal(leerContraste(), true);
  guardarContraste(false);
  assert.equal(leerContraste(), false);
});
