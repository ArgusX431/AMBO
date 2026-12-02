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
import { calcularMlHora } from '../../../core/calculos/goteo';
import { valorDe } from '../../../core/utilidades/campos';
import { FormulaPasosComponent } from '../../../shared/formula-pasos/formula-pasos.component';

/** Calculadora de ml/h (AMBO-46). */
@Component({
  selector: 'app-ml-h',
  templateUrl: './ml-h.page.html',
  styleUrls: ['../calculadora.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonItem, IonInput, FormulaPasosComponent],
})
export class MlHPage {
  readonly volumen = signal('');
  readonly horas = signal('');

  protected readonly calculo = computed(() => calcularMlHora(this.volumen(), this.horas()));
  protected readonly algoEscrito = computed(() => this.volumen() !== '' || this.horas() !== '');
  protected readonly valorDe = valorDe;

  /** Error de un campo, solo si ya se escribió algo en él. */
  protected error(campo: 'volumen' | 'horas'): string | null {
    const calculo = this.calculo();
    if (calculo.ok || this[campo]() === '') return null;
    return calculo.errores[campo] ?? null;
  }
}
