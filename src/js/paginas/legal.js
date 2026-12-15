// Páginas legales (zona pública): ponen el logo y la denominación de la entidad en la cabecera.
import { leerDatos } from "../almacen.js";
import { pintarCabeceraPublica } from "./comun.js";

const { datos } = leerDatos();
pintarCabeceraPublica(datos?.entidad);
