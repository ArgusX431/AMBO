/** Identificador de cada uno de los 14 bloques (coincide con las rutas). */
export type ModuloId =
  | 'calculos' | 'medicacion' | 'valoracion' | 'procedimientos'
  | 'laboratorio' | 'patologias' | 'cuidados' | 'emergencias'
  | 'bioseguridad' | 'mi-guardia' | 'pae' | 'estudio'
  | 'legislacion' | 'cuenta';

/** Una parte del cuerpo de la ficha: un subtítulo y sus puntos. */
export interface SeccionFicha {
  titulo: string;
  puntos: string[];
  /** Enlaces a otras pantallas de la app que se muestran debajo de los puntos (procedimiento, bandeja, ficha...). Opcional. */
  irA?: EnlaceInterno[];
}

/** Enlace a una pantalla de la app. `ruta` empieza con "/" (por ejemplo "/checklist/proc-canalizacion"). */
export interface EnlaceInterno {
  texto: string;
  ruta: string;
}

/** Un dato corto de la tabla de datos rápidos. Ej.: { etiqueta: 'Osmolaridad', valor: 'Aprox. 308 mOsm/L' }. */
export interface DatoFicha {
  etiqueta: string;
  valor: string;
}

/** Enlace a una fuente oficial que se abre en el navegador (por ejemplo, el Vademécum Nacional de ANMAT). */
export interface EnlaceFicha {
  texto: string;
  url: string;
}

/**
 * Código de la CIE-11 de la OMS (AMBO-182). `codigo` es el de la CIE-11 tal cual (o el rango del
 * bloque); `id` es el número de la entidad, con el que se arma el enlace al navegador oficial.
 */
export interface CodigoCie11 {
  codigo: string;
  titulo: string;
  id: string;
}

/** Enlace al navegador oficial de la CIE-11 en español para una entidad. */
export function urlCie11(id: string): string {
  return `https://icd.who.int/browse/latest-release/mms/es#${id}`;
}

/** Advertencia que se muestra destacada arriba de la ficha. */
export interface AvisoFicha {
  nivel: 'critico' | 'precaucion' | 'info';
  texto: string;
}

/** Una ficha de contenido (una solución, una escala, un procedimiento...). */
export interface Ficha {
  id: string;
  modulo: ModuloId;
  titulo: string;
  /** Grupo dentro del módulo (por ejemplo, "Cristaloides"). Opcional. */
  categoria?: string;
  sinonimos: string[];
  avisos: AvisoFicha[];
  /** Datos rápidos que se muestran en una tabla arriba del cuerpo (composición, presentación...). Opcional. */
  datos?: DatoFicha[];
  cuerpo: SeccionFicha[];
  /** Medicamento de alto riesgo (AMBO-121): muestra la etiqueta y el aviso de doble chequeo. */
  altoRiesgo?: boolean;
  /** Si es una solución que se puede pasar a la calculadora de goteo y al balance (AMBO-64). */
  usarEnCalculos?: boolean;
  /** Enlaces a consultas oficiales (AMBO-113). Opcional. */
  enlaces?: EnlaceFicha[];
  /** Códigos CIE-11 de la OMS (AMBO-182). Opcional. */
  cie11?: CodigoCie11[];
  fuente: string;
  autor: string;
  /** null mientras la ficha no fue validada por la otra persona. */
  revisor: string | null;
  /** Fecha de la última revisión, formato AAAA-MM-DD. */
  fecha: string;
  version: number;
}

/** Un archivo JSON de contenido: agrupa las fichas de un módulo. */
export interface PaqueteContenido {
  modulo: ModuloId;
  version: number;
  fichas: Ficha[];
}

/** assets/contenido/indice.json: la lista de paquetes que existen (para la búsqueda global). */
export interface IndiceContenido {
  paquetes: string[];
}

/** Una ficha junto con el paquete de donde salió (para poder abrirla). */
export interface FichaEncontrada {
  paquete: string;
  ficha: Ficha;
}
