import { AfterViewInit, Component, ElementRef, output, viewChild } from '@angular/core';

/**
 * Aviso de primer uso (AMBO-99). Tapa toda la app hasta que se acepta:
 * no tiene botón de cerrar ni se puede saltear.
 */
@Component({
  selector: 'app-aviso-inicial',
  templateUrl: './aviso-inicial.component.html',
  styleUrls: ['./aviso-inicial.component.scss'],
})
export class AvisoInicialComponent implements AfterViewInit {
  readonly aceptar = output<void>();

  private readonly boton = viewChild.required<ElementRef<HTMLButtonElement>>('boton');

  /** El foco va al aviso, para que el lector de pantalla lo lea primero. */
  ngAfterViewInit(): void {
    this.boton().nativeElement.focus();
  }
}
