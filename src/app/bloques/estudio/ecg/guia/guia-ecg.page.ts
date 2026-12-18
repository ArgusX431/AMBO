import { Component, computed, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonNote,
  IonProgressBar,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AvisoComponent } from '../../../../shared/aviso/aviso.component';
import { TrazadoEcgComponent } from '../../../../shared/trazado-ecg/trazado-ecg.component';
import { FUENTE_GUIA_ECG, PASOS_GUIA_ECG } from '../../../../core/modelos/ecg-guia';
import { RITMOS_ECG } from '../../../../core/modelos/ecg';

/** Guía educativa para leer una tira de ritmo, paso a paso, con un ejemplo dibujado en cada paso (AMBO-292). */
@Component({
  selector: 'app-guia-ecg',
  templateUrl: './guia-ecg.page.html',
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonFooter,
    IonButton,
    IonNote,
    IonProgressBar,
    AvisoComponent,
    TrazadoEcgComponent,
  ],
})
export class GuiaEcgPage {
  protected readonly pasos = PASOS_GUIA_ECG;
  protected readonly fuente = FUENTE_GUIA_ECG;
  protected readonly indice = signal(0);
  protected readonly paso = computed(() => this.pasos[this.indice()]);
  protected readonly ejemplo = computed(() => RITMOS_ECG.find((r) => r.id === this.paso().ejemplo)!);
  protected readonly progreso = computed(() => (this.indice() + 1) / this.pasos.length);
  protected readonly esPrimero = computed(() => this.indice() === 0);
  protected readonly esUltimo = computed(() => this.indice() === this.pasos.length - 1);

  protected anterior(): void {
    if (!this.esPrimero()) this.indice.update((i) => i - 1);
  }

  protected siguiente(): void {
    if (!this.esUltimo()) this.indice.update((i) => i + 1);
  }
}
