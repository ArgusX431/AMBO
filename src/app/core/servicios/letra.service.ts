import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/** Tres tamaños de letra para toda la app. */
export type TamanoLetra = 'normal' | 'grande' | 'muy-grande';

const CLAVE_GUARDADO = 'ambo.letra';
const CLASES: Record<TamanoLetra, string | null> = {
  normal: null,
  grande: 'letra-grande',
  'muy-grande': 'letra-muy-grande',
};

/**
 * Maneja el tamaño de letra. Pone una clase en <html> y global.scss agranda la
 * letra base; como Ionic usa unidades rem, se agranda toda la app.
 */
@Injectable({ providedIn: 'root' })
export class LetraService {
  private readonly documento = inject(DOCUMENT);
  private readonly ventana = this.documento.defaultView;

  readonly tamano = signal<TamanoLetra>(this.leerGuardado());

  constructor() {
    this.aplicar();
  }

  cambiar(tamano: TamanoLetra): void {
    this.tamano.set(tamano);
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, tamano);
    } catch {
      // Sin almacenamiento: vale solo para esta sesión.
    }
    this.aplicar();
  }

  private aplicar(): void {
    const html = this.documento.documentElement;
    for (const clase of Object.values(CLASES)) {
      if (clase) html.classList.remove(clase);
    }
    const clase = CLASES[this.tamano()];
    if (clase) html.classList.add(clase);
  }

  private leerGuardado(): TamanoLetra {
    try {
      const guardado = this.ventana?.localStorage.getItem(CLAVE_GUARDADO);
      if (guardado === 'normal' || guardado === 'grande' || guardado === 'muy-grande') {
        return guardado;
      }
    } catch {
      // Sin almacenamiento: valor por defecto.
    }
    return 'normal';
  }
}
