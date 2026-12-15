# Plan de implementación: web pública

Cada tarea es un commit, con `node --test tests/` en verde.

- [x] 1. Spec y steering (`diseno.md` y esta spec)
  - _Requisitos: todos_
- [ ] 2. Gestión de la ONG en `gestion.html`
  - [ ] 2.1 `git mv src/index.html src/gestion.html` y actualizar los enlaces "Inicio" y "Acceso de la ONG"
    - _Requisitos: 4_
- [ ] 3. Proyectos con progreso y elección al donar
  - [ ] 3.1 Proyectos y `proyectoId` en `data/demo.json`
  - [ ] 3.2 `proyectos.js` con tests
  - [ ] 3.3 Selector "Destino de tu donación" en `donar.html`
    - _Requisitos: 2.1, 2.3, 3_
- [ ] 4. Portada pública
  - [ ] 4.1 `index.html` y `portada.js`, con los estilos del sistema de diseño
  - [ ] 4.2 `mi-area.html` como marcador
    - _Requisitos: 1, 2, 5.1_
- [ ] 5. Mi área (más adelante)
  - [ ] 5.1 Identificación por NIF y nombre, histórico, certificados y derechos sobre los datos
    - _Requisitos: 5_
- [ ] 6. Llevar la cabecera y el pie nuevos a `donar`, `certificado`, `aviso-legal` y `privacidad` (más adelante)
