---
inclusion: always
---

# Sistema de diseño

Objetivo: la parte pública debe parecer la web principal de una ONG profesional, con identidad propia. Está inspirada en Singa Camerun, pero **no se copian su logo, sus fotos ni sus textos**. Todo el material gráfico es SVG o CSS propio, sin imágenes externas (ver `tech.md` y `proteccion-datos.md`). El aviso "Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios." sigue visible en todas las páginas.

## Paleta (variables CSS en `:root` de `estilos.css`)
Todas las combinaciones de texto y fondo de esta tabla tienen contraste de al menos 4,5:1 (los bordes y el foco, al menos 3:1).

| Variable | Valor | Uso | Contraste |
|---|---|---|---|
| `--principal` | `#0F5132` verde bosque | cabecera de portada, pie, botón primario, enlaces | 9,4:1 con blanco |
| `--acento` | `#F2A93B` ámbar | botón "Dona", etiquetas destacadas. **Siempre fondo, con texto `--tinta`** | 8,3:1 con `--tinta` |
| `--tinta` / `--texto` | `#1B1F24` | texto normal | 15,5:1 sobre `--fondo` |
| `--texto-suave` | `#4A5560` | textos secundarios | 7,1:1 sobre `--fondo` |
| `--fondo` | `#FBF7F0` crema | fondo de página | |
| `--fondo-suave` | `#F3ECDF` | franjas y avisos | 14:1 con `--tinta` |
| `--verde-claro` | `#E3F0E7` | etiquetas y zonas suaves | 7,9:1 con `--principal` |
| `--tarjeta` | `#FFFFFF` | fondo de tarjetas | |
| `--borde` | `#5F6670` | bordes de campos y barras | 5,4:1 sobre `--fondo` |
| `--error` | `#A11919` | errores (siempre con icono o texto) | 7,3:1 sobre `--fondo` |

- Sobre fondo verde oscuro (cabecera de portada, pie) el texto es blanco y el foco es ámbar (`--acento`, 4,7:1 con el verde).
- El ámbar nunca se usa como color de texto sobre fondo claro.
- Alto contraste: el interruptor existente sigue mandando. `.alto-contraste` redefine las variables (fondo negro, texto blanco, acento amarillo) y los componentes nuevos solo usan variables, así que lo heredan. Las tarjetas llevan borde visible para no depender de la sombra.

## Tipografía
- Fuentes del sistema: `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif`. Sin fuentes externas.
- Escala en `rem` (móvil / escritorio desde 48 rem): `h1` 2 / 3, `h2` 1,625 / 2,25, `h3` 1,25 / 1,375, texto 1, texto pequeño 0,875.
- Titulares con peso 800 y interlineado 1,15 a 1,3. Texto con interlineado 1,6.

## Espaciado y forma
- Escala de espaciado en `rem`: 0,5 · 1 · 1,5 · 2 · 3 · 4. Las secciones llevan 3 rem arriba y abajo en móvil y 4 rem en escritorio.
- Contenedor centrado de 72 rem como máximo, con 1 rem de margen lateral.
- **Tarjetas**: fondo `--tarjeta`, borde de 1 px, `border-radius: 12px` y sombra suave (`0 2px 8px rgba(27, 31, 36, 0.12)`).
- **Botones**: primario (fondo `--principal`, texto blanco), secundario (borde y texto `--principal`, fondo transparente) y de acento (fondo `--acento`, texto `--tinta`). Siempre de 44 px de alto como mínimo, con `border-radius` de 8 px.

## Componentes
- **Cabecera**: logo SVG propio y denominación, navegación y botón destacado "Dona". Se queda fija arriba (`position: sticky`) solo en pantallas de al menos 40 rem de ancho y 36 rem de alto; en pantallas pequeñas o con zoom alto se desplaza con la página para no tapar el contenido. Los enlaces internos usan `scroll-padding-top` para que la cabecera no tape el título.
- **Pie**: varias columnas (la ONG, enlaces, contacto, legal) y el aviso de prototipo. Una columna en móvil.
- **Barra de progreso**: `role="progressbar"` con `aria-valuenow`, `aria-valuemin`, `aria-valuemax` y nombre, más el texto "X € de Y € (Z %)" a la vista.
- **Ilustraciones e iconos**: SVG en línea, con `aria-hidden="true"` si son decorativos, y trazo en `currentColor` para que sigan el contraste.

## Responsive y movimiento
- Primero móvil, desde 320 px, sin desplazamiento horizontal. Rejillas con `repeat(auto-fit, minmax(min(100%, 16rem), 1fr))`.
- `@media (prefers-reduced-motion: reduce)` desactiva transiciones y animaciones. Las animaciones, si las hay, son mínimas.
- Se aplica junto a `accesibilidad.md`: ese documento manda si hay conflicto.
