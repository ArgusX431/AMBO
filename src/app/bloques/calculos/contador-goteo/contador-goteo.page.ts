import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonSegment,
  IonSegmentButton,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import {
  MedicionGoteo,
  VENTANAS_MEDICION,
  VentanaMedicion,
  calcularGoteoMedido,
  compararGoteo,
} from '../../../core/calculos/contador-goteo';
import { leerNumero } from '../../../core/utilidades/numeros';
import { VibracionService } from '../../../core/servicios/vibracion.service';
import { valorDe } from '../../../core/utilidades/campos';
import { FormulaPasosComponent } from '../../../shared/formula-pasos/formula-pasos.component';

/** Contador de goteo con toques (AMBO-51) y comparación con el goteo indicado (AMBO-52). */
@Component({
  selector: 'app-contador-goteo',
  templateUrl: './contador-goteo.page.html',
  styleUrls: ['../calculadora.scss', './contador-goteo.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSegment, IonSegmentButton, IonLabel,
    IonButton, IonItem, IonInput, FormulaPasosComponent,
  ],
})
export class ContadorGoteoPage {
  /** Reloj en ms. Se puede reemplazar en los tests. */
  ahora: () => number = () => Date.now();

  protected readonly ventanas = VENTANAS_MEDICION;
  readonly ventana = signal<VentanaMedicion>(30);
  private medicion = new MedicionGoteo(30);
  /** Se actualiza con cada toque y cada décima de segundo, para refrescar la pantalla. */
  private readonly instante = signal(0);
  /** Cambia en cada toque, para repetir la animación. */
  protected readonly pulso = signal(false);

  protected readonly estado = computed(() => {
    this.instante();
    return this.medicion.estado(this.ahora());
  });
  protected readonly calculo = computed(() => {
    const e = this.estado();
    return e.terminada ? calcularGoteoMedido(e.toques, e.transcurrido) : null;
  });

  /** Goteo indicado, en gotas/min (opcional). */
  readonly objetivo = signal('');
  protected readonly comparacion = computed(() => {
    const calculo = this.calculo();
    const objetivo = leerNumero(this.objetivo());
    return calculo?.ok && objetivo !== null ? compararGoteo(calculo.resultado.valor, objetivo) : null;
  });
  protected readonly valorDe = valorDe;

  private readonly vibracion = inject(VibracionService);
  private temporizador: ReturnType<typeof setInterval> | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.detenerTemporizador());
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

  /** Un toque = una gota. */
  tocar(): void {
    if (!this.medicion.tocar(this.ahora())) return;
    this.alContar();
    this.pulso.set(!this.pulso());
    this.refrescar();
  }

  reiniciar(): void {
    this.detenerTemporizador();
    this.medicion.reiniciar();
    this.refrescar();
  }

  /** Cada toque vibra (si el teléfono lo permite). */
  protected alContar(): void {
    this.vibracion.vibrar(30);
  }

  refrescar(): void {
    this.instante.update((n) => n + 1);
  }

  private detenerTemporizador(): void {
    if (this.temporizador !== null) clearInterval(this.temporizador);
    this.temporizador = null;
  }
}
