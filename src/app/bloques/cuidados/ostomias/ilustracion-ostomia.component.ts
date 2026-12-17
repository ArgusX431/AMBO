import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DibujoOstomia = 'abdomen' | 'estoma' | 'traqueostomia';

/**
 * Dibujos propios de ostomías y traqueostomía (AMBO-158), en SVG y sin fotos de pacientes:
 * dónde suele ir cada ostomía, un estoma con su dispositivo y una traqueostomía de perfil.
 */
@Component({
  selector: 'app-ilustracion-ostomia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ilustracion-ostomia.component.html',
  styles: `
    :host { display: block; }
    .dibujo { display: block; width: 100%; max-width: 380px; height: auto; margin: 0 auto 8px; }
  `,
})
export class IlustracionOstomiaComponent {
  readonly dibujo = input.required<DibujoOstomia>();
}
