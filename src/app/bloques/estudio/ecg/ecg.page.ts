import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonBadge,
  IonButtons,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonChip,
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import { TrazadoEcgComponent } from '../../../shared/trazado-ecg/trazado-ecg.component';
import { FUENTE_ECG, GRUPOS_RITMO, GrupoRitmo, RITMOS_ECG, fuenteDe } from '../../../core/modelos/ecg';

/** ECG: biblioteca de ritmos con trazado ilustrado y descripción (AMBO-290). Sin interpretación automática. */
@Component({
  selector: 'app-ecg',
  templateUrl: './ecg.page.html',
  imports: [
    RouterLink,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonChip,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardSubtitle,
    IonCardContent,
    IonBadge,
    AvisoComponent,
    TrazadoEcgComponent,
  ],
})
export class EcgPage {
  protected readonly grupos = GRUPOS_RITMO;
  protected readonly fuente = FUENTE_ECG;
  protected readonly fuenteDe = fuenteDe;
  protected readonly grupo = signal<GrupoRitmo | null>(null);
  protected readonly ritmos = computed(() => {
    const g = this.grupo();
    return g ? RITMOS_ECG.filter((r) => r.grupo === g) : RITMOS_ECG;
  });

  protected elegir(g: GrupoRitmo | null): void {
    this.grupo.set(g);
  }
}
