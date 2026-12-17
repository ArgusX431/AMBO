import { Component, computed, inject, signal } from '@angular/core';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonRange,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { ANCHO_TARJETA_MM, CalibracionPantallaService } from '../../../core/servicios/calibracion-pantalla.service';
import { AvisoComponent } from '../../../shared/aviso/aviso.component';

/** Regla de pupilas en milímetros, calibrada con una tarjeta (AMBO-146). */
@Component({
  selector: 'app-pupilas',
  templateUrl: './pupilas.page.html',
  styleUrls: ['./pupilas.page.scss'],
  imports: [IonHeader, IonToolbar, IonButtons, IonBackButton, IonTitle, IonContent, IonButton, IonRange, AvisoComponent],
})
export class PupilasPage {
  protected readonly calibracion = inject(CalibracionPantallaService);

  /** Tamaños de referencia, en mm. */
  protected readonly tamanos = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  protected readonly anchoTarjetaMm = ANCHO_TARJETA_MM;

  /** Si se está mostrando el paso de calibración. */
  readonly calibrando = signal(false);
  /** Ancho del rectángulo de la tarjeta mientras se ajusta, en px. */
  readonly anchoTarjetaPx = signal(Math.round(ANCHO_TARJETA_MM * this.calibracion.pxPorMm()));

  protected readonly diametros = computed(() => this.tamanos.map((mm) => ({ mm, px: mm * this.calibracion.pxPorMm() })));

  empezarCalibracion(): void {
    this.anchoTarjetaPx.set(Math.round(ANCHO_TARJETA_MM * this.calibracion.pxPorMm()));
    this.calibrando.set(true);
  }

  ajustar(evento: Event): void {
    const valor = Number((evento as CustomEvent<{ value: number }>).detail?.value);
    if (Number.isFinite(valor)) this.anchoTarjetaPx.set(valor);
  }

  guardar(): void {
    this.calibracion.calibrar(this.anchoTarjetaPx());
    this.calibrando.set(false);
  }

  cancelar(): void {
    this.calibrando.set(false);
  }
}
