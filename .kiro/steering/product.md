---
inclusion: always
---

# Producto: gestor de donaciones con certificado fiscal

## Para quién (dos protagonistas)
- **La ONG** (personal de administración o voluntariado, con poca formación técnica y poco tiempo). Se da a conocer, recibe y gestiona las donaciones, emite certificados y ve su impacto.
- **La persona donante** (física o jurídica). Dona desde una página pública y descarga su certificado para deducirse la donación en el IRPF o en el Impuesto sobre Sociedades.

## Problema
Las ONG pierden tiempo preparando a mano los certificados de donativos, y un certificado incompleto puede dejar a la persona donante sin deducción.

## ONG de referencia
La demo y el pitch usan como ejemplo a **Singa Camerun** (singacamerun.org), una ONG pequeña que crea oportunidades en comunidades rurales de Camerún con cinco ejes: alimentación, educación, salud, igualdad y emprendimiento. Algunos de sus proyectos son un vaso de leche al día para niños de casas de acogida, becas agrícolas para jóvenes y formación en costura para mujeres.
- En su web se dona con importes rápidos (20, 35, 50 y 100 euros u otra cantidad), eligiendo "Una vez" o "Quiero hacerme socio", y también por Bizum. `donar.html` copia la idea de los importes rápidos. La opción de hacerse socio se corresponde con las donaciones periódicas, que son una mejora y no entran en el núcleo.
- Es solo una referencia: la aplicación no es de Singa Camerun ni está conectada con ella. Las reglas de uso de sus datos están en `proteccion-datos.md`.

## Objetivo
Aplicación web, en local, para que una entidad acogida a la Ley 49/2002 reciba donaciones en dinero y emita certificados válidos según su artículo 24.

## Recorrido en cuatro pasos (el flujo completo va antes que los extras)
1. **La ONG se da a conocer**: en la ficha de la entidad pone logo, misión y contacto. Con esos datos se genera la página pública de donación (`donar.html`).
2. **La persona se registra y dona** en un solo formulario: sus datos, el importe y la forma de pago. El pago es **simulado**.
3. **La persona obtiene su certificado** en pantalla y lo imprime o lo guarda como PDF.
4. **La ONG ve su impacto** en el panel: total recaudado, donantes, donaciones y donaciones por mes.

La ONG también puede registrar donantes y donaciones a mano (por ejemplo, una transferencia recibida) desde su zona de gestión.

## Alcance por niveles (el núcleo va primero)
Puntuación del reto: núcleo +4, mejoras +3, desafío +2. Las mejoras y el desafío solo puntúan si el núcleo funciona.
1. **Núcleo obligatorio** (spec `donaciones-nucleo`): el recorrido completo. Ficha de la entidad con logo, misión y contacto; página pública de donación; alta de donantes; registro de donaciones; certificado individual imprimible o en PDF (con el navegador); panel de la ONG.
2. **Mejoras** (solo cuando el núcleo funcione): certificado anual por ejercicio, donaciones periódicas e histórico por donante.
3. **Desafío**: simulador de la deducción en el IRPF con detección de donantes recurrentes y exportación para el modelo 182.

## Principios
- Un certificado sin alguno de los datos del artículo 24 no sirve: la validez del certificado está por encima de cualquier extra.
- Empezar por el flujo completo, aunque sea sencillo, y pulirlo después.
- Pensar en la persona que usará la aplicación: lenguaje claro y cercano, en español de España. Nada de jerga técnica en la interfaz.
- **Pago simulado**: nunca se piden ni se guardan números de tarjeta, IBAN ni otros datos bancarios, y la página lo dice con claridad.
- **Todo en localhost**: datos en el navegador, sin servicios cloud externos y sin publicar en internet.
- La zona de la ONG y la página pública de donación se separan con claridad en la navegación.
- Accesible y usable desde el móvil (ver `accesibilidad.md`).
- Protección de datos desde el diseño (ver `proteccion-datos.md`).
- Todos los datos de la demo son ficticios.
