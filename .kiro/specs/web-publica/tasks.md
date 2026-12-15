# Plan de implementación: web pública

Cada tarea es un commit, con `node --test tests/` en verde.

- [x] 1. Spec y steering (`diseno.md` y esta spec)
  - _Requisitos: todos_
- [x] 2. Gestión de la ONG en `gestion.html`
  - [x] 2.1 `git mv src/index.html src/gestion.html` y actualizar los enlaces "Inicio" y "Acceso de la ONG"
    - _Requisitos: 4_
- [x] 3. Proyectos con progreso y elección al donar
  - [x] 3.1 Proyectos y `proyectoId` en `data/demo.json`
  - [x] 3.2 `proyectos.js` con tests
  - [x] 3.3 Selector "Destino de tu donación" en `donar.html`
    - _Requisitos: 2.1, 2.3, 3_
- [x] 4. Portada pública
  - [x] 4.1 `index.html` y `portada.js`, con los estilos del sistema de diseño
  - [x] 4.2 `mi-area.html` como marcador
    - _Requisitos: 1, 2, 5.1_
- [x] 5. Mi área
  - [x] 5.1 Cuenta con contraseña cifrada (PBKDF2, `cuenta.js`), acceso por NIF y contraseña, histórico, certificados, baja de socio y derechos sobre los datos
    - _Requisitos: 5_
- [x] 6. Llevar la cabecera y el pie nuevos a `donar`, `certificado`, `aviso-legal`, `privacidad` y `mi-area` (la hoja de impresión del certificado sigue ocultando `header` y `footer`)
