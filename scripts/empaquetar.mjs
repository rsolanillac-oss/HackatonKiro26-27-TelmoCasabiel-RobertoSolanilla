// Solo para desarrollo: junta los módulos ES de src/js en scripts clásicos
// (src/js/dist/*.js) para poder abrir la web con doble clic (file://), sin servidor.
// Uso: node scripts/empaquetar.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname, resolve, relative } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PAGINAS = ["donaciones", "donantes", "donar", "entidad", "inicio", "legal", "mi-area",
  "pagina-certificado", "panel", "portada", "simulador"];
const CABECERA = "// Generado por scripts/empaquetar.mjs: no editar\n";

// Se normalizan los saltos de línea para que el resultado no dependa del sistema.
const leer = (ruta) => readFileSync(ruta, "utf8").replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
const IMPORT_NOMBRES = /^import\s*\{([^}]*)\}\s*from\s*["'](\.[^"']+)["'];?[ \t]*$/gm;
const IMPORT_SUELTO = /^import\s*["'](\.[^"']+)["'];?[ \t]*$/gm;
const EXPORT_DECLARACION = /^export\s+((?:async\s+)?function\s*\*?\s*|const\s+|let\s+)([A-Za-z_$][\w$]*)/gm;

function importsDe(codigo, ruta) {
  const lista = [];
  for (const m of codigo.matchAll(IMPORT_NOMBRES)) {
    const nombres = m[1].split(",").map((n) => n.trim()).filter(Boolean)
      .map((n) => n.replace(/\s+as\s+/, ": "));
    lista.push({ texto: m[0], destino: resolve(dirname(ruta), m[2]), nombres });
  }
  for (const m of codigo.matchAll(IMPORT_SUELTO)) {
    lista.push({ texto: m[0], destino: resolve(dirname(ruta), m[1]), nombres: [] });
  }
  return lista;
}

function exportadosDe(codigo) {
  return [...codigo.matchAll(EXPORT_DECLARACION)].map((m) => m[2]);
}

// Recorre los imports en profundidad: cada módulo entra después de sus dependencias.
function ordenarModulos(entrada) {
  const visitados = new Set();
  const orden = [];
  const visitar = (ruta) => {
    if (visitados.has(ruta)) return;
    visitados.add(ruta); // marca para no repetir ni entrar en ciclos
    const codigo = leer(ruta);
    const imports = importsDe(codigo, ruta);
    imports.forEach((i) => visitar(i.destino));
    orden.push({ ruta, codigo, imports, exportados: exportadosDe(codigo) });
  };
  visitar(entrada);
  return orden;
}

function codigoSinImports(modulo, ids) {
  let codigo = modulo.codigo;
  for (const i of modulo.imports) {
    const sustituto = i.nombres.length ? `const { ${i.nombres.join(", ")} } = __m${ids.get(i.destino)};` : "";
    codigo = codigo.replace(i.texto, () => sustituto);
  }
  return codigo.replace(EXPORT_DECLARACION, "$1$2");
}

function empaquetarPagina(pagina) {
  const entrada = join(RAIZ, "src", "js", "paginas", `${pagina}.js`);
  const modulos = ordenarModulos(entrada);
  const ids = new Map(modulos.map((m, n) => [m.ruta, n]));
  const partes = [];
  for (const m of modulos) {
    const cuerpo = codigoSinImports(m, ids);
    const nombre = relative(join(RAIZ, "src"), m.ruta).replace(/\\/g, "/");
    if (m.ruta === entrada) {
      partes.push(`// --- ${nombre} ---\n${cuerpo}`);
    } else {
      if (/^await\b/m.test(cuerpo)) throw new Error(`${nombre} usa await en el nivel superior`);
      partes.push(`// --- ${nombre} ---\nconst __m${ids.get(m.ruta)} = (() => {\n${cuerpo}\nreturn { ${m.exportados.join(", ")} };\n})();`);
    }
  }
  return `${CABECERA}(async () => {\n${partes.join("\n\n")}\n})();\n`;
}

function datosDemo() {
  const demo = JSON.parse(leer(join(RAIZ, "data", "demo.json")));
  return `${CABECERA}window.DATOS_DEMO = ${JSON.stringify(demo, null, 2)};\n`;
}

// Devuelve { "src/js/dist/x.js": contenido } sin escribir nada (lo usa también el test).
export function generarBundles() {
  const salida = { "src/js/dist/datos-demo.js": datosDemo() };
  for (const pagina of PAGINAS) salida[`src/js/dist/${pagina}.js`] = empaquetarPagina(pagina);
  return salida;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(join(RAIZ, "src", "js", "dist"), { recursive: true });
  for (const [ruta, contenido] of Object.entries(generarBundles())) {
    writeFileSync(join(RAIZ, ruta), contenido);
    console.log("generado", ruta);
  }
}
