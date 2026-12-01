/** Escenarios de RCP básica y la relación compresiones:ventilaciones que corresponde a cada uno. */
export type PacienteRcp = 'adulto' | 'pediatrico';
export type ReanimadoresRcp = 1 | 2;

export interface PautaRcp {
  compresiones: number;
  ventilaciones: number;
  /** Texto corto para mostrar, ej. "30:2". */
  relacion: string;
  frecuencia: string;
}

export const ETIQUETA_PACIENTE: Record<PacienteRcp, string> = {
  adulto: 'Adulto',
  pediatrico: 'Pediátrico',
};

export const ETIQUETA_REANIMADORES: Record<ReanimadoresRcp, string> = {
  1: '1 reanimador',
  2: '2 o más reanimadores',
};

export const FUENTE_RCP =
  'Sociedad Argentina de Pediatría, Reanimación cardiopulmonar en pediatría (Tabla 1) — https://www.sap.org.ar/; recomendaciones ILCOR/AHA vigentes';

/**
 * Adulto: 30:2 con uno o más reanimadores.
 * Pediátrico: 30:2 con un reanimador y 15:2 con dos o más.
 * Frecuencia: 100 a 120 compresiones por minuto en todos los casos.
 */
export function pautaRcp(paciente: PacienteRcp, reanimadores: ReanimadoresRcp): PautaRcp {
  const compresiones = paciente === 'pediatrico' && reanimadores === 2 ? 15 : 30;
  const ventilaciones = 2;
  return {
    compresiones,
    ventilaciones,
    relacion: `${compresiones}:${ventilaciones}`,
    frecuencia: '100 a 120 compresiones por minuto',
  };
}
