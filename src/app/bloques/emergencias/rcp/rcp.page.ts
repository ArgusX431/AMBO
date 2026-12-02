import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonRange,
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
import { BPM_MAX, BPM_MIN } from '../../../core/rcp/metronomo';
import { MetronomoSonidoService } from '../../../core/servicios/metronomo-sonido.service';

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
    IonButton,
    IonRange,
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

  /** Metrónomo de compresiones (AMBO-85). */
  protected readonly metronomo = inject(MetronomoSonidoService);
  protected readonly bpmMin = BPM_MIN;
  protected readonly bpmMax = BPM_MAX;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.metronomo.detener());
  }

  alternarMetronomo(): void {
    if (this.metronomo.funcionando()) this.metronomo.detener();
    else this.metronomo.iniciar();
  }

  cambiarRitmo(evento: Event): void {
    const valor = Number((evento as CustomEvent<{ value?: unknown }>).detail?.value);
    if (Number.isFinite(valor)) this.metronomo.cambiarBpm(valor);
  }

  elegirPaciente(evento: Event): void {
    const valor = (evento as CustomEvent).detail?.value;
    if (valor === 'adulto' || valor === 'pediatrico') this.paciente.set(valor);
  }

  elegirReanimadores(evento: Event): void {
    const valor = Number((evento as CustomEvent).detail?.value);
    if (valor === 1 || valor === 2) this.reanimadores.set(valor);
  }
}
