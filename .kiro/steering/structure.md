---
inclusion: always
---

# Estructura del proyecto

```
src/                    aplicación web (una página HTML por pantalla)
  --- Zona de la ONG (gestión) ---
  gestion.html          inicio de la zona de la ONG: accesos, datos de demostración y copia de seguridad
  entidad.html          ficha de la entidad: datos, logo, misión y contacto
  donantes.html         alta, edición y listado de donantes
  donaciones.html       registro y listado de donaciones
  panel.html            cuadro de mando: totales y donaciones por mes
  simulador.html        simulador de la deducción en el IRPF y exportación para el modelo 182
  --- Zona pública ---
  index.html            portada pública de la ONG (ver diseno.md y la spec web-publica)
  donar.html            página de donación generada con la ficha; la persona se registra y dona
  certificado.html      certificado imprimible (certificado.html?donacion=<id>); lo ven la persona donante y la ONG
  aviso-legal.html
  privacidad.html
  css/estilos.css       estilos comunes, incluidas las barras del panel y la hoja @media print
  js/
    almacen.js          leer y guardar en localStorage (único módulo que lo toca)
    validacion.js       NIF, NIE, CIF, importes, fechas, correo, teléfono, logo y donativo público (lógica pura)
    formato.js          euros, fechas, meses y enmascarado de NIF (lógica pura)
    certificado.js      arma el contenido del certificado (lógica pura)
    resumen.js          totales y donaciones por mes del panel (lógica pura)
    paginas/            un módulo por página HTML (eventos y DOM): entidad, donantes, donaciones,
                        panel, donar, pagina-certificado, inicio y comun
data/
  demo.json             datos de demostración ficticios (con logo, misión y contacto)
tests/                  tests con node:test (*.test.js)
docs/                   lista de comprobación de accesibilidad y responsive, y guion del pitch
.kiro/
  steering/             reglas del proyecto
  specs/                especificaciones (requisitos, diseño y tareas)
```

## Reglas
- Varias páginas HTML en lugar de una SPA: cada pantalla tiene su `<title>`, su `<h1>` y una navegación que funciona sin gestionar el foco a mano.
- **Dos zonas con cabecera distinta**:
  - *Zona de la ONG* (`gestion`, `entidad`, `donantes`, `donaciones`, `panel`): navegación Inicio, Entidad, Donantes, Donaciones, Panel y Simulador, igual en todas, y aparte un enlace "Ver página pública de donación".
  - *Zona pública* (`donar`, `certificado`, `aviso-legal`, `privacidad`): cabecera con el logo y la denominación de la entidad, y solo los enlaces "Donar" y "Acceso de la ONG". Sin enlaces de gestión.
- El prototipo no tiene cuentas de usuario: la separación es de navegación y de contenido, no de seguridad.
- El pie con "Aviso legal" y "Política de privacidad" es igual en todas las páginas.
- Los módulos de `paginas/` usan `almacen.js`, `validacion.js`, `formato.js`, `certificado.js` y `resumen.js`, nunca al revés.
- Cada requisito de la spec debe poder rastrearse hasta el código y los tests que lo cumplen.
