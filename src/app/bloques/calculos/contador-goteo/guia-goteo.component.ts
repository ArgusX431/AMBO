import { Component, DestroyRef, OnInit, computed, effect, inject, input, signal } from '@angular/core';
import { IonButton, IonInput, IonItem, IonLabel, IonList, IonToggle } from '@ionic/angular';
import { leerGoteoGuia, limitarGoteoGuia, segundosEntreGotas } from '../../../core/calculos/contador-goteo';
import { MetronomoSonidoService } from '../../../core/servicios/metronomo-sonido.service';
import { VibracionService } from '../../../core/servicios/vibracion.service';
import { valorDe } from '../../../core/utilidades/campos';
import { formatearNumero } from '../../../core/utilidades/numeros';

/**
 * Guía de goteo (AMBO-329): marca un pulso por cada gota que debería caer,
 * para regular la ruedita del suero hasta que coincidan.
 * Tiene su propio metrónomo, separado del de RCP.
 */
@Component({
  selector: 'app-guia-goteo',
  templateUrl: './guia-goteo.component.html',
  styleUrls: ['../calculadora.scss', './contador-goteo.page.scss'],
  imports: [IonList, IonItem, IonInput, IonLabel, IonToggle, IonButton],
  providers: [MetronomoSonidoService],
})
export class GuiaGoteoComponent implements OnInit {
  protected readonly metronomo = inject(MetronomoSonidoService);
  private readonly vibracion = inject(VibracionService);

  /** Gotas/min con las que arranca (desde el contador o la calculadora). */
  readonly gotasIniciales = input('');

  readonly gotas = signal('');
  readonly conSonido = signal(true);
  readonly conVibracion = signal(true);

  protected readonly lectura = computed(() => leerGoteoGuia(this.gotas()));
  /** Gotas válidas para iniciar, o null. */
  protected readonly gotasValidas = computed(() => {
    const l = this.lectura();
    return 'gotas' in l ? l : null;
  });
  protected readonly error = computed(() => {
    const l = this.lectura();
    return this.gotas() !== '' && 'error' in l ? l.error : null;
  });
  protected readonly intervalo = computed(() => {
    const l = this.lectura();
    return 'gotas' in l ? formatearNumero(segundosEntreGotas(l.gotas), 2) : null;
  });
  protected readonly valorDe = valorDe;

  constructor() {
    this.metronomo.usarLimites(limitarGoteoGuia);
    inject(DestroyRef).onDestroy(() => this.metronomo.detener());
    // En cada gota: vibración corta, si está activada.
    effect(() => {
      const latido = this.metronomo.latido();
      if (latido >= 0 && this.metronomo.funcionando()) this.alLatir();
    });
  }

  ngOnInit(): void {
    this.gotas.set(this.gotasIniciales());
  }

  alLatir(): void {
    if (this.conVibracion()) this.vibracion.vibrar(40);
  }

  cambiarGotas(evento: Event): void {
    this.gotas.set(valorDe(evento));
    const l = this.lectura();
    if (this.metronomo.funcionando() && 'gotas' in l) this.metronomo.cambiarBpm(l.gotas);
  }

  alternar(): void {
    if (this.metronomo.funcionando()) {
      this.metronomo.detener();
      return;
    }
    const l = this.lectura();
    if (!('gotas' in l)) return;
    this.metronomo.cambiarBpm(l.gotas);
    this.metronomo.iniciar(() => (this.conSonido() ? 'normal' : 'silencio'));
  }

  alternarSonido(evento: Event): void {
    this.conSonido.set(Boolean((evento as CustomEvent<{ checked?: boolean }>).detail?.checked));
  }

  alternarVibracion(evento: Event): void {
    this.conVibracion.set(Boolean((evento as CustomEvent<{ checked?: boolean }>).detail?.checked));
  }
}
