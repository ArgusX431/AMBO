import { EnlaceInterno, ModuloId } from './ficha.model';

/** Un ítem a tildar. */
export interface ItemChecklist {
  id: string;
  texto: string;
  ayuda?: string;
}

export interface SeccionChecklist {
  titulo: string;
  items: ItemChecklist[];
}

/** Lista de control genérica (carro de paro, bandejas, etc.). */
export interface Checklist {
  id: string;
  titulo: string;
  modulo: ModuloId;
  descripcion: string;
  secciones: SeccionChecklist[];
  /** Si muestra la sección de vencimientos (AMBO-97). */
  conVencimientos?: boolean;
  /** Procedimiento paso a paso (AMBO-149): los ítems se numeran en orden. */
  pasoAPaso?: boolean;
  /** Bandeja que se usa en este procedimiento (id de bandejas.json, AMBO-150). */
  bandeja?: string;
  /** Cada sección es una fase que se controla y se reinicia por separado (cirugía segura, AMBO-220). */
  porFases?: boolean;
  /** Enlaces a otras pantallas de la app (por ejemplo, la escala de Apgar), AMBO-216. */
  irA?: EnlaceInterno[];
  notas: string[];
  fuente: string;
  autor: string;
  revisor: string | null;
  fecha: string;
  version: number;
}

export interface PaqueteChecklists {
  checklists: Checklist[];
}
