import { Component, computed, input } from '@angular/core';
import { Tabla } from '../../core/modelos/tabla.model';

/**
 * Tabla de consulta pensada para el teléfono: cada fila es una tarjeta (con su color, si tiene),
 * la primera columna es el título y el resto se muestra como pares "columna: valor".
 */
@Component({
  selector: 'app-tabla',
  templateUrl: './tabla.component.html',
  styleUrls: ['./tabla.component.scss'],
})
export class TablaComponent {
  readonly tabla = input.required<Tabla>();

  protected readonly principal = computed(() => this.tabla().columnas[0]);
  protected readonly resto = computed(() => this.tabla().columnas.slice(1));
}
