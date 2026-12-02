import type { PacienteRcp } from '../modelos/rcp';

/**
 * Con vía aérea avanzada (tubo endotraqueal o dispositivo supraglótico) las compresiones son continuas
 * y se ventila a intervalo fijo: adulto 1 cada 6 s; niño y lactante 1 cada 2 a 3 s (se marca cada 3 s).
 * Fuente: AHA 2025 (Partes 6 y 7). Pendiente de revisión.
 */
export const SEGUNDOS_ENTRE_VENTILACIONES: Record<PacienteRcp, number> = { adulto: 6, nino: 3, lactante: 3 };

export const TEXTO_VIA_AEREA: Record<PacienteRcp, string> = {
  adulto: '1 ventilación cada 6 segundos (10 por minuto), sin pausar las compresiones.',
  nino: '1 ventilación cada 2 a 3 segundos (20 a 30 por minuto), sin pausar las compresiones.',
  lactante: '1 ventilación cada 2 a 3 segundos (20 a 30 por minuto), sin pausar las compresiones.',
};

/** Si en este latido toca ventilar: el primer latido de cada intervalo (sin contar el latido 0). */
export function esLatidoDeVentilacion(indice: number, bpm: number, intervalo: number): boolean {
  if (indice <= 0) return false;
  return ventilacionesHasta(indice, bpm, intervalo) > ventilacionesHasta(indice - 1, bpm, intervalo);
}

/** Cuántas ventilaciones se marcaron hasta este latido inclusive. */
export function ventilacionesHasta(indice: number, bpm: number, intervalo: number): number {
  if (indice <= 0) return 0;
  // Se multiplica antes de dividir y se suma un margen mínimo, para que 110 × 60 / 110 dé 60 y no 59,999…
  const segundos = (indice * 60) / bpm;
  return Math.floor(segundos / intervalo + 1e-9);
}
