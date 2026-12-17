import { Component, input, output } from '@angular/core';

/**
 * Dibujo de la bandeja de extracción sanguínea (AMBO-340), con el mismo estilo de lámina que las otras bandejas.
 * Cada elemento es una pieza tocable: con el dedo, el mouse o el teclado (Tab y Enter).
 */
@Component({
  selector: 'app-ilustracion-extraccion',
  templateUrl: './extraccion.component.html',
  styleUrls: ['./ilustracion.scss'],
})
export class IlustracionExtraccionComponent {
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
    { id: 'guantes', x: 446, y: 384 },
    { id: 'torniquete', x: 78, y: 80 },
    { id: 'antiseptico', x: 78, y: 334 },
    { id: 'algodon', x: 300, y: 340 },
    { id: 'aguja', x: 592, y: 84 },
    { id: 'camisa', x: 336, y: 80 },
    { id: 'tubos', x: 592, y: 160 },
    { id: 'mariposa', x: 78, y: 150 },
    { id: 'jeringa', x: 78, y: 270 },
    { id: 'curita', x: 336, y: 292 },
    { id: 'rotulos', x: 592, y: 290 },
    { id: 'descartador', x: 650, y: 70 },
  ];

  protected etiqueta(id: string): string {
    return this.nombres()[id] ?? id;
  }

  protected tecla(evento: Event, id: string): void {
    evento.preventDefault();
    this.elegir.emit(id);
  }
}
