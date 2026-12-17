import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DibujoVia = 'sitios' | 'angulos';

/**
 * Dibujos propios de las vías de administración (AMBO-129), en SVG para que pesen poco:
 * los sitios de inyección en una silueta y los ángulos de la aguja en un corte de piel.
 */
@Component({
  selector: 'app-ilustracion-via',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ilustracion-via.component.html',
  styles: `
    :host { display: block; }
    .dibujo { display: block; width: 100%; max-width: 420px; height: auto; margin: 0 auto; }
    .referencias { text-align: center; font-size: 0.85rem; margin: 4px 0 0; }
    .punto { display: inline-block; width: 12px; height: 12px; border-radius: 50%; margin: 0 4px 0 12px; vertical-align: middle; }
    .punto.im { background: #d32f2f; }
    .punto.sc { background: #1e88e5; }
  `,
})
export class IlustracionViaComponent {
  readonly dibujo = input.required<DibujoVia>();
}
