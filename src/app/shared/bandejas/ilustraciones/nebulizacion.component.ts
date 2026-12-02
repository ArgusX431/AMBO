import { Component, input, output } from '@angular/core';

/**
 * Dibujo de la bandeja de nebulización (AMBO-331). Cada elemento es una pieza tocable:
 * con el dedo, el mouse o el teclado (Tab y Enter). El dibujo es vectorial: se adapta a cualquier pantalla.
 */
@Component({
  selector: 'app-ilustracion-nebulizacion',
  templateUrl: './nebulizacion.component.html',
  styleUrls: ['./ilustracion.scss'],
})
export class IlustracionNebulizacionComponent {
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
    { id: 'nebulizador', x: 128, y: 104 },
    { id: 'mascara', x: 462, y: 96 },
    { id: 'solucion', x: 598, y: 112 },
    { id: 'flujimetro', x: 640, y: 40 },
    { id: 'tubuladura', x: 612, y: 330 },
    { id: 'guantes', x: 62, y: 268 },
    { id: 'gasas', x: 348, y: 292 },
    { id: 'aguja', x: 512, y: 306 },
    { id: 'jeringa', x: 330, y: 402 },
  ];

  protected etiqueta(id: string): string {
    return this.nombres()[id] ?? id;
  }

  protected tecla(evento: Event, id: string): void {
    evento.preventDefault();
    this.elegir.emit(id);
  }
}
