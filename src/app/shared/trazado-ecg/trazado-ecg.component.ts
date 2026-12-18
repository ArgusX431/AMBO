import { Component, computed, input } from '@angular/core';
import { RitmoEcg, generarTrazado } from '../../core/modelos/ecg';

const SEGUNDOS = 6;
const PASO = 0.005;
const PX_POR_SEGUNDO = 100;
const PX_POR_MV = 50;
const BASE = 80;

/** Tira de ECG esquemática (6 segundos) dibujada con SVG propio. Ilustrativa, no es un registro real. */
@Component({
  selector: 'app-trazado-ecg',
  template: `
    <svg
      class="trazado-ecg"
      [attr.viewBox]="'0 0 ' + ancho + ' 140'"
      preserveAspectRatio="none"
      role="img"
      [attr.aria-label]="'Trazado ilustrativo: ' + ritmo().nombre"
    >
      <defs>
        <pattern [attr.id]="'cuadro-' + ritmo().id" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M10 0H0V10" fill="none" class="cuadro-chico" />
        </pattern>
        <pattern [attr.id]="'cuadro-grande-' + ritmo().id" width="50" height="50" patternUnits="userSpaceOnUse">
          <rect width="50" height="50" [attr.fill]="'url(#cuadro-' + ritmo().id + ')'" />
          <path d="M50 0H0V50" fill="none" class="cuadro-grande" />
        </pattern>
      </defs>
      <rect [attr.width]="ancho" height="140" [attr.fill]="'url(#cuadro-grande-' + ritmo().id + ')'" />
      <polyline class="linea" [attr.points]="puntos()" />
    </svg>
  `,
  styles: `
    :host { display: block; }
    .trazado-ecg { width: 100%; height: 110px; background: #fff7f7; border-radius: 6px; }
    .cuadro-chico { stroke: #f3c4c4; stroke-width: 0.5; }
    .cuadro-grande { stroke: #e79a9a; stroke-width: 1; }
    .linea { fill: none; stroke: #1d1d1f; stroke-width: 1.6; stroke-linejoin: round; }
  `,
})
export class TrazadoEcgComponent {
  readonly ritmo = input.required<RitmoEcg>();
  protected readonly ancho = SEGUNDOS * PX_POR_SEGUNDO;

  protected readonly puntos = computed(() =>
    generarTrazado(this.ritmo().trazado, this.ritmo().id, SEGUNDOS, PASO)
      .map((v, i) => `${(i * PASO * PX_POR_SEGUNDO).toFixed(1)},${(BASE - v * PX_POR_MV).toFixed(1)}`)
      .join(' '),
  );
}
