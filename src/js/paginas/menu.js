// Menú hamburguesa de la cabecera pública. Se crea con JS para que sin JS la página quede igual.
function iniciarMenu() {
  const nav = document.querySelector(".cabecera-publica nav");
  if (!nav) return;
  const lista = nav.querySelector("ul");
  if (!lista) return;
  if (!lista.id) lista.id = "menu-principal";

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-menu";
  boton.setAttribute("aria-expanded", "false");
  boton.setAttribute("aria-controls", lista.id);
  boton.textContent = "Menú";
  nav.parentNode.insertBefore(boton, nav);
  document.documentElement.classList.add("menu-js");

  function poner(abierto) {
    boton.setAttribute("aria-expanded", String(abierto));
    nav.classList.toggle("abierto", abierto);
  }

  boton.addEventListener("click", () => {
    poner(boton.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) poner(false);
  });
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && nav.classList.contains("abierto")) {
      poner(false);
      boton.focus();
    }
  });
}

iniciarMenu();
