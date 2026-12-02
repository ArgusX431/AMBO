import { Component, computed, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonList,
  IonListHeader,
  IonLabel,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { UNIDADES_DOSIS, UnidadDosis, calcularMlAdministrar } from '../../../core/calculos/dosis';
import { valorDe } from '../../../core/utilidades/campos';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import { FormulaPasosComponent } from '../../../shared/formula-pasos/formula-pasos.component';

type Campo = 'dosis' | 'cantidad' | 'volumen';

/** ml a administrar según la orden médica (AMBO-50). La dosis la escribe el usuario: la app no sugiere dosis. */
@Component({
  selector: 'app-ml-administrar',
  templateUrl: './ml-administrar.page.html',
  styleUrls: ['../calculadora.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonListHeader, IonLabel,
    IonItem, IonInput, IonSelect, IonSelectOption, AvisoComponent, FormulaPasosComponent,
  ],
})
export class MlAdministrarPage {
  readonly dosis = signal('');
  readonly unidadDosis = signal<UnidadDosis>('mg');
  readonly cantidad = signal('');
  readonly unidadCantidad = signal<UnidadDosis>('mg');
  readonly volumen = signal('');

  protected readonly unidades = UNIDADES_DOSIS;
  protected readonly calculo = computed(() =>
    calcularMlAdministrar(this.dosis(), this.unidadDosis(), this.cantidad(), this.unidadCantidad(), this.volumen()),
  );
  protected readonly algoEscrito = computed(() => this.dosis() !== '' || this.cantidad() !== '' || this.volumen() !== '');
  protected readonly valorDe = valorDe;

  elegirUnidad(cual: 'dosis' | 'cantidad', evento: Event): void {
    const unidad = valorDe(evento) as UnidadDosis;
    if (!UNIDADES_DOSIS.includes(unidad)) return;
    (cual === 'dosis' ? this.unidadDosis : this.unidadCantidad).set(unidad);
  }

  protected error(campo: Campo | 'unidad'): string | null {
    const calculo = this.calculo();
    if (calculo.ok || (campo !== 'unidad' && this[campo]() === '')) return null;
    return calculo.errores[campo] ?? null;
  }
}
