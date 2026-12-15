# Requisitos: rediseño profesional de la portada

## Introducción
La portada pública (`index.html`) se rediseña para parecer la web de una ONG profesional: hero con fotografía, cifras calculadas, proyectos con foto, selector de impacto, transparencia y preguntas frecuentes. Se aplica `diseno.md` (incluidas sus secciones de fotografía y tokens) y `accesibilidad.md`. Los datos siguen siendo ficticios y el aviso "Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios." sigue visible.

## Requisitos

### 1. Cabecera
**Historia:** como persona visitante, quiero moverme por la web y donar desde cualquier punto.
1. Cuando se carga `index.html`, la cabecera mostrará el logo SVG propio, la denominación y un menú con enlaces a las secciones de la portada y a "Mi área".
2. La cabecera tendrá un botón destacado "Donar ahora" que enlaza a `donar.html`.
3. En pantallas de menos de 48 rem, el menú se abrirá y cerrará con un `<button>` con `aria-expanded` y `aria-controls`, y se podrá cerrar con la tecla Escape.
4. La cabecera será `position: sticky` solo desde 40 rem de ancho y 36 rem de alto.
5. Cada enlace y botón de la cabecera medirá al menos 44 × 44 px.

### 2. Hero fotográfico
**Historia:** como persona visitante, quiero entender en segundos qué hace la ONG.
1. La sección principal tendrá una fotografía de fondo local (`src/img/`), un degradado oscuro y el texto alineado a la izquierda.
2. Contendrá un único `<h1>`, una frase de misión y los botones "Donar ahora" y "Ver proyectos".
3. El texto sobre la fotografía tendrá contraste de al menos 4,5:1 medido contra la zona más clara del degradado bajo el texto.
4. La fotografía llevará `alt` en español que describa lo que se ve, sin afirmar que sea un beneficiario o un proyecto real.
5. Sin la imagen cargada, el hero conservará un fondo verde `--principal` y el texto seguirá legible.

### 3. Cifras de impacto
1. La portada mostrará el total recaudado, el número de donantes y el número de donaciones.
2. Las cifras se calcularán en el navegador a partir de los datos guardados, con `resumen.js`, y no estarán escritas a mano en el HTML.
3. Si no hay donaciones, mostrarán 0 y la portada no fallará.
4. Las cifras se pintarán con `textContent`.

### 4. Quiénes somos
1. Habrá una sección con la misión de la ONG tomada de la ficha de la entidad y los cinco ejes (alimentación, educación, salud, igualdad y emprendimiento).
2. El texto estará redactado con palabras propias, sin copiar textos de Singa Camerun.

### 5. Proyectos con foto y progreso
**Historia:** como persona visitante, quiero ver cuánto se ha conseguido y apoyar un proyecto concreto.
1. Cada proyecto se mostrará en una tarjeta con imagen, título, eje, descripción y barra de progreso (`role="progressbar"` con `aria-valuenow`, `aria-valuemin`, `aria-valuemax` y nombre) más el texto "X € de Y € (Z %)".
2. Cada tarjeta tendrá un botón "Apoyar este proyecto" que abre `donar.html?proyecto=<id>`.
3. Las imágenes de las tarjetas se marcarán como ilustrativas, con el texto visible "Imagen ilustrativa" y sin presentar fotografías de archivo como proyectos o beneficiarios reales.
4. Sin proyectos guardados, la portada lo dirá con un texto y no fallará.

### 6. Selector interactivo de impacto
**Historia:** como persona donante, quiero ver qué supone mi importe antes de donar.
1. Habrá cuatro botones de importe: 15, 30, 50 y 100 euros, con el botón activo marcado con `aria-pressed="true"`.
2. Al elegir un importe, un texto en una zona `role="status"` mostrará la equivalencia ficticia correspondiente con el aviso "Equivalencias ficticias para la demostración".
3. El botón "Donar este importe" abrirá `donar.html?importe=<euros>`.
4. `donar.html` preseleccionará el importe recibido solo si es uno de los importes rápidos permitidos. Si no lo es, lo ignorará sin mostrar error.
5. Se podrá usar solo con el teclado.

### 7. Transparencia
1. Habrá una sección que explique que la entidad se acoge a la Ley 49/2002, que emite certificados según su artículo 24 y que la deducción es orientativa.
2. Enlazará a "Aviso legal", "Política de privacidad" y al simulador de deducción.
3. No incluirá cifras de cuentas anuales ni auditorías inventadas.

### 8. Preguntas frecuentes
1. Habrá al menos cinco preguntas, cada una con `<details>` y `<summary>`.
2. Cada `<summary>` tendrá foco visible y al menos 44 px de alto.
3. Tratarán al menos: el pago simulado, el certificado, la deducción, el hacerse socio y los datos personales.

### 9. Llamada final y pie
1. Antes del pie habrá una llamada final con un titular y un botón "Donar ahora".
2. El pie tendrá columnas (la ONG, enlaces, contacto ficticio, legal), el enlace "Acceso de la ONG" a `gestion.html` y el aviso de prototipo.
3. El pie incluirá los créditos fotográficos con un enlace a la lista completa.

### 10. Fotografías y créditos
1. Cada fotografía tendrá licencia libre verificada en la página de Wikimedia Commons del archivo (CC0, CC BY o CC BY-SA, o dominio público).
2. `docs/creditos-imagenes.md` listará, por imagen: archivo local, título, autor, licencia con su versión, URL de Commons y fecha de verificación.
3. Las imágenes estarán en `src/img/`, sin cargar recursos externos.
4. Cada imagen llevará `alt` en español, con `alt=""` si es decorativa.
5. No se usarán imágenes que exploten el sufrimiento de las personas ni fotografías de menores identificables.
6. Cada imagen tendrá `width` y `height` y `loading="lazy"` salvo la del hero, para evitar saltos de maquetación.
7. Ninguna imagen superará los 300 KB.

### 11. Accesibilidad y responsive
1. La portada cumplirá WCAG 2.1 AA según `accesibilidad.md`: un solo `h1`, enlace "Saltar al contenido principal", encabezados sin saltos y foco visible de 3 px.
2. A 320, 375, 768, 1280 y 1440 px no habrá desplazamiento horizontal ni textos cortados, y las imágenes no se deformarán (`object-fit: cover` con proporción fija).
3. Con `@media (prefers-reduced-motion: reduce)` se desactivarán transiciones y animaciones.
4. Con el interruptor de alto contraste, el degradado del hero será opaco y el texto seguirá con contraste de 7:1 o más.
5. Lo que no se haya probado en un navegador se anotará como "sin verificar" en `docs/`.

### 12. Código y pruebas
1. La lógica nueva y pura (importes rápidos permitidos, equivalencia de impacto) vivirá en módulos sin DOM y tendrá tests con `node:test`.
2. Tras cambiar código se regenerarán los bundles de `src/js/dist/` con `scripts/empaquetar.mjs`.
