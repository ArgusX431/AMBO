import { AvisoFicha } from './ficha.model';

/** Un tipo de apósito. */
export interface Aposito {
  id: string;
  nombre: string;
  otrosNombres: string[];
  /** Qué es y qué hace, en una frase. */
  resumen: string;
  /** En qué heridas suele usarse. */
  sirvePara: string[];
  /** Cuándo no conviene o qué tener en cuenta. */
  cuidado: string[];
}

/** Tipos de apósito (assets/heridas/apositos.json, AMBO-164). */
export interface PaqueteApositos {
  titulo: string;
  descripcion: string;
  /** Pautas generales para elegir. */
  comoElegir: string[];
  apositos: Aposito[];
  /** Bandeja a la que enlaza cada apósito, y el elemento que se abre. */
  bandeja: string;
  elementoBandeja: string;
  avisos: AvisoFicha[];
  fuente: string;
  autor: string;
  revisor: string | null;
  fecha: string;
  version: number;
}
