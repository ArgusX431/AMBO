import { AvisoFicha } from './ficha.model';

/** Qué dibuja la ilustración de cada estadio (corte de piel y tejidos). */
export type DibujoLpp = 'estadio-1' | 'estadio-2' | 'estadio-3' | 'estadio-4' | 'no-estadificable' | 'tejidos-profundos';

export interface EstadioLpp {
  id: string;
  titulo: string;
  /** Frase corta que resume el estadio. */
  resumen: string;
  dibujo: DibujoLpp;
  /** Cómo se ve. */
  aspecto: string[];
  /** Cuidados de enfermería orientativos. */
  cuidados: string[];
}

/** Estadios de lesiones por presión (assets/heridas/estadios-lpp.json, AMBO-162). */
export interface PaqueteEstadiosLpp {
  titulo: string;
  descripcion: string;
  estadios: EstadioLpp[];
  /** Otras lesiones relacionadas que no se clasifican con los estadios. */
  otras: { titulo: string; texto: string }[];
  avisos: AvisoFicha[];
  fuente: string;
  autor: string;
  revisor: string | null;
  fecha: string;
  version: number;
}
