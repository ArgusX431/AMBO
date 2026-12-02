import { Calculo } from '../modelos/calculo.model';
import { formatearNumero, redondear } from '../utilidades/numeros';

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
