import { Calculo } from '../modelos/calculo.model';
import { formatearNumero, leerPositivo, redondear } from '../utilidades/numeros';

/** Ventanas de medición que se pueden elegir, en segundos. */
export const VENTANAS_MEDICION = [15, 30, 60] as const;
export type VentanaMedicion = (typeof VENTANAS_MEDICION)[number];

/** gotas/min = gotas contadas × 60 ÷ segundos medidos. Ej.: 10 gotas en 30 s = 20 gotas/min. */
export function calcularGoteoMedido(gotas: number, segundos: number): Calculo {
  if (!Number.isFinite(segundos) || segundos <= 0) {
    return { ok: false, errores: { tiempo: 'Todavía no pasó tiempo de medición.' } };
  }
  if (!Number.isInteger(gotas) || gotas <= 0) {
    return { ok: false, errores: { gotas: 'Tocá la pantalla con cada gota que cae.' } };
  }
  const valor = (gotas * 60) / segundos;
  const texto = formatearNumero(valor, 1);
  const entero = redondear(valor);
  return {
    ok: true,
    resultado: {
      valor,
      unidad: 'gotas/min',
      texto,
      redondeado: { valor: entero, texto: formatearNumero(entero, 0) },
      formula: 'gotas/min = gotas contadas × 60 ÷ segundos medidos',
      pasos: [
        `${gotas} gotas × 60 = ${gotas * 60}`,
        `${gotas * 60} ÷ ${formatearNumero(segundos, 1)} s = ${texto} gotas/min`,
      ],
    },
  };
}

export interface EstadoMedicion {
  /** Si se está midiendo ahora. */
  midiendo: boolean;
  /** Si ya se cumplió el tiempo elegido. */
  terminada: boolean;
  toques: number;
  /** Segundos transcurridos (nunca más que la ventana). */
  transcurrido: number;
  restante: number;
}

/**
 * Medición del goteo con toques. Recibe la hora como parámetro (en ms),
 * así la lógica de tiempo se puede probar sin esperar.
 */
export class MedicionGoteo {
  private inicio: number | null = null;
  private toques = 0;

  constructor(readonly ventana: VentanaMedicion = 30) {}

  iniciar(ahora: number): void {
    this.inicio = ahora;
    this.toques = 0;
  }

  /** Cuenta una gota. Devuelve false si el toque no se contó (no empezó o ya terminó). */
  tocar(ahora: number): boolean {
    const estado = this.estado(ahora);
    if (!estado.midiendo) return false;
    this.toques++;
    return true;
  }

  reiniciar(): void {
    this.inicio = null;
    this.toques = 0;
  }

  estado(ahora: number): EstadoMedicion {
    if (this.inicio === null) {
      return { midiendo: false, terminada: false, toques: 0, transcurrido: 0, restante: this.ventana };
    }
    const transcurrido = Math.min(Math.max(0, (ahora - this.inicio) / 1000), this.ventana);
    const terminada = transcurrido >= this.ventana;
    return { midiendo: !terminada, terminada, toques: this.toques, transcurrido, restante: this.ventana - transcurrido };
  }
}

export interface Comparacion {
  medido: number;
  objetivo: number;
  /** medido − objetivo, en gotas/min. */
  diferencia: number;
  /** Diferencia respecto del objetivo, en %. */
  porcentaje: number;
  estado: 'coincide' | 'rapido' | 'lento';
  texto: string;
}

/**
 * Compara el goteo medido con el indicado. Se considera que coincide si la diferencia,
 * redondeada a gotas enteras, es 0.
 */
export function compararGoteo(medido: number, objetivo: number): Comparacion | null {
  if (!(medido > 0) || !(objetivo > 0)) return null;
  const diferencia = redondear(medido - objetivo, 1);
  const porcentaje = redondear(((medido - objetivo) / objetivo) * 100);
  const estado = redondear(diferencia) === 0 ? 'coincide' : diferencia > 0 ? 'rapido' : 'lento';
  // El signo se escribe a mano: el formato regional podría usar otro carácter para el menos.
  const signo = diferencia > 0 ? '+' : '-';
  const detalle = `${signo}${formatearNumero(Math.abs(diferencia), 1)} gotas/min (${signo}${Math.abs(porcentaje)} %)`;
  const texto =
    estado === 'coincide'
      ? 'Coincide con el goteo indicado.'
      : estado === 'rapido'
        ? `Va más rápido que lo indicado: ${detalle}.`
        : `Va más lento que lo indicado: ${detalle}.`;
  return { medido, objetivo, diferencia, porcentaje, estado, texto };
}

/** Rango de la guía de goteo, en gotas/min. */
export const GOTEO_GUIA_MIN = 1;
export const GOTEO_GUIA_MAX = 250;

/** Lee las gotas/min para la guía: enteras (se redondea) y entre 1 y 250. */
export function leerGoteoGuia(texto: string): { gotas: number; redondeado: boolean } | { error: string } {
  const lectura = leerPositivo(texto, 'el goteo');
  if ('error' in lectura) return lectura;
  if (lectura.valor > GOTEO_GUIA_MAX) return { error: `El máximo para la guía es ${GOTEO_GUIA_MAX} gotas/min.` };
  const gotas = Math.max(GOTEO_GUIA_MIN, redondear(lectura.valor));
  return { gotas, redondeado: gotas !== lectura.valor };
}

/** Para el metrónomo: deja el ritmo entre 1 y 250, en gotas enteras. */
export function limitarGoteoGuia(gotas: number): number {
  if (!Number.isFinite(gotas)) return GOTEO_GUIA_MIN;
  return Math.min(GOTEO_GUIA_MAX, Math.max(GOTEO_GUIA_MIN, Math.round(gotas)));
}

/** Segundos entre gota y gota. Ej.: 21 gotas/min → 2,86 s. */
export function segundosEntreGotas(gotasPorMinuto: number): number {
  return 60 / gotasPorMinuto;
}
