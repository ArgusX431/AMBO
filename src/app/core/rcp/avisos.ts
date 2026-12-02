import { ReanimadoresRcp } from '../modelos/rcp';

/** Cada cuánto se controla el ritmo y se cambia quien comprime, con 2 o más reanimadores. */
export const INTERVALO_CAMBIO = 120;
/** Cuántos segundos queda visible el aviso de los 2 minutos. */
export const DURACION_AVISO_CAMBIO = 10;

export interface AvisoRcp {
  id: 'pedir-ayuda' | 'guia-ventilaciones' | 'cambio';
  nivel: 'critico' | 'precaucion' | 'info';
  texto: string;
}

const PEDIR_AYUDA: AvisoRcp = {
  id: 'pedir-ayuda',
  nivel: 'critico',
  texto: 'Si todavía no lo hiciste, pedí ayuda y activá el sistema de emergencias.',
};
const GUIA_VENTILACIONES: AvisoRcp = {
  id: 'guia-ventilaciones',
  nivel: 'info',
  texto: 'Hacés vos las compresiones y las ventilaciones: el contador te avisa cuándo ventilar.',
};
const CAMBIO: AvisoRcp = {
  id: 'cambio',
  nivel: 'precaucion',
  texto: '2 minutos: control de ritmo y cambio de quien hace las compresiones.',
};

/**
 * Avisos según el modo. Con 1 reanimador: pedir ayuda y guía de ventilaciones.
 * Con 2 o más: cada 2 minutos, control de ritmo y cambio. Cada modo muestra solo sus avisos.
 */
export function avisosRcp(reanimadores: ReanimadoresRcp, segundos: number): AvisoRcp[] {
  if (reanimadores === 1) return [PEDIR_AYUDA, GUIA_VENTILACIONES];
  const enVentana = segundos >= INTERVALO_CAMBIO && segundos % INTERVALO_CAMBIO < DURACION_AVISO_CAMBIO;
  return enVentana ? [CAMBIO] : [];
}

/** Segundos que faltan para el próximo control de ritmo y cambio. */
export function faltaParaCambio(segundos: number): number {
  return INTERVALO_CAMBIO - (Math.max(0, segundos) % INTERVALO_CAMBIO);
}

/** 135 → "02:15". */
export function formatearCronometro(segundos: number): string {
  const total = Math.max(0, Math.floor(segundos));
  const minutos = Math.floor(total / 60);
  return `${String(minutos).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}
