import { Component, input, output } from '@angular/core';

/**
 * Dibujo de la bandeja de sonda nasogástrica (AMBO-338), con el mismo estilo de lámina que las otras bandejas.
 * Cada elemento es una pieza tocable: con el dedo, el mouse o el teclado (Tab y Enter).
 */
@Component({
  selector: 'app-ilustracion-sng',
  templateUrl: './sng.component.html',
  styleUrls: ['./ilustracion.scss'],
})
export class IlustracionSngComponent {
  /** Elemento resaltado (el que se eligió). */
  readonly resaltado = input<string | null>(null);
  /** Nombre de cada elemento, para el lector de pantalla. */
  readonly nombres = input<Record<string, string>>({});
  readonly elegir = output<string>();
  /** Número de referencia de cada elemento (estilo lámina). */
  readonly numeros = input<Record<string, number>>({});
  readonly mostrarNumeros = input(false);

  /** Dónde va el número de cada elemento en el dibujo. */
  protected readonly posiciones = [
    { id: 'bandeja', x: 44, y: 478 },
    { id: 'sonda', x: 80, y: 86 },
    { id: 'lubricante', x: 336, y: 84 },
    { id: 'jeringa', x: 336, y: 180 },
    { id: 'tiras-ph', x: 592, y: 82 },
    { id: 'vaso', x: 80, y: 292 },
    { id: 'guantes', x: 198, y: 292 },
    { id: 'gasas', x: 338, y: 262 },
    { id: 'marcador', x: 592, y: 270 },
    { id: 'fijacion', x: 336, y: 360 },
    { id: 'toalla', x: 592, y: 356 },
    { id: 'bolsa', x: 650, y: 132 },
  ];

  protected etiqueta(id: string): string {
    return this.nombres()[id] ?? id;
  }

  protected tecla(evento: Event, id: string): void {
    evento.preventDefault();
    this.elegir.emit(id);
  }
}
