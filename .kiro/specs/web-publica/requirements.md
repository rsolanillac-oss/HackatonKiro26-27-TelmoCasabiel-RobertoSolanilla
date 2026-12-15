# Requisitos: web pública profesional y área de usuario

## Introducción
La parte pública pasa a ser la web principal de la ONG: una portada cuidada, proyectos con su progreso y la posibilidad de elegir a qué proyecto va la donación. La gestión de la ONG se mueve a `gestion.html`. Después se añade el área de la persona donante ("Mi área"). Se aplica `diseno.md`.

## Requisitos

### 1. Portada profesional
**Historia:** como persona visitante, quiero entender en segundos qué hace la ONG y cómo ayudar.
1. `index.html` es la portada pública. Tiene cabecera con logo SVG propio, enlaces "Inicio", "Proyectos", "Cómo desgrava" y "Mi área", y un botón destacado "Dona".
2. La sección principal tiene un titular, una frase de misión, los botones "Dona ahora" y "Ver proyectos" y una ilustración SVG propia.
3. Hay una sección con los cinco ejes (alimentación, educación, salud, igualdad y emprendimiento) en tarjetas con icono SVG.
4. Hay cifras de impacto: total recaudado, número de donantes y de donaciones, y las equivalencias de impacto social existentes con su aviso de "ficticias".
5. Hay una sección "Tu donación desgrava" con el 80 %, el 40 % y el 45 %, y un enlace al certificado.
6. El pie tiene columnas (la ONG, enlaces, contacto ficticio, aviso legal, privacidad y acceso de la ONG) y el aviso de prototipo.
7. Cumple `accesibilidad.md`: un solo `h1`, enlace de salto, foco visible y sin desplazamiento horizontal desde 320 px.

### 2. Proyectos con progreso
**Historia:** como persona visitante, quiero ver cuánto se ha conseguido en cada proyecto.
1. Cada proyecto tiene `id`, `titulo`, `eje`, `descripcion` y `objetivoCentimos`.
2. La portada muestra cada proyecto en una tarjeta con su barra de progreso (recaudado entre objetivo), accesible y con el texto equivalente.
3. El recaudado de un proyecto es la suma de las donaciones que lo eligieron. El porcentaje se limita a 100 en la barra.
4. Cada tarjeta tiene un botón "Donar a este proyecto" que lleva a `donar.html?proyecto=<id>`.
5. Sin proyectos guardados, la portada lo dice con un texto y no falla.
6. Si al abrir `index.html`, `donar.html` o `mi-area.html` no existe la clave `donaciones.v1` en `localStorage`, se carga sola `data/demo.json` con la misma función y validación que el botón "Cargar datos de demostración" de `gestion.html`, y la zona `role="status"` anuncia "Se han cargado datos de demostración ficticios.". Nunca se sobrescriben datos existentes, ni siquiera dañados.

### 3. Elegir proyecto al donar
**Historia:** como persona donante, quiero decidir a qué proyecto va mi dinero.
1. `donar.html` tiene el selector "Destino de tu donación" con los proyectos y la opción "Donde más se necesite" (por defecto).
2. Si la dirección trae `?proyecto=<id>` y el proyecto existe, viene preseleccionado.
3. La donación guarda `proyectoId`. Con "Donde más se necesite" no se guarda ninguno.
4. Se valida que el proyecto exista, tanto al donar como al cargar datos de demostración o copias.

### 4. Gestión en `gestion.html`
1. El inicio de la zona de la ONG es `gestion.html`. Los enlaces "Inicio" de la navegación de la ONG y "Acceso de la ONG" apuntan a él.
2. No queda ningún enlace a una página que no exista.

### 5. Mi área (se implementa después)
**Historia:** como persona donante, quiero ver mis donaciones y mis certificados sin pasar por la ONG.
1. La portada enlaza a `mi-area.html`. Hasta que se implemente, esa página explica que llegará pronto.
2. La persona se identifica con su NIF y una contraseña que crea de forma opcional al donar (mínimo 8 caracteres, guardada solo como sal y hash PBKDF2). Si falla, el mensaje no dice si falló el NIF o la contraseña. Ve su histórico, sus certificados y sus datos con las opciones de descargar y suprimir, y puede darse de baja como socio. La sesión dura lo que la pestaña. El prototipo no tiene servidor: es una barrera de navegación, no seguridad real.
3. La contraseña es el único dato nuevo y es opcional: se cumple `proteccion-datos.md`.
