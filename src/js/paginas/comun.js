// Funciones de página compartidas por varias pantallas.
import { leerDatos, datosVacios } from "../almacen.js";
import { formatearEuros } from "../formato.js";
import { AVISO_EQUIVALENCIAS, EQUIVALENCIAS, calcularEquivalencias, fraseEquivalencia } from "../impacto.js";
import "./contraste.js";
import "./menu.js";

// Escribe un mensaje en la zona role="status" para que lo lea el lector de pantalla.
export function anunciar(mensaje) {
  const zona = document.querySelector('[role="status"]');
  if (zona) zona.textContent = mensaje;
}

// Marca con aria-current="page" el enlace del menú que apunta a esta página.
export function marcarPaginaActual() {
  const actual = location.pathname.split("/").pop() || "index.html";
  const enlace = document.querySelector(`nav a[href="${actual}"]`);
  if (enlace) enlace.setAttribute("aria-current", "page");
}

function crearBoton(texto, valor, secundario) {
  const boton = document.createElement("button");
  boton.value = valor;
  boton.textContent = texto;
  if (secundario) boton.className = "secundario";
  return boton;
}

// Pregunta en un <dialog> y devuelve una promesa con true (sí) o false (cancelar o Escape).
export function confirmar(texto) {
  return new Promise((resolver) => {
    const dialogo = document.createElement("dialog");
    const formulario = document.createElement("form");
    formulario.method = "dialog";
    const pregunta = document.createElement("p");
    pregunta.textContent = texto;
    const cancelar = crearBoton("Cancelar", "no", true);
    cancelar.autofocus = true; // el foco inicial va a la opción segura, porque se confirman acciones destructivas
    formulario.append(pregunta, crearBoton("Sí, continuar", "si"), cancelar);
    dialogo.append(formulario);
    dialogo.addEventListener("close", () => {
      dialogo.remove();
      resolver(dialogo.returnValue === "si");
    });
    document.body.append(dialogo);
    dialogo.showModal();
  });
}

// Devuelve los datos para modificarlos, o null si están dañados y la persona no quiere empezar de cero.
export async function datosParaGuardar() {
  const { datos, error } = leerDatos();
  if (!error) return datos;
  const empezar = await confirmar(`${error} ¿Quieres empezar de cero? Se perderán los datos que no se pueden leer.`);
  return empezar ? datosVacios() : null;
}

function quitarErrores(formulario) {
  formulario.querySelectorAll(".error").forEach((p) => p.remove());
  formulario.querySelectorAll("[aria-invalid]").forEach((campo) => {
    campo.removeAttribute("aria-invalid");
    campo.removeAttribute("aria-describedby");
  });
  formulario.querySelector(".resumen-errores")?.remove();
}

function pintarErrorJuntoAlCampo(campo, texto) {
  const aviso = document.createElement("p");
  aviso.className = "error";
  aviso.id = `error-${campo.name}`;
  aviso.textContent = texto;
  campo.insertAdjacentElement("afterend", aviso);
  campo.setAttribute("aria-invalid", "true");
  campo.setAttribute("aria-describedby", aviso.id);
}

// errores = { nombreDelCampo: "texto del error" }. Con errores, el foco va al resumen.
export function mostrarErrores(formulario, errores) {
  quitarErrores(formulario);
  const lista = document.createElement("ul");
  for (const [nombre, texto] of Object.entries(errores)) {
    const campo = formulario.elements[nombre];
    if (!campo) continue;
    pintarErrorJuntoAlCampo(campo, texto);
    const item = document.createElement("li");
    const enlace = document.createElement("a");
    enlace.href = `#${campo.id}`;
    enlace.textContent = texto;
    item.append(enlace);
    lista.append(item);
  }
  if (!lista.children.length) return;
  const resumen = document.createElement("div");
  resumen.className = "resumen-errores";
  resumen.tabIndex = -1;
  const titulo = document.createElement("h2");
  titulo.textContent = "Hay datos que corregir";
  resumen.append(titulo, lista);
  formulario.prepend(resumen);
  resumen.focus();
}

// Descarga un objeto como fichero JSON. Se genera en el navegador y no se envía a ningún sitio.
export function descargarJson(nombreFichero, objeto) {
  const fichero = new Blob([JSON.stringify(objeto, null, 2)], { type: "application/json;charset=utf-8" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(fichero);
  enlace.download = nombreFichero;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

// Pinta las equivalencias de un importe en la sección #impacto (panel y pantalla tras donar).
// Cada una va escrita en texto, con su importe y las veces que cabe.
export function pintarImpacto(introduccion, importeCentimos) {
  document.getElementById("impacto-intro").textContent = introduccion;
  document.getElementById("impacto-aviso").textContent = AVISO_EQUIVALENCIAS;
  const lista = document.getElementById("lista-impacto");
  lista.replaceChildren();
  const equivalencias = calcularEquivalencias(importeCentimos);
  if (equivalencias.length === 0) {
    const vacio = document.createElement("li");
    vacio.textContent = `Todavía no se alcanza ninguna equivalencia: la más pequeña es de ${formatearEuros(EQUIVALENCIAS[0].euros * 100)}.`;
    lista.append(vacio);
  }
  for (const e of equivalencias) {
    const item = document.createElement("li");
    item.textContent = fraseEquivalencia(e);
    lista.append(item);
  }
  document.getElementById("impacto").hidden = false;
}

// En la zona pública, sustituye "Gestor de donaciones" por el logo y la denominación.
export function pintarCabeceraPublica(entidad) {
  if (entidad?.denominacion) {
    document.querySelectorAll(".nombre-entidad").forEach((sitio) => { sitio.textContent = entidad.denominacion; });
  }
  const marca = document.getElementById("marca");
  if (!marca || !entidad || !entidad.denominacion) return;
  marca.textContent = "";
  if (entidad.logo) {
    const logo = document.createElement("img");
    logo.src = entidad.logo; // ya validado al guardar la ficha
    logo.alt = entidad.logoAlt;
    marca.append(logo);
  }
  marca.append(entidad.denominacion);
}
