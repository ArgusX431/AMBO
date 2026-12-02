import { Component, OnInit, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonRouterLink,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { calcularGotasMin } from '../../../core/calculos/goteo';
import { valorDe } from '../../../core/utilidades/campos';
import { FormulaPasosComponent } from '../../../shared/formula-pasos/formula-pasos.component';

type Campo = 'volumen' | 'horas' | 'factor';

/** Calculadora de gotas/min con macrogotero (AMBO-47). */
@Component({
  selector: 'app-gotas-min',
  templateUrl: './gotas-min.page.html',
  styleUrls: ['../calculadora.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonItem, IonInput,
    IonSegment, IonSegmentButton, IonLabel, FormulaPasosComponent, IonButton, RouterLink, IonRouterLink,
  ],
})
export class GotasMinPage implements OnInit {
  /** Desde una ficha de solución (?volumen=500&solucion=...). */
  readonly volumenInicial = input<string | undefined>(undefined, { alias: 'volumen' });
  readonly solucion = input<string | undefined>(undefined);

  readonly volumen = signal('');
  readonly horas = signal('');
  /** Macrogotero habitual: 20 gotas/ml. */
  readonly factor = signal('20');

  protected readonly factoresHabituales = ['10', '15', '20'];
  protected readonly calculo = computed(() => calcularGotasMin(this.volumen(), this.horas(), this.factor()));
  protected readonly algoEscrito = computed(() => this.volumen() !== '' || this.horas() !== '');
  protected readonly valorDe = valorDe;

  protected error(campo: Campo): string | null {
    const calculo = this.calculo();
    if (calculo.ok || this[campo]() === '') return null;
    return calculo.errores[campo] ?? null;
  }

  ngOnInit(): void {
    const volumen = this.volumenInicial();
    if (volumen) this.volumen.set(volumen);
  }
}
