import { Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLAVE_GUARDADO = 'ambo.calibracion-pantalla';

/** Ancho de una tarjeta de crédito o débito, o del DNI tarjeta (norma ISO/IEC 7810 ID-1). */
export const ANCHO_TARJETA_MM = 85.6;

/** Lo que usa el navegador cuando no se calibró: 96 px por pulgada CSS. */
export const PX_POR_MM_SIN_CALIBRAR = 96 / 25.4;

/** Convierte el ancho en píxeles de la tarjeta dibujada en píxeles por milímetro. */
export function pxPorMmDesdeTarjeta(anchoTarjetaPx: number): number {
  return anchoTarjetaPx / ANCHO_TARJETA_MM;
}

/**
 * Calibración de la pantalla para dibujar cosas a tamaño real (AMBO-146).
 * El usuario ajusta un rectángulo al ancho de una tarjeta y se guarda en el teléfono cuántos píxeles hay por milímetro.
 */
@Injectable({ providedIn: 'root' })
export class CalibracionPantallaService {
  private readonly ventana = inject(DOCUMENT).defaultView;
  private readonly guardado = signal<number | null>(this.leer());

  readonly calibrada = computed(() => this.guardado() !== null);
  readonly pxPorMm = computed(() => this.guardado() ?? PX_POR_MM_SIN_CALIBRAR);

  calibrar(anchoTarjetaPx: number): void {
    const valor = pxPorMmDesdeTarjeta(anchoTarjetaPx);
    if (!Number.isFinite(valor) || valor <= 0) return;
    this.guardado.set(valor);
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, String(valor));
    } catch {
      // Sin almacenamiento: vale solo para esta sesión.
    }
  }

  restablecer(): void {
    this.guardado.set(null);
    try {
      this.ventana?.localStorage.removeItem(CLAVE_GUARDADO);
    } catch {
      // Nada que borrar.
    }
  }

  private leer(): number | null {
    try {
      const valor = Number(this.ventana?.localStorage.getItem(CLAVE_GUARDADO));
      return Number.isFinite(valor) && valor > 0 ? valor : null;
    } catch {
      return null;
    }
  }
}
