import { Component, input, output } from '@angular/core';

/**
 * Dibujo de la bandeja de canalización periférica (AMBO-341), con el mismo estilo de lámina que las otras bandejas.
 * Cada elemento es una pieza tocable: con el dedo, el mouse o el teclado (Tab y Enter).
 */
@Component({
  selector: 'app-ilustracion-canalizacion',
  templateUrl: './canalizacion.component.html',
  styleUrls: ['./ilustracion.scss'],
})
export class IlustracionCanalizacionComponent {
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
    { id: 'antiseptico', x: 336, y: 220 },
    { id: 'cateteres', x: 592, y: 84 },
    { id: 'llave', x: 78, y: 154 },
    { id: 'prolongador', x: 306, y: 154 },
    { id: 'conector', x: 78, y: 272 },
    { id: 'jeringa', x: 306, y: 272 },
    { id: 'aposito', x: 592, y: 220 },
    { id: 'gasas', x: 78, y: 356 },
    { id: 'fijacion', x: 306, y: 352 },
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
