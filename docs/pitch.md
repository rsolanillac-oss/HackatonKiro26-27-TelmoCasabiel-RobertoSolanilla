# Guion del pitch (180 segundos)

Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios.

Reparto: **Roberto** (R) y **Telmo** (T). No se citan cifras de impacto reales ni ahorros de tiempo que no se hayan medido.

## Antes de empezar
- Abrir `src/index.html` con doble clic (funciona con `file://`, sin instalar nada).
- Pulsar "Cargar datos de demostración" en `src/gestion.html` y volver a la portada.
- Tener a mano la cuenta de demostración: NIF `46183925V` y contraseña `demo-singa-2026` (datos ficticios).

## 0:00-0:20 · El problema de las ONG pequeñas (R)
Una ONG pequeña vive con poco tiempo y poca gente. Cada certificado de donativo se prepara a mano, y si falta un dato del artículo 24 de la Ley 49/2002, la persona donante puede perder su deducción. Queremos que emitir un certificado correcto sea sencillo.

## 0:20-0:40 · Singa Camerun (T)
Usamos como ejemplo a Singa Camerun, que trabaja con comunidades rurales de Camerún. Es un **prototipo educativo inspirado en ella, no es su web oficial**. Todo es ficticio: datos, importes, personas y NIF. Las fotos de la portada tienen licencia libre y sus créditos están documentados.

## 0:40-1:30 · Demo: portada, proyecto, donar y certificado (R y T)
- **Portada** (R): hero, cifras calculadas de los datos y proyectos con su barra de progreso.
- **Proyecto** (R): se pulsa "Apoyar este proyecto" y llega a `donar.html` con el proyecto elegido. Se prueba también el selector de impacto (15, 30, 50 o 100 €), que pasa el importe.
- **Donar** (T): datos, consentimiento y pago simulado. No se piden datos bancarios.
- **Certificado** (T): aparece al instante con los apartados a-f del artículo 24. Se enseña la lectura en voz alta y "Imprimir o guardar como PDF".

## 1:30-2:00 · Mi área, impacto y simulador del IRPF (T y R)
- **Mi área** (T): se entra con el NIF `46183925V` y la contraseña `demo-singa-2026`. Se ven sus donaciones, su impacto y sus certificados, y la opción de descargar o suprimir sus datos.
- **Simulador** (R): calcula la deducción estatal y pregunta por Aragón. Explica por qué la autonómica no aplica a esta entidad y que sí aplica la estatal. Es un cálculo orientativo.

## 2:00-2:25 · Gestión de la ONG y modelo 182 (R)
Desde `gestion.html` la ONG ve el panel con totales y donaciones por mes, gestiona donantes y donaciones, y exporta el CSV de apoyo para el modelo 182. Se avisa de que no es el formato oficial de la AEAT.

## 2:25-2:45 · Cómo lo hemos hecho con Kiro (T)
- **Specs** con requisitos, diseño y tareas para cada nivel.
- **Steering** con las reglas del proyecto siempre activas.
- **Skills** para certificado, accesibilidad, datos fiscales y revisión responsive.
- **Hook** que ejecuta los tests al guardar.
- Accesibilidad WCAG 2.1 AA desde 320 px, alto contraste y lectura en voz alta. Lógica pura probada con `node --test`, sin dependencias.

## 2:45-3:00 · Cierre (R y T)
**R:** Detrás de cada certificado hay una persona que quiso ayudar y una ONG que necesita que esa ayuda llegue sin papeleo.
**T:** Si la tecnología quita trabajo burocrático, queda más tiempo para lo importante. Gracias.
