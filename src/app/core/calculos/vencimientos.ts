/** Días de anticipación para avisar que algo está por vencer (AMBO-97). */
export const DIAS_AVISO_VENCIMIENTO = 30;

export type EstadoVencimiento = 'vencido' | 'por-vencer' | 'vigente';

export interface Vencimiento {
  id: number;
  /** Qué es (ej.: "Adrenalina ampollas"). Sin datos de pacientes. */
  nombre: string;
  /** AAAA-MM-DD */
  fecha: string;
}

/** Días que faltan desde `hoy` hasta la fecha (negativo si ya pasó). Solo cuenta días calendario. */
export function diasHasta(fecha: string, hoy: Date): number | null {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(fecha);
  if (!partes) return null;
  const vence = Date.UTC(Number(partes[1]), Number(partes[2]) - 1, Number(partes[3]));
  const base = Date.UTC(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((vence - base) / 86_400_000);
}

/** Vencido si la fecha ya pasó; por vencer si vence en los próximos 30 días (incluye hoy). */
export function estadoVencimiento(fecha: string, hoy: Date): EstadoVencimiento | null {
  const dias = diasHasta(fecha, hoy);
  if (dias === null) return null;
  if (dias < 0) return 'vencido';
  return dias <= DIAS_AVISO_VENCIMIENTO ? 'por-vencer' : 'vigente';
}

/** Ordena para mostrar primero lo vencido y lo que vence antes. */
export function ordenarVencimientos(lista: readonly Vencimiento[]): Vencimiento[] {
  return [...lista].sort((a, b) => a.fecha.localeCompare(b.fecha));
}
