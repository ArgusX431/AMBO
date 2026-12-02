import { Component, computed, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { calcularMicrogotasMin } from '../../../core/calculos/goteo';
import { valorDe } from '../../../core/utilidades/campos';
import { FormulaPasosComponent } from '../../../shared/formula-pasos/formula-pasos.component';

type Campo = 'volumen' | 'horas';

/** Calculadora de microgotas/min (AMBO-48). */
@Component({
  selector: 'app-microgotas-min',
  templateUrl: './microgotas-min.page.html',
  styleUrls: ['../calculadora.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonItem, IonInput,
    FormulaPasosComponent,
  ],
})
export class MicrogotasMinPage {
  readonly volumen = signal('');
  readonly horas = signal('');
  protected readonly calculo = computed(() => calcularMicrogotasMin(this.volumen(), this.horas()));
  protected readonly algoEscrito = computed(() => this.volumen() !== '' || this.horas() !== '');
  protected readonly valorDe = valorDe;

  protected error(campo: Campo): string | null {
    const calculo = this.calculo();
    if (calculo.ok || this[campo]() === '') return null;
    return calculo.errores[campo] ?? null;
  }
}
