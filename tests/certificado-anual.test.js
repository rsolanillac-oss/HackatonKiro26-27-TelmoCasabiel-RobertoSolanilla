import test from "node:test";
import assert from "node:assert/strict";
import { donacionesDelEjercicio, numeroDeCertificadoAnual, armarCertificadoAnual, armarCertificado, textoParaLeer, MENCION_MECENAZGO, MENCION_IRREVOCABLE, MENCION_IRREVOCABLE_ANUAL } from "../src/js/certificado.js";

const entidad = {
  denominacion: "Asociación Ejemplo Solidaria", nif: "G12345674", domicilio: "Calle Inventada 1, 28000 Madrid",
  lugarExpedicion: "Madrid", acogidaLey49: true, firmanteNombre: "Ana Ficticia Lopez", firmanteCargo: "Presidenta",
  destino: "Las donaciones se destinarán a los proyectos de la entidad, en cumplimiento de sus fines.",
};
const donante = { id: 3, nombre: "Luis Inventado Perez", nif: "12345678Z", direccion: "Calle Falsa 2", codigoPostal: "28001", municipio: "Madrid", provincia: "Madrid" };
const donaciones = [
  { id: 9, donanteId: 3, fecha: "2026-11-10", importeCentimos: 1999, formaPago: "bizum" },
  { id: 4, donanteId: 3, fecha: "2026-02-01", importeCentimos: 1000, formaPago: "transferencia" },
  { id: 5, donanteId: 3, fecha: "2025-12-31", importeCentimos: 5000, formaPago: "tarjeta" },
  { id: 6, donanteId: 8, fecha: "2026-03-01", importeCentimos: 7000, formaPago: "tarjeta" },
  { id: 7, donanteId: 3, fecha: "2026-11-10", importeCentimos: 1, formaPago: "bizum" },
];

test("Mejora 1.2: solo las donaciones del donante y del ejercicio, de la más antigua a la más reciente", () => {
  const lista = donacionesDelEjercicio(donaciones, 3, 2026);
  assert.deepEqual(lista.map((d) => d.id), [4, 7, 9]);
});

test("Mejora 1.1 y 1.2: la suma total va en céntimos sin errores de redondeo", () => {
  const c = armarCertificadoAnual(entidad, donante, donaciones, 2026, "2026-12-15");
  assert.equal(c.lineas.length, 3);
  assert.match(c.total, /30,00/); // 1000 + 1 + 1999 = 3000 céntimos
  assert.equal(c.ejercicio, 2026);
});

test("Mejora 1.1: mantiene el contenido del artículo 24", () => {
  const c = armarCertificadoAnual(entidad, donante, donaciones, 2026, "2026-12-15");
  assert.equal(c.entidad.nif, "G12345674");
  assert.equal(c.donante.nif, "12345678Z");
  assert.equal(c.mencionMecenazgo, MENCION_MECENAZGO);
  assert.equal(c.mencionIrrevocable, MENCION_IRREVOCABLE_ANUAL);
  assert.match(MENCION_IRREVOCABLE_ANUAL, /^Las donaciones tienen carácter irrevocable, sin perjuicio de lo establecido/);
  assert.notEqual(MENCION_IRREVOCABLE_ANUAL, MENCION_IRREVOCABLE);
  assert.equal(c.lugarExpedicion, "Madrid");
  assert.equal(c.fechaEmision, "15/12/2026");
  assert.equal(c.firmanteCargo, "Presidenta");
  assert.equal(c.destino, entidad.destino);
  assert.equal(c.lineas[0].fecha, "01/02/2026");
});

test("Mejora 1.3: el número es estable y distinto por ejercicio y donante", () => {
  assert.equal(numeroDeCertificadoAnual(3, 2026), "2026-A-0003");
  assert.equal(armarCertificadoAnual(entidad, donante, donaciones, 2026, "2026-12-15").numero, "2026-A-0003");
  assert.notEqual(numeroDeCertificadoAnual(3, 2025), numeroDeCertificadoAnual(3, 2026));
});

test("Mejora 1.4: un ejercicio sin donaciones da lista vacía y total cero", () => {
  assert.deepEqual(donacionesDelEjercicio(donaciones, 3, 2024), []);
  const c = armarCertificadoAnual(entidad, donante, donaciones, 2024, "2026-12-15");
  assert.equal(c.lineas.length, 0);
  assert.match(c.total, /0,00/);
});

test("Extra 13: el texto para leer en voz alta incluye los datos del certificado individual y del anual", () => {
  const individual = textoParaLeer(armarCertificado(entidad, donante, donaciones[0], "2026-12-15"));
  assert.match(individual, /Importe 19,99/);
  assert.match(individual, /La donación tiene carácter irrevocable/);
  const anual = textoParaLeer(armarCertificadoAnual(entidad, donante, donaciones, 2026, "2026-12-15"));
  assert.match(anual, /Total donado: 30,00/);
  assert.match(anual, /Las donaciones tienen carácter irrevocable/);
  assert.match(anual, /NIF 12345678Z/);
  assert.match(anual, /Destino de las donaciones: Las donaciones se destinarán/);
});
