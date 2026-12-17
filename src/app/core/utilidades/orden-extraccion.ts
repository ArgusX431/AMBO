import { FilaTabla } from '../modelos/tabla.model';

/** Un paso del orden de extracción: uno o más tubos que van en el mismo lugar. */
export interface PasoExtraccion {
  /** Número de orden (1, 2, 3…) o null si depende del laboratorio. */
  numero: number | null;
  filas: FilaTabla[];
}

/**
 * Arma la secuencia a partir de la columna "orden" de la tabla de tubos (AMBO-171).
 * Los tubos con el mismo número van juntos; los que no tienen número ("Según el laboratorio") quedan al final.
 */
export function armarOrdenExtraccion(filas: FilaTabla[]): PasoExtraccion[] {
  const conNumero = new Map<number, FilaTabla[]>();
  const sinNumero: FilaTabla[] = [];
  for (const fila of filas) {
    const coincide = /^\s*(\d+)/.exec(fila.celdas['orden'] ?? '');
    if (coincide) {
      const n = Number(coincide[1]);
      conNumero.set(n, [...(conNumero.get(n) ?? []), fila]);
    } else {
      sinNumero.push(fila);
    }
  }
  const pasos: PasoExtraccion[] = [...conNumero.entries()].sort(([a], [b]) => a - b).map(([numero, f]) => ({ numero, filas: f }));
  if (sinNumero.length) pasos.push({ numero: null, filas: sinNumero });
  return pasos;
}
