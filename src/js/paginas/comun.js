// Funciones de página compartidas por varias pantallas.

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

// En la zona pública, sustituye "Gestor de donaciones" por el logo y la denominación.
export function pintarCabeceraPublica(entidad) {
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
