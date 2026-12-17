import { Component, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { EscalaCorreccionService, FilaEscala } from '../../../core/servicios/escala-correccion.service';
import { valorDe } from '../../../core/utilidades/campos';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';

export const AVISO_ESCALA =
  'Cargá solo la escala que indicó el médico de tu servicio. Ambo no propone dosis ni valores: muestra lo que vos cargaste.';

type Campo = keyof FilaEscala;

/** Escala de corrección de insulina cargada por el usuario (AMBO-125). */
@Component({
  selector: 'app-escala-correccion',
  templateUrl: './escala-correccion.page.html',
  styleUrls: ['./escala-correccion.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonButton, IonInput, AvisoComponent],
})
export class EscalaCorreccionPage {
  protected readonly escala = inject(EscalaCorreccionService);
  protected readonly aviso = AVISO_ESCALA;

  /** Lo que se está editando; arranca con lo guardado. */
  readonly borrador = signal<FilaEscala[]>(this.copiaGuardada());
  readonly errores = signal<string[]>([]);
  readonly guardado = signal(false);

  agregarFila(): void {
    this.borrador.set([...this.borrador(), { desde: null, hasta: null, unidades: null }]);
    this.guardado.set(false);
  }

  quitarFila(indice: number): void {
    this.borrador.set(this.borrador().filter((_, i) => i !== indice));
    this.guardado.set(false);
  }

  cambiar(indice: number, campo: Campo, valor: string): void {
    const numero = valor.trim() === '' ? null : Number(valor.replace(',', '.'));
    this.borrador.set(this.borrador().map((f, i) => (i === indice ? { ...f, [campo]: Number.isFinite(numero) ? numero : null } : f)));
    this.guardado.set(false);
  }

  alCambiar(indice: number, campo: Campo, evento: Event): void {
    this.cambiar(indice, campo, valorDe(evento));
  }

  guardar(): void {
    const errores = this.escala.guardar(this.borrador());
    this.errores.set(errores);
    this.guardado.set(errores.length === 0);
  }

  borrarTodo(): void {
    this.escala.borrar();
    this.borrador.set([]);
    this.errores.set([]);
    this.guardado.set(false);
  }

  private copiaGuardada(): FilaEscala[] {
    return this.escala.filas().map((f) => ({ ...f }));
  }
}
