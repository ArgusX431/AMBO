import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DibujoPosicion = 'supino' | 'lateral' | 'prono' | 'fowler' | 'trendelenburg' | 'sims';

/** Dibujos propios y esquemáticos de las posiciones del paciente (AMBO-205), en SVG. */
@Component({
  selector: 'app-ilustracion-posicion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ilustracion-posicion.component.html',
  styles: `
    :host { display: block; }
    .dibujo { display: block; width: 100%; max-width: 420px; height: auto; margin: 0 auto; }
  `,
})
export class IlustracionPosicionComponent {
  readonly dibujo = input.required<DibujoPosicion>();
}
