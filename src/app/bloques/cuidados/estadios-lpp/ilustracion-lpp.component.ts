import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DibujoLpp } from '../../../core/modelos/estadio-lpp.model';

/** Capas del corte, de la superficie hacia adentro (alto en el dibujo de 200 x 120). */
const CAPAS = [
  { id: 'epidermis', nombre: 'Epidermis', y: 20, alto: 8, color: '#f2c6a4' },
  { id: 'dermis', nombre: 'Dermis', y: 28, alto: 20, color: '#e3a084' },
  { id: 'grasa', nombre: 'Grasa (hipodermis)', y: 48, alto: 26, color: '#f4e19c' },
  { id: 'musculo', nombre: 'Músculo', y: 74, alto: 26, color: '#c0544b' },
  { id: 'hueso', nombre: 'Hueso', y: 100, alto: 20, color: '#ece5d3' },
] as const;

/** Hasta dónde llega la pérdida de tejido en cada estadio (0 = piel intacta). */
const PROFUNDIDAD: Record<DibujoLpp, number> = {
  'estadio-1': 0,
  'estadio-2': 40,
  'estadio-3': 66,
  'estadio-4': 106,
  'no-estadificable': 66,
  'tejidos-profundos': 0,
};

/**
 * Esquema propio de un corte de piel para cada estadio de lesión por presión (AMBO-162).
 * No reproduce ningún póster: son capas planas y un hueco que llega más o menos profundo.
 */
@Component({
  selector: 'app-ilustracion-lpp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 200 120" role="img" [attr.aria-label]="etiqueta()" class="corte">
      @for (c of capas; track c.id) {
        <rect x="0" [attr.y]="c.y" width="200" [attr.height]="c.alto" [attr.fill]="c.color" [attr.class]="'capa capa-' + c.id" />
      }
      <rect x="0" y="0" width="200" height="20" fill="var(--ion-background-color, #fff)" />
      @switch (dibujo()) {
        @case ('estadio-1') {
          <ellipse class="lesion" cx="100" cy="21" rx="42" ry="4" fill="#d8434b" opacity="0.75" />
        }
        @case ('tejidos-profundos') {
          <ellipse class="lesion" cx="100" cy="21" rx="38" ry="3.5" fill="#6b2a5c" opacity="0.8" />
          <ellipse class="lesion" cx="100" cy="58" rx="40" ry="22" fill="#6b2a5c" opacity="0.55" />
        }
        @default {
          <!-- El hueco queda "vacío" (color de fondo) para que se vea qué capa queda expuesta en el lecho. -->
          <path
            class="lesion hueco"
            [attr.d]="hueco()"
            [attr.fill]="dibujo() === 'no-estadificable' ? '#3d2b1f' : 'var(--ion-background-color, #fff)'"
            stroke="#9e2a35"
            stroke-width="1.5"
          />
          @if (dibujo() === 'no-estadificable') {
            <!-- Escara (oscura) y esfacelo (amarillento) tapan el lecho: no se ve la profundidad. -->
            <path class="lesion cubierta" d="M60 20 Q100 31 140 20 Z" fill="#d9c27a" />
          }
        }
      }
    </svg>
  `,
  styles: `
    .corte { width: 100%; max-width: 320px; height: auto; display: block; margin: 0 auto; border-radius: 8px; }
  `,
})
export class IlustracionLppComponent {
  readonly dibujo = input.required<DibujoLpp>();
  readonly titulo = input('');

  protected readonly capas = CAPAS;

  protected readonly profundidad = computed(() => PROFUNDIDAD[this.dibujo()]);

  /** Hueco en forma de cuenco: más ancho arriba, llega hasta la profundidad del estadio. */
  protected readonly hueco = computed(() => {
    const fondo = this.profundidad();
    const ancho = fondo > 80 ? 30 : fondo > 50 ? 36 : 42;
    return `M${100 - ancho - 12} 20 Q${100 - ancho} ${fondo} 100 ${fondo} Q${100 + ancho} ${fondo} ${100 + ancho + 12} 20 Z`;
  });

  /** Texto para lectores de pantalla: qué capas quedan expuestas. */
  protected readonly etiqueta = computed(() => {
    const fondo = this.profundidad();
    const alcanzadas = CAPAS.filter((c) => c.y < fondo).map((c) => c.nombre.toLowerCase());
    const base = this.titulo() ? `${this.titulo()}: ` : '';
    if (this.dibujo() === 'estadio-1') return `${base}piel intacta con una zona enrojecida`;
    if (this.dibujo() === 'tejidos-profundos') return `${base}zona púrpura en la piel y daño debajo, sin herida abierta`;
    if (this.dibujo() === 'no-estadificable') return `${base}herida tapada por escara, no se ve la profundidad`;
    return `${base}herida que llega a ${alcanzadas.join(', ')}`;
  });
}

export const CAPAS_LPP = CAPAS;
export const PROFUNDIDAD_LPP = PROFUNDIDAD;
