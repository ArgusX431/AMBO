/** Escenarios de RCP básica: paciente y cantidad de reanimadores. */
export type PacienteRcp = 'adulto' | 'nino' | 'lactante';
export type ReanimadoresRcp = 1 | 2;

export const PACIENTES_RCP: readonly PacienteRcp[] = ['adulto', 'nino', 'lactante'];

export function esPacienteRcp(valor: unknown): valor is PacienteRcp {
  return PACIENTES_RCP.includes(valor as PacienteRcp);
}

export interface PautaRcp {
  compresiones: number;
  ventilaciones: number;
  /** Texto corto para mostrar, ej. "30:2". */
  relacion: string;
  frecuencia: string;
}

export const ETIQUETA_PACIENTE: Record<PacienteRcp, string> = {
  adulto: 'Adulto',
  nino: 'Niño',
  lactante: 'Lactante',
};

export const ETIQUETA_REANIMADORES: Record<ReanimadoresRcp, string> = {
  1: '1 reanimador',
  2: '2 o más reanimadores',
};

/** Técnica de compresiones de cada escenario. Textos propios, pendientes de revisión. */
export interface TecnicaRcp {
  edad: string;
  profundidad: string;
  manos: string[];
  dea: string;
}

export const TECNICA_RCP: Record<PacienteRcp, TecnicaRcp> = {
  adulto: {
    edad: 'Desde la pubertad.',
    profundidad: 'Al menos 5 cm y no más de 6 cm.',
    manos: [
      'Dos manos: el talón de una sobre la otra, con los dedos entrelazados.',
      'En el centro del pecho, sobre la mitad inferior del esternón.',
      'Brazos rectos y hombros sobre el pecho.',
    ],
    dea: 'Colocá el DEA apenas esté disponible.',
  },
  nino: {
    edad: 'De 1 año hasta la pubertad.',
    profundidad: 'Un tercio del diámetro del tórax (alrededor de 5 cm).',
    manos: ['Una o dos manos, según el tamaño del niño.', 'Sobre la mitad inferior del esternón.'],
    dea: 'Usá parches pediátricos o atenuador si los hay (menores de 8 años). Si no hay, usá los de adulto.',
  },
  lactante: {
    edad: 'Menor de 1 año (no incluye al recién nacido en sala de partos).',
    profundidad: 'Un tercio del diámetro del tórax (alrededor de 4 cm).',
    manos: [
      'Dos pulgares rodeando el tórax con ambas manos, o el talón de una mano.',
      'Si no podés rodear el tórax, usá el talón de una mano.',
      'Sobre la mitad inferior del esternón, justo debajo de la línea de los pezones.',
      'La técnica de dos dedos ya no se recomienda: no logra la profundidad necesaria.',
    ],
    dea: 'Usá parches pediátricos o atenuador si los hay. Si no hay, usá los de adulto.',
  },
};

/** Lo que vale para todos los escenarios. */
export const COMUNES_RCP: readonly string[] = [
  'Dejá que el pecho vuelva a su posición entre compresión y compresión.',
  'Interrumpí lo menos posible: la pausa para ventilar no debería pasar de 10 segundos.',
  'Ventilá solo lo necesario para que el pecho empiece a subir; evitá ventilar de más.',
];

export const FUENTE_RCP =
  'AHA/AAP 2025, Part 6: Pediatric Basic Life Support y AHA 2025, Part 7: Adult Basic Life Support (Circulation 2025;152 supl. 2) — https://cpr.heart.org/en/resuscitation-science/cpr-and-ecc-guidelines; ERC 2025 Adult Basic Life Support (Resuscitation 2025;215 supl. 1)';

/**
 * Adulto: 30:2 con uno o más reanimadores.
 * Niño y lactante: 30:2 con un reanimador y 15:2 con dos o más.
 * Frecuencia: 100 a 120 compresiones por minuto en todos los casos.
 */
export function pautaRcp(paciente: PacienteRcp, reanimadores: ReanimadoresRcp): PautaRcp {
  const compresiones = paciente !== 'adulto' && reanimadores === 2 ? 15 : 30;
  const ventilaciones = 2;
  return {
    compresiones,
    ventilaciones,
    relacion: `${compresiones}:${ventilaciones}`,
    frecuencia: '100 a 120 compresiones por minuto',
  };
}
