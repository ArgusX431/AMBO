import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLAVE_GUARDADO = 'ambo.aviso-aceptado';

/**
 * Versión del aviso de primer uso. Si se cambia el texto de forma importante,
 * se sube este número y la app vuelve a pedir que se acepte.
 */
export const VERSION_AVISO = 1;

/** Recuerda si ya se aceptó el aviso de primer uso (y qué versión). */
@Injectable({ providedIn: 'root' })
export class AvisoInicialService {
  private readonly ventana = inject(DOCUMENT).defaultView;

  readonly aceptado = signal(this.leerVersion() >= VERSION_AVISO);

  aceptar(): void {
    this.aceptado.set(true);
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, String(VERSION_AVISO));
    } catch {
      // Sin almacenamiento: se vuelve a pedir la próxima vez que se abra la app.
    }
  }

  private leerVersion(): number {
    try {
      const guardado = Number(this.ventana?.localStorage.getItem(CLAVE_GUARDADO));
      return Number.isFinite(guardado) ? guardado : 0;
    } catch {
      return 0;
    }
  }
}
