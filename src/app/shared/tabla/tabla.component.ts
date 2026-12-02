import { Component, computed, input, output } from '@angular/core';
import { ColorNombrado, PALETA } from '../../core/modelos/paleta';
import { FilaTabla, Tabla } from '../../core/modelos/tabla.model';

/**
 * Tabla de consulta pensada para el teléfono: cada fila es una tarjeta (con su color, si tiene),
 * la primera columna es el título y el resto se muestra como pares "columna: valor".
 * Si la tabla lo permite, en modo edición se puede elegir otro color para cada fila (AMBO-332).
 */
@Component({
  selector: 'app-tabla',
  templateUrl: './tabla.component.html',
  styleUrls: ['./tabla.component.scss'],
})
export class TablaComponent {
  readonly tabla = input.required<Tabla>();
  /** Colores elegidos por el usuario, por id de fila. Reemplazan al color original. */
  readonly colores = input<Record<string, ColorNombrado>>({});
  /** Muestra la paleta para cambiar colores. */
  readonly editando = input(false);
  readonly cambiarColor = output<{ fila: string; color: ColorNombrado }>();
  readonly restablecer = output<string>();

  protected readonly paleta = PALETA;
  protected readonly principal = computed(() => this.tabla().columnas[0]);
  protected readonly resto = computed(() => this.tabla().columnas.slice(1));

  protected colorDe(fila: FilaTabla): ColorNombrado | undefined {
    return (fila.id && this.colores()[fila.id]) || fila.color;
  }

  protected personalizado(fila: FilaTabla): boolean {
    return !!fila.id && !!this.colores()[fila.id];
  }
}
