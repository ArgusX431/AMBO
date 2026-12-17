import { Component, input, output } from '@angular/core';

/**
 * Dibujo de la bandeja de curaciones (AMBO-339), con el mismo estilo de lámina que las otras bandejas.
 * Cada elemento es una pieza tocable: con el dedo, el mouse o el teclado (Tab y Enter).
 */
@Component({
  selector: 'app-ilustracion-curaciones',
  templateUrl: './curaciones.component.html',
  styleUrls: ['./ilustracion.scss'],
})
export class IlustracionCuracionesComponent {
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
    { id: 'pinzas', x: 300, y: 80 },
    { id: 'tijera', x: 78, y: 182 },
    { id: 'solucion', x: 412, y: 84 },
    { id: 'jeringa', x: 592, y: 92 },
    { id: 'gasas', x: 230, y: 182 },
    { id: 'regla', x: 438, y: 144 },
    { id: 'aposito', x: 592, y: 222 },
    { id: 'guantes', x: 80, y: 298 },
    { id: 'antiseptico', x: 336, y: 302 },
    { id: 'fijacion', x: 440, y: 326 },
    { id: 'residuos', x: 650, y: 56 },
  ];

  protected etiqueta(id: string): string {
    return this.nombres()[id] ?? id;
  }

  protected tecla(evento: Event, id: string): void {
    evento.preventDefault();
    this.elegir.emit(id);
  }
}
