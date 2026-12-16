import { AvisoFicha, ModuloId } from './ficha.model';

export interface ColumnaTabla {
  id: string;
  titulo: string;
}

export interface FilaTabla {
  /** Identificador estable de la fila. Hace falta para personalizar su color. */
  id?: string;
  /** Texto de cada columna, por id de columna. La primera columna es el título de la fila. */
  celdas: Record<string, string>;
  /** Color que identifica la fila (calibre de catéter, tapa de tubo...). Opcional. */
  color?: { nombre: string; hex: string };
}

/** Tabla de consulta armada desde assets/tablas/tablas.json (calibres, insulinas, oxígeno, tubos...). */
export interface Tabla {
  id: string;
  titulo: string;
  modulo: ModuloId;
  descripcion: string;
  columnas: ColumnaTabla[];
  filas: FilaTabla[];
  /** Si el usuario puede cambiar el color de cada fila (ej.: tubos según su hospital). */
  colorPersonalizable?: boolean;
  avisos: AvisoFicha[];
  notas: string[];
  fuente: string;
  autor: string;
  revisor: string | null;
  fecha: string;
  version: number;
}

export interface PaqueteTablas {
  tablas: Tabla[];
}
