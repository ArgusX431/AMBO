import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type DibujoEpp = 'manos' | 'camisolin' | 'barbijo' | 'antiparras' | 'guantes';

/** Dibujos propios y simples de cada pieza del EPP (AMBO-225), en SVG. */
@Component({
  selector: 'app-ilustracion-epp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './ilustracion-epp.component.html',
  styles: `
    :host { display: block; }
    .dibujo { display: block; width: 72px; height: 72px; }
  `,
})
export class IlustracionEppComponent {
  readonly dibujo = input.required<DibujoEpp>();
}
