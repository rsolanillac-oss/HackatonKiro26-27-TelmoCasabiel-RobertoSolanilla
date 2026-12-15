import { test } from "node:test";
import assert from "node:assert";
import { readFileSync, readdirSync } from "node:fs";
import { generarBundles } from "../scripts/empaquetar.mjs";

const aTexto = (ruta) => readFileSync(new URL(`../${ruta}`, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("los bundles de src/js/dist están al día (ejecuta node scripts/empaquetar.mjs si falla)", () => {
  for (const [ruta, esperado] of Object.entries(generarBundles())) {
    assert.strictEqual(aTexto(ruta), esperado, `${ruta} está desfasado`);
  }
});

test("ningún HTML usa type=module ni carga módulos sueltos", () => {
  const carpeta = new URL("../src/", import.meta.url);
  for (const nombre of readdirSync(carpeta).filter((f) => f.endsWith(".html"))) {
    const html = aTexto(`src/${nombre}`);
    assert.doesNotMatch(html, /type\s*=\s*["']?module/i, `${nombre} usa type=module`);
    assert.doesNotMatch(html, /src\s*=\s*["']?js\/paginas\//i, `${nombre} carga js/paginas`);
  }
});


test("en cada bundle, cada 'const {...} = __mN' va después de definir __mN", () => {
  for (const [ruta, codigo] of Object.entries(generarBundles())) {
    for (const m of codigo.matchAll(/^const \{[^}]*\} = (__m\d+);/gm)) {
      const definicion = codigo.indexOf(`const ${m[1]} = (() =>`);
      assert.ok(definicion >= 0 && definicion < m.index, `${ruta}: ${m[1]} se usa antes de definirse`);
    }
  }
});
