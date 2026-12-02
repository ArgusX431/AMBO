import { Component, computed, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSegment,
  IonSegmentButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { GRUPOS, GrupoUnidad, UNIDADES, convertir } from '../../../core/calculos/conversion';
import { valorDe } from '../../../core/utilidades/campos';
import { FormulaPasosComponent } from '../../../shared/formula-pasos/formula-pasos.component';

/** Primera y segunda unidad que se proponen al elegir cada grupo. */
const POR_DEFECTO: Record<GrupoUnidad, [string, string]> = {
  masa: ['g', 'mg'],
  volumen: ['l', 'ml'],
  tiempo: ['h', 'min'],
};

/** Conversión de unidades (AMBO-49). */
@Component({
  selector: 'app-conversion',
  templateUrl: './conversion.page.html',
  styleUrls: ['../calculadora.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonList, IonItem, IonInput,
    IonSegment, IonSegmentButton, IonLabel, IonSelect, IonSelectOption, FormulaPasosComponent,
  ],
})
export class ConversionPage {
  readonly grupo = signal<GrupoUnidad>('masa');
  readonly valor = signal('');
  readonly desde = signal('g');
  readonly hacia = signal('mg');

  protected readonly grupos = Object.entries(GRUPOS) as [GrupoUnidad, string][];
  protected readonly unidades = computed(() => UNIDADES.filter((u) => u.grupo === this.grupo()));
  protected readonly calculo = computed(() => convertir(this.valor(), this.desde(), this.hacia()));
  protected readonly valorDe = valorDe;

  elegirGrupo(evento: Event): void {
    const grupo = valorDe(evento) as GrupoUnidad;
    if (!(grupo in GRUPOS)) return;
    this.grupo.set(grupo);
    this.desde.set(POR_DEFECTO[grupo][0]);
    this.hacia.set(POR_DEFECTO[grupo][1]);
  }

  /** Da vuelta la conversión (ej.: de mg a g). */
  invertir(): void {
    const desde = this.desde();
    this.desde.set(this.hacia());
    this.hacia.set(desde);
  }

  protected error(campo: 'valor' | 'unidad'): string | null {
    const calculo = this.calculo();
    if (calculo.ok || (campo === 'valor' && this.valor() === '')) return null;
    return calculo.errores[campo] ?? null;
  }
}
