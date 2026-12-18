import { Component, computed, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonFooter,
  IonHeader,
  IonNote,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AvisoComponent } from '../../../../shared/aviso/aviso.component';
import { TrazadoEcgComponent } from '../../../../shared/trazado-ecg/trazado-ecg.component';
import { CASOS_ECG } from '../../../../core/modelos/ecg-casos';
import { RITMOS_ECG, RitmoEcg, fuenteDe } from '../../../../core/modelos/ecg';

const ritmoPorId = (id: string): RitmoEcg => RITMOS_ECG.find((r) => r.id === id)!;

/** Casos ficticios de práctica: trazado, opción múltiple y explicación al responder (AMBO-293). */
@Component({
  selector: 'app-casos-ecg',
  templateUrl: './casos-ecg.page.html',
  styleUrls: ['./casos-ecg.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonFooter, IonButton, IonNote, AvisoComponent, TrazadoEcgComponent],
})
export class CasosEcgPage {
  protected readonly casos = CASOS_ECG;
  protected readonly fuenteDe = fuenteDe;
  protected readonly indice = signal(0);
  protected readonly elegida = signal<string | null>(null);
  protected readonly aciertos = signal(0);
  protected readonly terminado = signal(false);

  protected readonly caso = computed(() => this.casos[this.indice()]);
  protected readonly ritmo = computed(() => ritmoPorId(this.caso().ritmo));
  protected readonly opciones = computed(() => this.caso().opciones.map(ritmoPorId));
  protected readonly respondido = computed(() => this.elegida() !== null);
  protected readonly acerto = computed(() => this.elegida() === this.caso().ritmo);
  protected readonly esUltimo = computed(() => this.indice() === this.casos.length - 1);

  protected responder(id: string): void {
    if (this.respondido()) return;
    this.elegida.set(id);
    if (id === this.caso().ritmo) this.aciertos.update((n) => n + 1);
  }

  protected siguiente(): void {
    if (this.esUltimo()) {
      this.terminado.set(true);
      return;
    }
    this.indice.update((i) => i + 1);
    this.elegida.set(null);
  }

  protected reiniciar(): void {
    this.indice.set(0);
    this.elegida.set(null);
    this.aciertos.set(0);
    this.terminado.set(false);
  }

  protected claseOpcion(id: string): string {
    if (!this.respondido()) return '';
    if (id === this.caso().ritmo) return 'correcta';
    return id === this.elegida() ? 'incorrecta' : '';
  }
}
