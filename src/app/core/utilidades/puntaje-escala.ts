import { Escala, InterpretacionEscala } from '../modelos/escala.model';

/** Para cada ítem (por id), el índice de la opción elegida. */
export type RespuestasEscala = Record<string, number>;

export interface ResultadoEscala {
  total: number;
  minimo: number;
  maximo: number;
  respondidos: number;
  completa: boolean;
  /** Solo cuando están respondidos todos los ítems. */
  interpretacion: InterpretacionEscala | null;
}

/** Suma los puntos de las opciones elegidas y busca la interpretación. */
export function calcularPuntaje(escala: Escala, respuestas: RespuestasEscala): ResultadoEscala {
  let total = 0;
  let respondidos = 0;
  let minimo = 0;
  let maximo = 0;
  for (const item of escala.items) {
    const puntos = item.opciones.map((o) => o.puntos);
    minimo += Math.min(...puntos);
    maximo += Math.max(...puntos);
    const elegida = item.opciones[respuestas[item.id]];
    if (elegida) {
      total += elegida.puntos;
      respondidos++;
    }
  }
  const completa = respondidos === escala.items.length;
  const interpretacion = completa
    ? (escala.interpretacion.find((i) => total >= i.desde && total <= i.hasta) ?? null)
    : null;
  return { total, minimo, maximo, respondidos, completa, interpretacion };
}
