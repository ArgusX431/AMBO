import type { TonoLatido } from '../servicios/metronomo-sonido.service';

/**
 * Tiempo que se deja para las 2 ventilaciones (alrededor de 1 segundo cada una, sin pasar de 10 s
 * de interrupción). Pendiente de revisión.
 */
export const SEGUNDOS_VENTILACION = 4;

/** Cuántos latidos del metrónomo dura la pausa para ventilar, según el ritmo. */
export function latidosDeVentilacion(bpm: number): number {
  return Math.max(1, Math.round((SEGUNDOS_VENTILACION * bpm) / 60));
}

export interface FaseCiclo {
  fase: 'compresiones' | 'ventilaciones';
  /** Número de compresión dentro del ciclo (1 a N); 0 durante las ventilaciones. */
  compresion: number;
  /** Ciclo actual, empezando en 1. */
  ciclo: number;
}

/**
 * En qué parte del ciclo cae cada latido. Un ciclo son N compresiones (un latido cada una)
 * y después la pausa para las ventilaciones.
 */
export function faseEnLatido(indice: number, compresiones: number, latidosVentilacion: number): FaseCiclo {
  if (indice < 0) return { fase: 'compresiones', compresion: 0, ciclo: 1 };
  const largo = compresiones + latidosVentilacion;
  const ciclo = Math.floor(indice / largo) + 1;
  const posicion = indice % largo;
  return posicion < compresiones
    ? { fase: 'compresiones', compresion: posicion + 1, ciclo }
    : { fase: 'ventilaciones', compresion: 0, ciclo };
}

/** Sonido de cada latido: clic en las compresiones, un tono distinto al empezar a ventilar y silencio después. */
export function tonoEnLatido(indice: number, compresiones: number, latidosVentilacion: number): TonoLatido {
  if (indice < 0) return 'normal';
  const posicion = indice % (compresiones + latidosVentilacion);
  if (posicion < compresiones) return 'normal';
  return posicion === compresiones ? 'aviso' : 'silencio';
}
