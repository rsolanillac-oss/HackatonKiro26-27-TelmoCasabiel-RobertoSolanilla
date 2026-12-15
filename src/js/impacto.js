// Impacto social: equivalencias del dinero en ejemplos concretos (lógica pura).

export const AVISO_EQUIVALENCIAS = "Equivalencias ficticias para la demostración";

// De menos a más euros. El importe va en euros enteros y se compara en céntimos.
export const EQUIVALENCIAS = [
  { euros: 15, texto: "un kit de material escolar" },
  { euros: 30, texto: "un mes de un vaso de leche al día para un niño de casa de acogida" },
  { euros: 60, texto: "material educativo para cuatro estudiantes" },
  { euros: 150, texto: "parte de una beca agrícola" },
];

// Solo devuelve las equivalencias que caben al menos una vez, con cuántas veces caben.
export function calcularEquivalencias(importeCentimos) {
  return EQUIVALENCIAS
    .map((e) => ({ ...e, veces: Math.floor(importeCentimos / (e.euros * 100)) }))
    .filter((e) => e.veces >= 1);
}


// Cada frase es una alternativa: el mismo dinero se gasta en una cosa o en otra, no en todas.
export function fraseEquivalencia(e) {
  const veces = e.veces === 1 ? "1 vez" : `${e.veces} veces`;
  return `O bien, lo recaudado equivale a ${veces} ${e.texto} (${e.euros} € cada uno).`;
}
