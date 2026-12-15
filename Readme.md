# Gestor de donaciones con certificado fiscal

Aplicación web para que una ONG, en este ejemplo Singa Camerun, reciba donaciones en dinero y emita certificados válidos según el artículo 24 de la Ley 49/2002. **Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios.**

## Cómo arrancarla

Los módulos ES no funcionan abriendo el fichero con `file://`, así que hay que servir la carpeta raíz del repositorio:

```
python -m http.server 8000
```

Después se abre <http://localhost:8000/src/>. En la página de inicio, el botón **Cargar datos de demostración** rellena la ficha de la entidad, los donantes y las donaciones ficticias.

No hay nada que instalar: sin frameworks, sin dependencias y sin servicios externos.

## Funcionalidades

- **Núcleo**: ficha de la entidad con logo, misión y contacto; página pública de donación (`donar.html`) con pago simulado; alta de donantes; registro de donaciones; certificado individual del artículo 24 imprimible o en PDF; panel con totales y donaciones por mes.
- **Mejoras**: certificado anual por donante y ejercicio, histórico por donante y donaciones periódicas ("hacerse socio", simuladas).
- **Desafío**: simulador de la deducción por donativos en el IRPF (`simulador.html`: 80 % de los primeros 250 euros, 40 % del resto y 45 % del exceso para donantes recurrentes, con límite del 10 % de la base liquidable), detección automática de donantes recurrentes y exportación en CSV de apoyo para el modelo 182. Es un cálculo orientativo y el CSV no es el formato oficial de la AEAT.
- **Aragón**: el simulador pregunta si el donante reside en Aragón y suma la deducción autonómica (20 % de lo donado, con límite del 10 % de la cuota íntegra autonómica) solo si la entidad está registrada en Aragón con finalidad ecológica o de I+D. Singa Camerun no cumple, así que el simulador explica por qué no aplica y que sí aplica la estatal. Puede cambiar con los presupuestos de Aragón de 2027.
- **Extras de accesibilidad**: lectura del certificado en voz alta (`speechSynthesis`, con botón de parar y oculta si el navegador no la admite) e interruptor de alto contraste con la preferencia guardada.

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
- [ ] Contraste medido con herramienta en todas las pantallas
- [ ] Prueba con lector de pantalla (NVDA o Narrador)
- [ ] Revisión completa al 200 % de zoom

## Lista de comprobación de diseño responsive

- [x] Diseño pensado primero para el móvil, con `<meta name="viewport">`
- [x] Botones y enlaces de al menos 44 × 44 px
- [x] Tablas como tarjetas apiladas por debajo de 600 px
- [x] Hoja `@media print` para el certificado (A4, sin menús ni botones, también con alto contraste)
- [x] `simulador.html` con tabla de recurrentes como tarjetas por debajo de 600 px
- [ ] Revisado en 320 px, página por página, sin desplazamiento horizontal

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
