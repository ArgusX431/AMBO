import { formatearNumero, leerPositivo } from '../utilidades/numeros';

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

export interface ResumenBalance {
  totalIngresos: number;
  totalEgresos: number;
  /** Ingresos − egresos. */
  balance: number;
  /** Con signo, ej.: "+500 ml". */
  texto: string;
  estado: 'positivo' | 'negativo' | 'neutro';
  /** Totales por tipo, solo de los tipos que tienen movimientos. */
  porTipo: { clase: ClaseMovimiento; tipo: string; nombre: string; ml: number }[];
}

/** Balance = total de ingresos − total de egresos. Ej.: 2000 − 1500 = +500 ml. */
export function calcularBalance(movimientos: readonly Movimiento[]): ResumenBalance {
  const suma = (clase: ClaseMovimiento) =>
    movimientos.filter((m) => m.clase === clase).reduce((total, m) => total + m.ml, 0);
  const totalIngresos = suma('ingreso');
  const totalEgresos = suma('egreso');
  // Se redondea a décimas para que 0,1 + 0,2 no dé 0,30000000000000004.
  const balance = Math.round((totalIngresos - totalEgresos) * 10) / 10;
  const estado = balance > 0 ? 'positivo' : balance < 0 ? 'negativo' : 'neutro';
  const signo = balance > 0 ? '+' : balance < 0 ? '-' : '';
  const texto = `${signo}${formatearNumero(Math.abs(balance), 1)} ml`;

  const porTipo: ResumenBalance['porTipo'] = [];
  for (const clase of ['ingreso', 'egreso'] as const) {
    for (const t of TIPOS[clase]) {
      const ml = movimientos.filter((m) => m.clase === clase && m.tipo === t.id).reduce((s, m) => s + m.ml, 0);
      if (ml > 0) porTipo.push({ clase, tipo: t.id, nombre: t.nombre, ml });
    }
  }
  return { totalIngresos, totalEgresos, balance, texto, estado, porTipo };
}
