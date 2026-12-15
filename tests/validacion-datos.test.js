import test from "node:test";
import assert from "node:assert/strict";
import { convertirImporteACentimos, validarEntidad, validarDonativoPublico, validarTelefono, validarCorreo, validarCodigoPostal, validarLogo } from "../src/js/validacion.js";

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


test("R1.3: teléfono español con espacios y prefijo +34", () => {
  assert.equal(validarTelefono("910 000 000"), "");
  assert.equal(validarTelefono("+34 600000000"), "");
  assert.notEqual(validarTelefono("12345"), "");
});

test("R1.3: correo con formato válido", () => {
  assert.equal(validarCorreo("contacto@singa-demo.example"), "");
  assert.notEqual(validarCorreo("sin-arroba"), "");
});

test("R2.3: código postal de 5 dígitos", () => {
  assert.equal(validarCodigoPostal("28001"), "");
  assert.notEqual(validarCodigoPostal("2800"), "");
});

const entidadValida = {
  denominacion: "Singa Camerun", nif: "G76543214", domicilio: "Calle Inventada 10, 28000 Madrid",
  lugarExpedicion: "Madrid", firmanteNombre: "Elena Ficticia", firmanteCargo: "Presidenta",
  mision: "Misión breve.", destino: "Proyectos de la entidad.", correo: "contacto@singa-demo.example", telefono: "910000000",
};

test("R1.2: una ficha correcta no tiene errores", () => {
  assert.deepEqual(validarEntidad(entidadValida), {});
});

test("R1.3 y R4.1.7: la ficha exige el destino de las donaciones", () => {
  assert.deepEqual(Object.keys(validarEntidad({ ...entidadValida, destino: " " })), ["destino"]);
});

test("R1.3: la ficha rechaza NIF inválido, campos vacíos y misión larga", () => {
  const errores = validarEntidad({ ...entidadValida, nif: "12345678Z", denominacion: " ", mision: "a".repeat(501) });
  assert.deepEqual(Object.keys(errores).sort(), ["denominacion", "mision", "nif"]);
});

const donantes = [{ id: 1, nif: "46000003A", nombre: "Lucía Marín Ficticia" }];
const formularioValido = {
  tipo: "fisica", nombre: "Ana Prueba Inventada", nif: "69000001R", direccion: "Calle Falsa 2",
  codigoPostal: "28001", municipio: "Madrid", provincia: "Madrid",
  importe: "35", formaPago: "bizum", consentimiento: true,
};

test("R9.6: donativo público correcto con donante nuevo", () => {
  const resultado = validarDonativoPublico(formularioValido, donantes);
  assert.deepEqual(resultado.errores, {});
  assert.equal(resultado.donanteExistente, null);
  assert.equal(resultado.importeCentimos, 3500);
});

test("R9.5: sin consentimiento no se guarda", () => {
  const { errores } = validarDonativoPublico({ ...formularioValido, consentimiento: false }, donantes);
  assert.ok(errores.consentimiento);
});

test("R9.6: errores junto a cada campo afectado", () => {
  const { errores } = validarDonativoPublico({ ...formularioValido, nif: "1", codigoPostal: "1", importe: "0", formaPago: "efectivo" }, donantes);
  assert.deepEqual(Object.keys(errores).sort(), ["codigoPostal", "formaPago", "importe", "nif"]);
});

test("R9.7: mismo NIF y mismo nombre reutiliza el donante", () => {
  const formulario = { ...formularioValido, nif: "46000003a", nombre: "  lucía  MARÍN ficticia ", direccion: "" };
  const resultado = validarDonativoPublico(formulario, donantes);
  assert.deepEqual(resultado.errores, {});
  assert.equal(resultado.donanteExistente.id, 1);
});

test("R9.8: mismo NIF con otro nombre da error sin datos guardados", () => {
  const { errores } = validarDonativoPublico({ ...formularioValido, nif: "46000003A" }, donantes);
  assert.ok(errores.nif);
  assert.ok(!errores.nif.includes("Lucía"));
});


test("R1.6: logo opcional, con tipo, tamaño y texto alternativo", () => {
  const png = "data:image/png;base64,iVBORw0KGgo=";
  assert.equal(validarLogo("", ""), "");
  assert.equal(validarLogo(png, "Logotipo azul"), "");
  assert.equal(validarLogo("data:image/svg+xml,%3Csvg%3E%3C/svg%3E", "Logotipo"), "");
  assert.notEqual(validarLogo(png, "  "), "");
  assert.notEqual(validarLogo("data:image/gif;base64,R0lGOD", "Logotipo"), "");
  assert.notEqual(validarLogo("data:application/pdf;base64,AAAA", "Logotipo"), "");
});

test("R1.6: logo de más de 200 KB se rechaza", () => {
  const grande = "data:image/png;base64," + "A".repeat(300 * 1024);
  assert.match(validarLogo(grande, "Logotipo"), /200 KB/);
});

test("R1.6: la ficha rechaza un logo sin texto alternativo", () => {
  const errores = validarEntidad({ ...entidadValida, logo: "data:image/png;base64,AAAA", logoAlt: "" });
  assert.deepEqual(Object.keys(errores), ["logo"]);
});
