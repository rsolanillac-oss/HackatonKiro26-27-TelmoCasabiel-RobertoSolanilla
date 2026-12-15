# Guion del pitch (3 minutos)

Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios.

## 1. A quién ayuda (15 s)
A dos personas. A la persona de administración o voluntariado de una ONG pequeña, con poco tiempo y poca formación técnica. Y a la persona donante, que necesita un certificado correcto para deducirse la donación en el IRPF o en el Impuesto sobre Sociedades. Usamos como ejemplo a Singa Camerun, que crea oportunidades en comunidades rurales de Camerún.

## 2. Qué problema resuelve (20 s)
Las ONG pierden horas preparando certificados a mano. Y un certificado al que le falta un dato del artículo 24 de la Ley 49/2002 puede dejar a la persona donante sin deducción. La aplicación no deja emitir un certificado si falta algún dato obligatorio.

## 3. Cómo lo hemos construido con Kiro (30 s)
- **Steering**: reglas del proyecto (producto, tecnología, estructura, accesibilidad, protección de datos y código sencillo) que Kiro aplica siempre.
- **Tres specs** con requisitos, diseño y tareas: núcleo, mejoras y desafío. Primero el recorrido completo de punta a punta y después los extras.
- **Un commit por tarea**, con los requisitos que cubre en el mensaje. Cada requisito se rastrea hasta su código y su test.
- HTML, CSS y JavaScript sin dependencias, y más de 100 tests con `node --test`.

## 4. Impacto (15 s)
La ONG emite certificados válidos sin tocar una hoja de cálculo y ve de un vistazo cuánto recauda y cuándo. La persona donante dona en un solo formulario y tiene su certificado al instante. Todo es accesible, funciona en el móvil, no guarda datos bancarios y los datos no salen del navegador.

## 5. Demo paso a paso (1 min 35 s)
0. **Portada** (`index.html`), 15 s: titular, los cinco ejes, los **proyectos con su barra de progreso** y las cifras de impacto. Se pulsa "Donar a este proyecto" y llega a `donar.html` con el proyecto elegido.
1. **Ficha** (`entidad.html`, en la zona de la ONG `gestion.html`), 10 s: denominación, misión, contacto y acogida a la Ley 49/2002. Con esto se genera la página pública.
2. **Donar** (`donar.html`), 15 s: proyecto, importe rápido (por ejemplo, 35 €), datos, consentimiento y donar. Se enseña la opción "Quiero hacerme socio (cada mes)", la casilla opcional "Crear mi área de donante" y el aviso de pago simulado.
3. **Certificado** (`certificado.html`), 15 s: aparece al instante con los datos del artículo 24. Se pulsa "Leer el certificado en voz alta" y después "Parar la lectura". Se muestra la vista previa A4 de "Imprimir o guardar como PDF".
4. **Mi área** (`mi-area.html`), 20 s: se entra como **Lucía Marín Ficticia** con el NIF `46183925V` y la contraseña de demostración `demo-singa-2026` (dato ficticio de prueba; la contraseña se guarda cifrada con PBKDF2). Se ve su resumen (total donado, donaciones y si es socia), su impacto, la tabla de donaciones con el enlace a cada certificado y el **certificado anual** por ejercicio. Se enseñan "Descargar mis datos (JSON)", "Suprimir mis datos" y "Darme de baja como socio" (sin pulsarlos, para no perder la demo), y "Cerrar sesión".
5. **Panel** (`panel.html`), 15 s: total recaudado, donantes, donaciones y barras por mes. Debajo, el **impacto social**: el dinero recaudado traducido en equivalencias (kits de material escolar, meses de vaso de leche, becas agrícolas), con el aviso "Equivalencias ficticias para la demostración". Tras donar, la persona ve lo mismo con su importe.
6. **Desafío** (`simulador.html`), 20 s: la lista de donantes recurrentes se detecta sola. Se simula la deducción de Carmen Soler (recurrente, 225,50 € donados) y se explica el tramo del 45 % con los ejemplos de los tests: 500 € dan 300 € si no es recurrente y 312,50 € si lo es. Se pulsa "Exportar datos para el modelo 182 (CSV)" y se señala el aviso de que es un fichero de apoyo.
   El simulador también contempla Aragón: detecta que la deducción aragonesa (20 % para entidades registradas en Aragón con finalidad ecológica o de I+D) no aplica a Singa, y explica por qué y que sí aplica la estatal.

7. **Accesibilidad**, 10 s: se activa el interruptor de **Alto contraste** y se reduce la ventana a 320 px: las tablas pasan a tarjetas y todo se maneja con el teclado.

## Cierre (5 s)
Menos tiempo en papeles para la ONG y certificados correctos para quien dona.

## Antes de empezar
- `python -m http.server 8000` y abrir <http://localhost:8000/src/>.
- Pulsar "Cargar datos de demostración" en `gestion.html` (zona de la ONG) y volver a la portada `index.html`.
- El tiempo de la demo es orientativo: la portada y Mi área añaden unos 35 s, que se recortan de los pasos de mejoras y desafío si hace falta.
