import { Component, input, output } from '@angular/core';

/**
 * Dibujo de la bandeja de sondaje vesical (AMBO-337), con el mismo estilo de lámina que la de nebulización.
 * Cada elemento es una pieza tocable: con el dedo, el mouse o el teclado (Tab y Enter).
 */
@Component({
  selector: 'app-ilustracion-sondaje-vesical',
  templateUrl: './sondaje-vesical.component.html',
  styleUrls: ['./ilustracion.scss'],
})
export class IlustracionSondajeVesicalComponent {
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
    { id: 'campo', x: 80, y: 90 },
    { id: 'sonda', x: 420, y: 76 },
    { id: 'bolsa', x: 650, y: 132 },
    { id: 'guantes', x: 354, y: 330 },
    { id: 'lubricante', x: 340, y: 214 },
    { id: 'jeringa', x: 76, y: 446 },
    { id: 'agua', x: 254, y: 294 },
    { id: 'antiseptico', x: 80, y: 296 },
    { id: 'gasas', x: 592, y: 214 },
    { id: 'fijacion', x: 662, y: 378 },
  ];

  protected etiqueta(id: string): string {
    return this.nombres()[id] ?? id;
  }

  protected tecla(evento: Event, id: string): void {
    evento.preventDefault();
    this.elegir.emit(id);
  }
}
