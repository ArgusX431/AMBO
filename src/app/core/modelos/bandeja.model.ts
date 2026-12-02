/** Un elemento de una bandeja (AMBO-80): lo que se ve al tocarlo en el dibujo. */
export interface ElementoBandeja {
  id: string;
  nombre: string;
  /** Cómo se lo llama en el hospital. */
  otrosNombres: string[];
  funcion: string;
  calibres: string;
  /** Dónde se guarda habitualmente. */
  guardado: string;
  /** Foto real (assets/bandejas/fotos/...). null mientras no exista: se muestra el dibujo. */
  foto: string | null;
}

/** Una bandeja dibujada (AMBO-331). El dibujo está en un componente con el mismo id. */
export interface Bandeja {
  id: string;
  titulo: string;
  /** false mientras no tenga dibujo. */
  disponible: boolean;
  descripcion: string;
  elementos: ElementoBandeja[];
  notas: string[];
  fuente: string;
  autor: string;
  revisor: string | null;
  fecha: string;
  version: number;
}

export interface PaqueteBandejas {
  bandejas: Bandeja[];
}
