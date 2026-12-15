---
name: revision-responsive
description: Procedimiento para revisar una pantalla a 320, 375, 768, 1280 y 1440 px y cómo informar del resultado sin dar por verificado lo que no se probó. Úsala al crear o cambiar HTML o CSS, o antes de dar por terminada una pantalla.
---

# Revisión responsive

Complementa a `auditar-accesibilidad` y a `.kiro/steering/accesibilidad.md`.

## Procedimiento
1. Abre la página con doble clic (`file://`) en Chrome o Edge. Carga antes los datos de demostración desde `gestion.html`.
2. Abre las herramientas de desarrollo (F12) y el modo dispositivo. Pon el ancho a mano en cada tamaño: **320, 375, 768, 1280 y 1440 px**.
3. En cada tamaño, comprueba:
   - **Sin scroll horizontal**: no aparece barra horizontal. En la consola: `document.documentElement.scrollWidth <= document.documentElement.clientWidth` devuelve `true`.
   - **Sin textos cortados**: ningún título, botón ni etiqueta queda recortado o tapado. Prueba también con zoom del 200 %.
   - **Botones y enlaces de 44 × 44 px** como mínimo y con separación entre ellos.
   - **Tablas legibles**: por debajo de 600 px son tarjetas con las etiquetas de cada dato; por encima, tabla con `<caption>` y `<th scope>`.
   - **Imágenes sin deformar**: mantienen la proporción (`object-fit: cover` o `width` y `height` correctos) y no se salen de su contenedor.
   - **Cabecera**: no tapa el contenido (solo es fija desde 40 rem de ancho y 36 rem de alto) y el menú se maneja con el teclado.
4. Repite en la variante de alto contraste y con `prefers-reduced-motion` activado (herramientas de desarrollo > Rendering).
5. Recorre la página con la tecla Tab: el foco se ve y el orden es lógico.

## Cómo informar
- Escribe una tabla por página y tamaño con `OK`, `Fallo` o `Sin verificar`.
- Una casilla solo es `OK` si la has comprobado tú en ese tamaño y en un navegador real. Si solo has leído el CSS, escribe `Sin verificar`.
- Anota navegador, versión y fecha de cada prueba.
- Para cada fallo, indica página, ancho, qué se ve mal y el selector probable.
- No marques como hecho en `docs/` ni en el `Readme.md` lo que no se ha probado. Una prueba con lector de pantalla o con un móvil real se anota aparte y sigue pendiente hasta hacerla.
- Si no puedes abrir un navegador, di claramente que la revisión visual no se ha hecho.
