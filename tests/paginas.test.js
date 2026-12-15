import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const carpeta = new URL("../src/", import.meta.url);
const paginas = readdirSync(carpeta).filter((nombre) => nombre.endsWith(".html"));
const html = (nombre) => readFileSync(new URL(nombre, carpeta), "utf8");

test("páginas: hay portada y gestión", () => {
  assert.ok(paginas.includes("index.html"));
  assert.ok(paginas.includes("gestion.html"));
  assert.ok(paginas.includes("mi-area.html"));
});

test("enlaces: ningún enlace interno apunta a una página o ancla que no existe", () => {
  for (const pagina of paginas) {
    for (const [, destino] of html(pagina).matchAll(/<a [^>]*href="([^"]+)"/g)) {
      if (/^(mailto:|tel:|https?:)/.test(destino)) continue;
      const [fichero, ancla] = destino.split("#");
      const paginaDestino = fichero || pagina;
      const sinConsulta = paginaDestino.split("?")[0];
      assert.ok(existsSync(new URL(sinConsulta, carpeta)), `${pagina} enlaza a ${destino}, que no existe`);
      if (ancla) assert.ok(html(sinConsulta).includes(`id="${ancla}"`), `${pagina}: falta el ancla #${ancla} en ${sinConsulta}`);
    }
  }
});

test("accesibilidad básica: lang es, un solo h1, enlace de salto y aviso de prototipo en todas las páginas", () => {
  for (const pagina of paginas) {
    const texto = html(pagina);
    assert.match(texto, /<html lang="es">/, pagina);
    assert.equal(texto.match(/<h1[ >]/g).length, 1, `${pagina}: debe tener un solo h1`);
    assert.match(texto, /<a class="saltar" href="#contenido">/, pagina);
    assert.match(texto, /Prototipo educativo inspirado en Singa Camerun\. No es su web oficial\. Datos ficticios\./, pagina);
    assert.match(texto, /aviso-legal\.html/, pagina);
    assert.match(texto, /privacidad\.html/, pagina);
  }
});
