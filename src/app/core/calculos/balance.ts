import { leerPositivo } from '../utilidades/numeros';

export type ClaseMovimiento = 'ingreso' | 'egreso';

export interface TipoMovimiento {
  id: string;
  nombre: string;
}

export const TIPOS: Record<ClaseMovimiento, readonly TipoMovimiento[]> = {
  ingreso: [
    { id: 'oral', nombre: 'Oral' },
    { id: 'parenteral', nombre: 'Parenteral' },
    { id: 'otros', nombre: 'Otros' },
  ],
  egreso: [
    { id: 'diuresis', nombre: 'Diuresis' },
    { id: 'drenajes', nombre: 'Drenajes' },
    { id: 'vomitos', nombre: 'Vómitos' },
    { id: 'otros', nombre: 'Otros' },
  ],
};

/** Un ingreso o egreso del turno. */
export interface Movimiento {
  id: number;
  clase: ClaseMovimiento;
  tipo: string;
  ml: number;
  /** Aclaración opcional (ej.: "Suero fisiológico", "Sonda vesical"). */
  detalle: string;
}

export function nombreTipo(clase: ClaseMovimiento, tipo: string): string {
  return TIPOS[clase].find((t) => t.id === tipo)?.nombre ?? tipo;
}

/** Valida un movimiento antes de agregarlo. Devuelve los ml o un mensaje de error. */
export function validarMovimiento(clase: ClaseMovimiento, tipo: string, ml: string): { ml: number } | { error: string } {
  if (!TIPOS[clase].some((t) => t.id === tipo)) return { error: 'Elegí el tipo.' };
  const lectura = leerPositivo(ml, 'la cantidad');
  return 'error' in lectura ? lectura : { ml: lectura.valor };
}
