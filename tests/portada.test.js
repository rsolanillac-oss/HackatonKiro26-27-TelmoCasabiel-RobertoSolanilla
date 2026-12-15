import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const carpeta = new URL("../src/", import.meta.url);
const html = readFileSync(new URL("index.html", carpeta), "utf8");

test("portada: tiene las secciones y anclas pedidas", () => {
  for (const id of ["quienes", "proyectos", "impacto", "transparencia", "desgrava", "preguntas"]) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
  assert.match(html, /href="mi-area\.html"/);
  assert.match(html, /Donar ahora/);
});

test("portada: las fotos existen, con tamaño y alt, y se enlazan los créditos", () => {
  for (const [, ruta] of html.matchAll(/<img [^>]*src="(img\/[^"]+)"/g)) {
    assert.ok(existsSync(new URL(ruta, carpeta)), ruta);
  }
  for (const [etiqueta] of html.matchAll(/<img [^>]*>/g)) {
    assert.match(etiqueta, /width="\d+"/);
    assert.match(etiqueta, /height="\d+"/);
    assert.match(etiqueta, /alt="[^"]+"/);
  }
  assert.ok(existsSync(new URL("../docs/creditos-imagenes.md", carpeta)));
  assert.match(html, /Créditos fotográficos/);
});

test("portada: el hero lleva la foto con fetchpriority y el resto carga en diferido", () => {
  assert.match(html, /hero-bambui\.jpg"[^>]*fetchpriority="high"/);
  assert.match(html, /yaounde-lago\.jpg"[^>]*loading="lazy"/);
  assert.match(html, /belo-paisaje\.jpg"[^>]*loading="lazy"/);
});

test("portada: la jerarquía de encabezados no salta niveles", () => {
  const niveles = [...html.matchAll(/<h([1-4])[ >]/g)].map((m) => Number(m[1]));
  assert.equal(niveles.filter((n) => n === 1).length, 1);
  niveles.reduce((anterior, nivel) => {
    assert.ok(nivel <= anterior + 1, `salto de h${anterior} a h${nivel}`);
    return nivel;
  });
});

test("portada: el selector de importes es un fieldset con legend y la llamada final enlaza al socio", () => {
  assert.match(html, /<fieldset>\s*<legend>/);
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /donar\.html\?periodicidad=mensual/);
});
