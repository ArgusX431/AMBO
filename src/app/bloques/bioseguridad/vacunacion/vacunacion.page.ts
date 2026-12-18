import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButtons,
  IonChip,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonNote,
  IonRouterLink,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { CALENDARIO_VACUNACION } from './calendario';

/** Calendario de vacunación por edad y grupo, con fecha y enlace oficial (AMBO-234/235). */
@Component({
  selector: 'app-vacunacion',
  templateUrl: './vacunacion.page.html',
  styleUrls: ['./vacunacion.page.scss'],
  imports: [
    RouterLink,
    IonRouterLink,
    IonBackButton,
    IonButtons,
    IonChip,
    IonContent,
    IonHeader,
    IonItem,
    IonLabel,
    IonList,
    IonListHeader,
    IonNote,
    IonTitle,
    IonToolbar,
  ],
})
export class VacunacionPage {
  protected readonly calendario = CALENDARIO_VACUNACION;
  readonly grupoElegido = signal<string | null>(null);
  readonly grupos = computed(() => {
    const id = this.grupoElegido();
    return id ? this.calendario.grupos.filter((g) => g.id === id) : this.calendario.grupos;
  });

  elegir(id: string | null): void {
    this.grupoElegido.set(this.grupoElegido() === id ? null : id);
  }
}
