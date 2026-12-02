import { Component, DestroyRef, OnInit, computed, inject, input, signal } from '@angular/core';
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
import { GuiaGoteoComponent } from './guia-goteo.component';

/**
 * Contador de goteo. Dos modos:
 * - Medir: tocar con cada gota (AMBO-51) y comparar con el goteo indicado (AMBO-52).
 * - Guiar: la app marca el ritmo de las gotas para regular el suero (AMBO-329).
 * Acepta ?modo=guiar&gotas=21 en la URL (lo usa la calculadora de gotas/min).
 */
@Component({
  selector: 'app-contador-goteo',
  templateUrl: './contador-goteo.page.html',
  styleUrls: ['../calculadora.scss', './contador-goteo.page.scss'],
  imports: [
    IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonSegment, IonSegmentButton, IonLabel,
    IonButton, IonItem, IonInput, FormulaPasosComponent, GuiaGoteoComponent,
  ],
})
export class ContadorGoteoPage implements OnInit {
  /** Desde la URL (?modo=guiar). */
  readonly modoInicial = input<string | undefined>(undefined, { alias: 'modo' });
  /** Desde la URL (?gotas=21). */
  readonly gotasInicial = input<string | undefined>(undefined, { alias: 'gotas' });
  readonly modo = signal<'medir' | 'guiar'>('medir');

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

  ngOnInit(): void {
    const gotas = this.gotasInicial();
    if (gotas) this.objetivo.set(gotas);
    if (this.modoInicial() === 'guiar') this.modo.set('guiar');
  }

  elegirModo(evento: Event): void {
    const modo = valorDe(evento);
    if (modo !== 'medir' && modo !== 'guiar') return;
    this.reiniciar();
    this.modo.set(modo);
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
