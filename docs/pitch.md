# Guion del pitch (3 minutos)

Prototipo educativo inspirado en Singa Camerun. No es su web oficial. Datos ficticios.

## 1. A quién ayuda (20 s)
A dos personas. A la persona de administración o voluntariado de una ONG pequeña, con poco tiempo y poca formación técnica. Y a la persona donante, que necesita un certificado correcto para deducirse la donación en el IRPF o en el Impuesto sobre Sociedades. Usamos como ejemplo a Singa Camerun, que crea oportunidades en comunidades rurales de Camerún.

## 2. Qué problema resuelve (25 s)
Las ONG pierden horas preparando certificados a mano. Y un certificado al que le falta un dato del artículo 24 de la Ley 49/2002 puede dejar a la persona donante sin deducción. La aplicación no deja emitir un certificado si falta algún dato obligatorio.

## 3. Cómo lo hemos construido con Kiro (40 s)
- **Steering**: reglas del proyecto (producto, tecnología, estructura, accesibilidad, protección de datos y código sencillo) que Kiro aplica siempre.
- **Spec**: requisitos, diseño y tareas. Primero el recorrido completo de punta a punta y después el pulido.
- **Un commit por tarea**, con los requisitos que cubre en el mensaje. Cada requisito se rastrea hasta su código y su test.
- HTML, CSS y JavaScript sin dependencias, y 66 tests con `node --test`.

## 4. Impacto (25 s)
La ONG emite certificados válidos sin tocar una hoja de cálculo y ve de un vistazo cuánto recauda y cuándo. La persona donante dona en un solo formulario y tiene su certificado al instante. Todo es accesible, funciona en el móvil, no guarda datos bancarios y los datos no salen del navegador.

## 5. Demo paso a paso (1 min 10 s)
1. **Ficha** (`entidad.html`): se muestran la denominación, la misión, el contacto y la acogida a la Ley 49/2002. Con esto se genera la página pública.
2. **Donar** (`donar.html`): se elige un importe rápido (por ejemplo, 35 €), se rellenan los datos, se marca el consentimiento y se dona. Se señala el aviso de pago simulado.
3. **Certificado** (`certificado.html`): aparece al instante con todos los datos del artículo 24. Se pulsa "Imprimir o guardar como PDF" y se enseña la vista previa A4.
4. **Panel** (`panel.html`): total recaudado, donantes, donaciones y barras por mes. Se ve la donación recién hecha.
5. **Vista móvil**: se reduce la ventana a 320 px. Las tablas pasan a tarjetas, no hay desplazamiento horizontal y todo se maneja con el teclado.

## Cierre (5 s)
Menos tiempo en papeles para la ONG y certificados correctos para quien dona.

## Antes de empezar
- `python -m http.server 8000` y abrir <http://localhost:8000/src/>.
- Pulsar "Cargar datos de demostración" en la página de inicio.
