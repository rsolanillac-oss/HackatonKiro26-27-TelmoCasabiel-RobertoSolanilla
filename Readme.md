# Gestor de donaciones con certificado fiscal

Aplicación web para que una ONG, en este ejemplo Singa Camerun, reciba donaciones en dinero y emita certificados válidos según el artículo 24 de la Ley 49/2002. **Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios.**

## Cómo arrancarla

**Forma principal (sin instalar nada)**: descargar el repositorio (Code > Download ZIP), descomprimirlo y abrir `src/index.html` con doble clic en Chrome, Edge o Firefox. Funciona con `file://`, sin Python ni servidor. Esa es la portada pública, con los proyectos y su progreso. La zona de la ONG está en `src/gestion.html` (enlace "Acceso de la ONG" del pie): allí el botón **Cargar datos de demostración** rellena la ficha de la entidad, los donantes, los proyectos y las donaciones ficticias.

No hay nada que instalar: sin frameworks, sin dependencias y sin servicios externos.

**Para desarrollo**: opcionalmente `python -m http.server 8000` y <http://localhost:8000/src/>. Las páginas cargan scripts clásicos de `src/js/dist/`, generados desde los módulos de `src/js/`. Tras cambiar código o `data/demo.json` hay que ejecutar `node scripts/empaquetar.mjs` (o `npm run empaquetar`); el hook lo hace al guardar y `tests/empaquetado.test.js` falla si los bundles están desfasados.

**Cuenta de demostración (dato ficticio de prueba)**: en `mi-area.html` se entra como Lucía Marín Ficticia con el NIF `46183925V` y la contraseña `demo-singa-2026`. En `data/demo.json` solo se guardan su sal y su hash PBKDF2, no la contraseña.

## Funcionalidades

- **Web pública** (spec `web-publica`): portada (`index.html`) con los cinco ejes, **proyectos con barra de progreso** (recaudado entre objetivo), cifras de impacto y la sección "Tu donación desgrava". En `donar.html` se elige el destino de la donación ("Donde más se necesite" o un proyecto). Todas las páginas públicas comparten la cabecera y el pie de la portada.
- **Mi área** (`mi-area.html`): la persona donante crea su área de forma opcional al donar, con una contraseña de al menos 8 caracteres. Se guarda solo la sal y el hash (PBKDF2, SHA-256, 100 000 iteraciones), nunca la contraseña. Con su NIF y su contraseña ve su resumen (total, donaciones y si es socia), su impacto, sus donaciones con el enlace a cada certificado y los certificados anuales; puede descargar o suprimir sus datos y darse de baja como socia. La sesión dura lo que la pestaña. Es una barrera de navegación en un prototipo sin servidor, no seguridad real. Solo una persona nueva puede crear su área al donar, para que nadie se apropie de un NIF ya registrado.

- **Núcleo**: ficha de la entidad con logo, misión y contacto; página pública de donación (`donar.html`) con pago simulado; alta de donantes; registro de donaciones; certificado individual del artículo 24 imprimible o en PDF; panel con totales y donaciones por mes.
- **Mejoras**: certificado anual por donante y ejercicio, histórico por donante y donaciones periódicas ("hacerse socio", simuladas).
- **Desafío**: simulador de la deducción por donativos en el IRPF (`simulador.html`: 80 % de los primeros 250 euros, 40 % del resto y 45 % del exceso para donantes recurrentes, con límite del 10 % de la base liquidable), detección automática de donantes recurrentes y exportación en CSV de apoyo para el modelo 182. Es un cálculo orientativo y el CSV no es el formato oficial de la AEAT.
- **Aragón**: el simulador pregunta si el donante reside en Aragón y suma la deducción autonómica (20 % de lo donado, con límite del 10 % de la cuota íntegra autonómica) solo si la entidad está registrada en Aragón con finalidad ecológica o de I+D. Singa Camerun no cumple, así que el simulador explica por qué no aplica y que sí aplica la estatal. Puede cambiar con los presupuestos de Aragón de 2027.
- **Extras de accesibilidad**: lectura del certificado en voz alta (`speechSynthesis`, con botón de parar y oculta si el navegador no la admite) e interruptor de alto contraste con la preferencia guardada.
- **Extras de la spec `donaciones-extras`**:
  - **Certificados emitidos que no cambian**: la primera vez que se muestra un certificado (individual o anual) se guarda una copia con su fecha de emisión, y después se muestra siempre esa copia aunque cambien la ficha o el donante. El botón "Volver a emitir con los datos actuales" pide confirmación.
  - **Impacto social**: en `panel.html` y en la pantalla tras donar, el dinero se traduce en equivalencias (un kit de material escolar, un mes de vaso de leche, material para cuatro estudiantes, parte de una beca agrícola) con el aviso "Equivalencias ficticias para la demostración".
  - **Datos propios**: en `donantes.html`, "Descargar sus datos (JSON)" y "Suprimir sus datos" (se conservan bloqueados los certificados ya emitidos y los datos fiscales); en `gestion.html`, "Descargar copia de seguridad (JSON)".

## Recorrido en cuatro pasos

1. La ONG rellena su ficha (`entidad.html`) y se genera la página pública de donación.
2. La persona dona en `donar.html`, con pago simulado.
3. La persona obtiene su certificado (`certificado.html`) y lo imprime o lo guarda como PDF.
4. La ONG ve su impacto en el panel (`panel.html`).

## Tests

```
node --test tests/
```

Se prueba la lógica pura (validación de NIF, importes, fechas, certificados, resumen, almacén, deducción del IRPF y modelo 182) con `node:test`.

## Cómo se ha construido con Kiro

- **Steering** (`.kiro/steering/`): producto, tecnología, estructura, accesibilidad, protección de datos y código sencillo.
- **Specs** (`.kiro/specs/`), una por nivel del reto, cada una con requisitos, diseño y tareas:
  - `donaciones-nucleo`: el recorrido completo.
  - `donaciones-mejoras`: certificado anual, histórico y donaciones periódicas.
  - `donaciones-desafio`: simulador del IRPF con donantes recurrentes y exportación para el modelo 182.
  - `donaciones-extras`: certificados emitidos que no cambian, impacto social y derechos sobre los datos personales.
- **Skills** (`.kiro/skills/`), una carpeta por skill con su `SKILL.md`:
  - `generar-certificado-fiscal`: cómo emitir y revisar un certificado con los apartados a-f del artículo 24.3.
  - `auditar-accesibilidad`: lista WCAG 2.1 AA y responsive desde 320 px, y cómo comprobarla.
  - `validar-datos-fiscales`: reglas de NIF, NIE, CIF, importes, recurrencia y deducción de Aragón.
- **Hook** (`.kiro/hooks/tests-al-guardar.kiro.hook`): al guardar un `.js` de `src/` o `tests/`, Kiro ejecuta `node --test tests/`.
- **Commits por tarea**: cada tarea de `tasks.md` es un commit, con los requisitos que cubre en el mensaje (por ejemplo, `Tarea 9: ... (Req 2, 3, 8.3)`), así que cada requisito se puede rastrear hasta el código y sus tests.

## Lista de comprobación de accesibilidad (WCAG 2.1 AA, mínimos)

- [x] `<html lang="es">` y un `<title>` distinto en cada página
- [x] Un solo `<h1>` por página y zonas `header`, `nav`, `main` y `footer`
- [x] Enlace "Saltar al contenido principal" como primer elemento enfocable
- [x] Página actual marcada con `aria-current="page"`
- [x] Foco visible (`:focus-visible` con contorno de 3 px)
- [x] Etiquetas `<label for>` visibles y campos obligatorios indicados con texto
- [x] Errores en texto junto al campo, con `aria-invalid` y `aria-describedby`, y resumen con foco
- [x] Confirmaciones anunciadas en una zona `role="status"`
- [x] Tablas con `<caption>` y `<th scope>`
- [x] Confirmaciones con `<dialog>`
- [x] Sin animaciones con `prefers-reduced-motion`
- [x] Tamaños en `rem` y sin `user-scalable=no`
- [x] Extra: interruptor de alto contraste con `aria-pressed` y preferencia guardada
- [x] Extra: lectura del certificado en voz alta con botón de parar (oculta si no hay soporte)
- [x] Simulador: errores junto al campo y resultado anunciado en `role="status"`
- [x] Contraste medido con un script de la fórmula WCAG en las 10 páginas, sin fallos (comprobado el 15/12/2026)
- [ ] Prueba con lector de pantalla (Narrador)
- [x] Revisión a 200 % de zoom: equivale a 320 px de ancho y se ha comprobado que no hay desplazamiento horizontal (comprobado el 15/12/2026)
- [x] Un `<h1>` por página en las 10 páginas (comprobado el 15/12/2026)
- [x] `<html lang="es">` en todas las páginas (comprobado el 15/12/2026)
- [x] Todos los campos con `<label>` (comprobado el 15/12/2026)
- [x] Todas las imágenes con `alt` (comprobado el 15/12/2026)
- [x] Teclado: enlace "Saltar al contenido principal" y foco visible en todas las páginas (comprobado el 15/12/2026)

## Lista de comprobación de diseño responsive

- [x] Diseño pensado primero para el móvil, con `<meta name="viewport">`
- [x] Botones y enlaces de al menos 44 × 44 px
- [x] Tablas como tarjetas apiladas por debajo de 600 px
- [x] Hoja `@media print` para el certificado (A4, sin menús ni botones, también con alto contraste)
- [x] `simulador.html` con tabla de recurrentes como tarjetas por debajo de 600 px
- [x] Sin desplazamiento horizontal a 320 px en todas las páginas (comprobado el 15/12/2026)

## Protección de datos

- Pago simulado: nunca se piden ni se guardan datos bancarios, y las páginas lo dicen.
- Los datos se quedan en el navegador (`localStorage`). Sin cookies de terceros, analítica ni recursos externos.
- Solo se piden los datos del certificado: nombre o razón social, NIF y domicilio fiscal.
- Los formularios con datos personales muestran la información básica y una casilla de consentimiento sin marcar.
- Enlaces a "Aviso legal" y "Política de privacidad" en todas las páginas, con texto orientativo.
- Todos los datos de la demo son ficticios y no se usan logo, fotos ni textos de Singa Camerun.
- El fichero CSV del modelo 182 solo contiene NIF, nombre, provincia e importes, se genera en el navegador y no se envía a ningún sitio. La preferencia de alto contraste se guarda aparte de los datos de donaciones.

## Briefing del reto

El enunciado original del reto está en [docs/briefing-reto.md](docs/briefing-reto.md).
