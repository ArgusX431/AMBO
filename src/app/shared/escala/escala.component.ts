import { Component, computed, input, signal } from '@angular/core';
import {
  IonButton,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonRadio,
  IonRadioGroup,
} from '@ionic/angular';
import { Escala } from '../../core/modelos/escala.model';
import { RespuestasEscala, calcularPuntaje } from '../../core/utilidades/puntaje-escala';
import { AvisoComponent } from '../aviso/aviso.component';

/**
 * Dibuja cualquier escala a partir de su JSON: un grupo de opciones por ítem,
 * el puntaje que se va sumando y la interpretación cuando está completa.
 */
@Component({
  selector: 'app-escala',
  templateUrl: './escala.component.html',
  styleUrls: ['./escala.component.scss'],
  imports: [AvisoComponent, IonList, IonListHeader, IonItem, IonLabel, IonRadioGroup, IonRadio, IonButton],
})
export class EscalaComponent {
  readonly escala = input.required<Escala>();

  protected readonly respuestas = signal<RespuestasEscala>({});
  protected readonly resultado = computed(() => calcularPuntaje(this.escala(), this.respuestas()));
  /** Subtotales de los ítems que tienen abreviatura y ya están respondidos, ej. "O4 V5 M6". */
  protected readonly subtotales = computed(() => {
    const respuestas = this.respuestas();
    return this.escala()
      .items.filter((item) => item.abreviatura && respuestas[item.id] !== undefined)
      .map((item) => `${item.abreviatura}${item.opciones[respuestas[item.id]].puntos}`)
      .join(' ');
  });

  elegir(itemId: string, evento: Event): void {
    const valor = (evento as CustomEvent<{ value?: unknown }>).detail.value;
    if (typeof valor === 'number') {
      this.respuestas.set({ ...this.respuestas(), [itemId]: valor });
    }
  }

  protected reiniciar(): void {
    this.respuestas.set({});
  }
}
