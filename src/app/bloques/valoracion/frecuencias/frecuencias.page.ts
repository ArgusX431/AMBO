import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { MedicionGoteo, VENTANAS_MEDICION, VentanaMedicion } from '../../../core/calculos/contador-goteo';
import { FRECUENCIAS, TipoFrecuencia, calcularFrecuencia } from '../../../core/calculos/contador-frecuencia';
import { VibracionService } from '../../../core/servicios/vibracion.service';
import { valorDe } from '../../../core/utilidades/campos';
import { FormulaPasosComponent } from '../../../shared/formula-pasos/formula-pasos.component';

/** Contador de frecuencia respiratoria y cardíaca con toques (AMBO-143). */
@Component({
  selector: 'app-frecuencias',
  templateUrl: './frecuencias.page.html',
  styleUrls: ['../../calculos/calculadora.scss', '../../calculos/contador-goteo/contador-goteo.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSegment, IonSegmentButton, IonLabel,
    IonButton, FormulaPasosComponent,
  ],
})
export class FrecuenciasPage {
  /** Reloj en ms. Se puede reemplazar en los tests. */
  ahora: () => number = () => Date.now();

  readonly tipo = signal<TipoFrecuencia>('respiratoria');
  readonly ventana = signal<VentanaMedicion>(30);
  protected readonly ventanas = VENTANAS_MEDICION;
  protected readonly datos = computed(() => FRECUENCIAS[this.tipo()]);

  private medicion = new MedicionGoteo(30);
  private readonly instante = signal(0);
  protected readonly pulso = signal(false);
  protected readonly estado = computed(() => {
    this.instante();
    return this.medicion.estado(this.ahora());
  });
  protected readonly calculo = computed(() => {
    const e = this.estado();
    return e.terminada ? calcularFrecuencia(e.toques, e.transcurrido, this.tipo()) : null;
  });

  private readonly vibracion = inject(VibracionService);
  private temporizador: ReturnType<typeof setInterval> | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.detenerTemporizador());
  }

  elegirTipo(evento: Event): void {
    const tipo = valorDe(evento);
    if ((tipo === 'respiratoria' || tipo === 'cardiaca') && !this.estado().midiendo) {
      this.tipo.set(tipo);
      this.reiniciar();
    }
  }

  elegirVentana(evento: Event): void {
    const ventana = Number(valorDe(evento)) as VentanaMedicion;
    if (!VENTANAS_MEDICION.includes(ventana) || this.estado().midiendo) return;
    this.ventana.set(ventana);
    this.medicion = new MedicionGoteo(ventana);
    this.refrescar();
  }

  iniciar(): void {
    this.medicion.iniciar(this.ahora());
    this.detenerTemporizador();
    this.temporizador = setInterval(() => {
      this.refrescar();
      if (this.estado().terminada) this.detenerTemporizador();
    }, 100);
    this.refrescar();
  }

  tocar(): void {
    if (!this.medicion.tocar(this.ahora())) return;
    this.vibracion.vibrar(20);
    this.pulso.set(!this.pulso());
    this.refrescar();
  }

  reiniciar(): void {
    this.detenerTemporizador();
    this.medicion.reiniciar();
    this.refrescar();
  }

  refrescar(): void {
    this.instante.update((n) => n + 1);
  }

  private detenerTemporizador(): void {
    if (this.temporizador !== null) clearInterval(this.temporizador);
    this.temporizador = null;
  }
}
