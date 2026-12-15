// Proyectos de la ONG y su progreso (lógica pura). Todo en céntimos.

export const EJES = [
  { id: "alimentacion", nombre: "Alimentación" },
  { id: "educacion", nombre: "Educación" },
  { id: "salud", nombre: "Salud" },
  { id: "igualdad", nombre: "Igualdad" },
  { id: "emprendimiento", nombre: "Emprendimiento" },
];

export function nombreDelEje(ejeId) {
  return EJES.find((eje) => eje.id === ejeId)?.nombre ?? "";
}

export function recaudadoDelProyecto(donaciones, proyectoId) {
  return donaciones
    .filter((d) => d.proyectoId === proyectoId)
    .reduce((suma, d) => suma + d.importeCentimos, 0);
}

// La barra no pasa del 100 %, pero el dinero recaudado sí se muestra entero.
// Se redondea hacia abajo: 99,99 % no debe verse como 100 %.
export function calcularPorcentaje(recaudadoCentimos, objetivoCentimos) {
  if (!(objetivoCentimos > 0)) return 0;
  return Math.min(100, Math.floor((recaudadoCentimos * 100) / objetivoCentimos));
}

export function calcularProgreso(proyecto, donaciones) {
  const recaudadoCentimos = recaudadoDelProyecto(donaciones, proyecto.id);
  const porcentaje = calcularPorcentaje(recaudadoCentimos, proyecto.objetivoCentimos);
  return { recaudadoCentimos, objetivoCentimos: proyecto.objetivoCentimos, porcentaje };
}

export function progresoDeProyectos(datos) {
  return (datos.proyectos ?? []).map((proyecto) => ({ ...proyecto, ...calcularProgreso(proyecto, datos.donaciones) }));
}

// Sin proyecto elegido ("" o sin dato) significa "Donde más se necesite".
export function validarProyecto(proyectoId, proyectos) {
  if (proyectoId === undefined || proyectoId === null || proyectoId === "") return "";
  return proyectos.some((p) => p.id === proyectoId) ? "" : "Elige un proyecto de la lista o «Donde más se necesite».";
}

function validarUnProyecto(proyecto, anteriores) {
  if (!/^[a-z0-9-]+$/.test(String(proyecto.id ?? ""))) return "cada proyecto necesita un identificador con letras minúsculas, números y guiones.";
  if (anteriores.includes(proyecto.id)) return `el identificador «${proyecto.id}» está repetido.`;
  if (!String(proyecto.titulo ?? "").trim()) return `el proyecto «${proyecto.id}» necesita título.`;
  if (!nombreDelEje(proyecto.eje)) return `el proyecto «${proyecto.id}» tiene un eje desconocido.`;
  if (!String(proyecto.descripcion ?? "").trim()) return `el proyecto «${proyecto.id}» necesita descripción.`;
  if (!Number.isInteger(proyecto.objetivoCentimos) || proyecto.objetivoCentimos <= 0) return `el objetivo de «${proyecto.id}» debe ser un importe positivo.`;
  return "";
}

// Devuelve un texto de error o "" si la lista es correcta.
export function validarListaProyectos(proyectos) {
  if (proyectos === undefined) return "";
  if (!Array.isArray(proyectos)) return "Proyectos: la lista no tiene el formato esperado.";
  const ids = [];
  for (const proyecto of proyectos) {
    const error = validarUnProyecto(proyecto, ids);
    if (error) return `Proyectos: ${error}`;
    ids.push(proyecto.id);
  }
  return "";
}
