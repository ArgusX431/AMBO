/** Ritmo de compresiones: de 100 a 120 por minuto, 110 por defecto. */
export const BPM_MIN = 100;
export const BPM_MAX = 120;
export const BPM_POR_DEFECTO = 110;

export function limitarBpm(bpm: number): number {
  if (!Number.isFinite(bpm)) return BPM_POR_DEFECTO;
  return Math.min(BPM_MAX, Math.max(BPM_MIN, Math.round(bpm)));
}

/**
 * Calcula cuándo suena cada latido. Para que el intervalo sea estable durante mucho tiempo,
 * cada latido se calcula desde un punto fijo (inicio + n × período) y no sumando
 * intervalos uno tras otro, que acumularía error.
 * Los tiempos están en segundos del reloj que se use (el del audio, en la app).
 */
export class Metronomo {
  private ancla = 0;
  private latidosDesdeAncla = 0;
  /** Cantidad total de latidos programados desde que se inició. */
  private total = 0;
  private _bpm: number;

  /** `limitar` define el rango permitido: por defecto, el de RCP (100 a 120). */
  constructor(
    bpm = BPM_POR_DEFECTO,
    private readonly limitar: (bpm: number) => number = limitarBpm,
  ) {
    this._bpm = limitar(bpm);
  }

  get bpm(): number {
    return this._bpm;
  }

  get periodo(): number {
    return 60 / this._bpm;
  }

  /** El primer latido suena en `inicio`. */
  iniciar(inicio: number): void {
    this.ancla = inicio;
    this.latidosDesdeAncla = 0;
    this.total = 0;
  }

  /** Cuándo va a sonar el próximo latido que todavía no se programó. */
  get proximo(): number {
    return this.ancla + this.latidosDesdeAncla * this.periodo;
  }

  /**
   * Cambia el ritmo sin cortar: el próximo latido queda donde estaba y los siguientes
   * siguen el ritmo nuevo.
   */
  cambiarBpm(bpm: number): void {
    const proximo = this.proximo;
    this._bpm = this.limitar(bpm);
    this.ancla = proximo;
    this.latidosDesdeAncla = 0;
  }

  /** Devuelve los latidos (número y tiempo) que caen antes de `hasta` y todavía no se programaron. */
  programarHasta(hasta: number): { indice: number; tiempo: number }[] {
    const latidos: { indice: number; tiempo: number }[] = [];
    while (this.proximo < hasta) {
      latidos.push({ indice: this.total, tiempo: this.proximo });
      this.latidosDesdeAncla++;
      this.total++;
    }
    return latidos;
  }
}
