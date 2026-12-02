import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/**
 * Vibración corta como respuesta a un toque. Usa la API del navegador (navigator.vibrate):
 * funciona en Chrome para Android; en iPhone y en la PC no hace nada.
 * Para la app instalada en Android se va a usar el plugin Haptics de Capacitor (AMBO-86).
 */
@Injectable({ providedIn: 'root' })
export class VibracionService {
  private readonly ventana = inject(DOCUMENT).defaultView;

  get disponible(): boolean {
    return typeof this.ventana?.navigator?.vibrate === 'function';
  }

  /** Devuelve true si el teléfono aceptó vibrar. */
  vibrar(ms = 30): boolean {
    if (!this.disponible) return false;
    try {
      return this.ventana!.navigator.vibrate(ms);
    } catch {
      return false;
    }
  }
}
