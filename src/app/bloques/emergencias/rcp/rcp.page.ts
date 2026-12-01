import { Component, computed, signal } from '@angular/core';
import {
  IonBackButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';
import {
  ETIQUETA_PACIENTE,
  ETIQUETA_REANIMADORES,
  FUENTE_RCP,
  PacienteRcp,
  ReanimadoresRcp,
  pautaRcp,
} from '../../../core/modelos/rcp';

/** Selector de escenario de RCP: paciente + cantidad de reanimadores, en dos toques como máximo. */
@Component({
  selector: 'app-rcp',
  templateUrl: './rcp.page.html',
  styleUrls: ['./rcp.page.scss'],
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonBackButton,
    IonTitle,
    IonContent,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    AvisoComponent,
  ],
})
export class RcpPage {
  protected readonly paciente = signal<PacienteRcp>('adulto');
  protected readonly reanimadores = signal<ReanimadoresRcp>(1);

  protected readonly pauta = computed(() => pautaRcp(this.paciente(), this.reanimadores()));
  protected readonly escenario = computed(
    () => `${ETIQUETA_PACIENTE[this.paciente()]} · ${ETIQUETA_REANIMADORES[this.reanimadores()]}`,
  );
  protected readonly fuente = FUENTE_RCP;

  elegirPaciente(evento: Event): void {
    const valor = (evento as CustomEvent).detail?.value;
    if (valor === 'adulto' || valor === 'pediatrico') this.paciente.set(valor);
  }

  elegirReanimadores(evento: Event): void {
    const valor = Number((evento as CustomEvent).detail?.value);
    if (valor === 1 || valor === 2) this.reanimadores.set(valor);
  }
}
