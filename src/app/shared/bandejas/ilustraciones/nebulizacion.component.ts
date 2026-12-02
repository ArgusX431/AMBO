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

  protected etiqueta(id: string): string {
    return this.nombres()[id] ?? id;
  }

  protected tecla(evento: Event, id: string): void {
    evento.preventDefault();
    this.elegir.emit(id);
  }
}
