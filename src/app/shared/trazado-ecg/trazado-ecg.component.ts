import { Component, computed, input } from '@angular/core';
import { RitmoEcg, generarTrazado, marcasPrimerLatido } from '../../core/modelos/ecg';

const SEGUNDOS = 6;
const PASO = 0.005;
/** 25 mm/s: un cuadrado grande (5 mm) son 0,2 s = 20 px. 10 mm/mV: un cuadrado chico (1 mm) son 0,1 mV = 4 px. */
const PX_POR_SEGUNDO = 100;
const PX_POR_MV = 40;
const MARGEN = 30;
const ALTO = 140;
const BASE = 85;

/**
 * Tira de ECG de 6 segundos dibujada con SVG propio sobre papel milimetrado a escala
 * (25 mm/s y 10 mm/mV): pulso de calibración de 1 mV al inicio, marca de 1 segundo y,
 * si se pide, rótulos P, QRS y T en el primer latido. Ilustrativa, no es un registro real.
 */
@Component({
  selector: 'app-trazado-ecg',
  template: `
    <svg
      class="trazado-ecg"
      [attr.viewBox]="'0 0 ' + ancho + ' ' + alto"
      preserveAspectRatio="xMinYMid meet"
      role="img"
      [attr.aria-label]="descripcion()"
    >
      <title>{{ descripcion() }}</title>
      <defs>
        <pattern [attr.id]="'cuadro-' + ritmo().id" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M4 0H0V4" fill="none" class="cuadro-chico" />
        </pattern>
        <pattern [attr.id]="'cuadro-grande-' + ritmo().id" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" [attr.fill]="'url(#cuadro-' + ritmo().id + ')'" />
          <path d="M20 0H0V20" fill="none" class="cuadro-grande" />
        </pattern>
      </defs>
      <rect class="papel" [attr.width]="ancho" [attr.height]="alto" />
      <rect [attr.width]="ancho" [attr.height]="alto" [attr.fill]="'url(#cuadro-grande-' + ritmo().id + ')'" />
      <path class="calibracion" [attr.d]="calibracion" />
      <polyline class="linea" [attr.points]="puntos()" />
      @if (rotulos() && marcas(); as m) {
        <g class="rotulos" aria-hidden="true">
          <text class="rotulo rotulo-p" [attr.x]="x(m.p)" [attr.y]="BASE_ROTULO - 4">P</text>
          <text class="rotulo rotulo-qrs" [attr.x]="x(m.qrs)" y="16">QRS</text>
          <text class="rotulo rotulo-t" [attr.x]="x(m.t)" [attr.y]="BASE_ROTULO - 12">T</text>
        </g>
      }
      <g class="escala" aria-hidden="true">
        <path [attr.d]="'M' + (ancho - 110) + ' ' + (alto - 8) + 'h100'" />
        <text [attr.x]="ancho - 60" [attr.y]="alto - 12">1 s</text>
      </g>
    </svg>
  `,
  styles: `
    :host {
      display: block;
      --ecg-papel: #fff7f7;
      --ecg-cuadro-chico: #f3c4c4;
      --ecg-cuadro-grande: #e08f8f;
      --ecg-linea: #1d1d1f;
      --ecg-rotulo: #0b5394;
    }
    :host-context(.ion-palette-dark) {
      --ecg-papel: #1e1416;
      --ecg-cuadro-chico: #3e2a2d;
      --ecg-cuadro-grande: #6b3f45;
      --ecg-linea: #f2f2f2;
      --ecg-rotulo: #8ab8ff;
    }
    .trazado-ecg { width: 100%; height: auto; border-radius: 6px; }
    .papel { fill: var(--ecg-papel); }
    .cuadro-chico { stroke: var(--ecg-cuadro-chico); stroke-width: 0.4; }
    .cuadro-grande { stroke: var(--ecg-cuadro-grande); stroke-width: 0.9; }
    .linea, .calibracion { fill: none; stroke: var(--ecg-linea); stroke-width: 1.6; stroke-linejoin: round; }
    .rotulo { fill: var(--ecg-rotulo); font: 600 11px sans-serif; text-anchor: middle; }
    .escala path { stroke: var(--ecg-rotulo); stroke-width: 2; }
    .escala text { fill: var(--ecg-rotulo); font: 600 10px sans-serif; text-anchor: middle; }
  `,
})
export class TrazadoEcgComponent {
  readonly ritmo = input.required<RitmoEcg>();
  /** Rotula P, QRS y T en el primer latido (solo en ritmos donde se distinguen). */
  readonly rotulos = input(true);

  protected readonly ancho = MARGEN + SEGUNDOS * PX_POR_SEGUNDO;
  protected readonly alto = ALTO;
  protected readonly BASE_ROTULO = BASE - 0.4 * PX_POR_MV;
  /** Pulso de calibración: 1 mV de alto durante 0,2 s. */
  protected readonly calibracion = `M2 ${BASE}h6v-${PX_POR_MV}h20v${PX_POR_MV}h${MARGEN - 28}`;

  protected readonly marcas = computed(() => marcasPrimerLatido(this.ritmo().trazado));
  protected readonly descripcion = computed(
    () => `Trazado ilustrativo de ${this.ritmo().nombre}: ${this.ritmo().resumen} Frecuencia: ${this.ritmo().frecuencia}.`,
  );
  protected readonly puntos = computed(() =>
    generarTrazado(this.ritmo().trazado, this.ritmo().id, SEGUNDOS, PASO)
      .map((v, i) => `${this.x(i * PASO).toFixed(1)},${(BASE - v * PX_POR_MV).toFixed(1)}`)
      .join(' '),
  );

  protected x(segundos: number): number {
    return MARGEN + segundos * PX_POR_SEGUNDO;
  }
}
