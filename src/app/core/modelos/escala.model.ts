import { ModuloId } from './ficha.model';

/** Una opción de un ítem, con los puntos que suma. */
export interface OpcionEscala {
  texto: string;
  puntos: number;
}

/** Un ítem de la escala: una pregunta con sus opciones. Se elige una sola. */
export interface ItemEscala {
  id: string;
  titulo: string;
  /** Letra para mostrar el subtotal, ej. "O" en Glasgow (O4 V5 M6). Opcional. */
  abreviatura?: string;
  ayuda?: string;
  opciones: OpcionEscala[];
}

/** Qué significa un rango de puntaje. "desde" y "hasta" se incluyen. */
export interface InterpretacionEscala {
  desde: number;
  hasta: number;
  texto: string;
  nivel: 'critico' | 'precaucion' | 'info';
}

/** Una escala completa, armada solo desde su JSON. */
export interface Escala {
  id: string;
  titulo: string;
  sinonimos: string[];
  modulo: ModuloId;
  descripcion: string;
  items: ItemEscala[];
  interpretacion: InterpretacionEscala[];
  /** Aclaraciones de uso que se muestran debajo del resultado. */
  notas: string[];
  fuente: string;
  /** Licencia o permiso de uso (ver LICENCIAS.md). */
  licencia: string;
  autor: string;
  revisor: string | null;
  fecha: string;
  version: number;
}

/** assets/escalas/escalas.json */
export interface PaqueteEscalas {
  escalas: Escala[];
}
