/** Idiomas a los que se traducen las frases (AMBO-210). */
export type CodigoIdioma = 'pt' | 'gn' | 'qu';

export interface Idioma {
  codigo: CodigoIdioma;
  nombre: string;
}

/** Una frase en español y sus traducciones (null mientras no está traducida). */
export interface Frase {
  id: string;
  es: string;
  traducciones: Partial<Record<CodigoIdioma, string | null>>;
}

export interface TemaFrases {
  id: string;
  titulo: string;
  frases: Frase[];
}

/** Frases para comunicarse con pacientes que hablan otro idioma (assets/comunicacion/frases.json, AMBO-211). */
export interface PaqueteFrases {
  idiomas: Idioma[];
  temas: TemaFrases[];
  fuente: string;
  autor: string;
  revisor: string | null;
  fecha: string;
  version: number;
}
