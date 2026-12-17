import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/** Lo mínimo de la API Screen Wake Lock que usamos (no todos los navegadores la tienen). */
interface BloqueoPantalla {
  release(): Promise<void>;
  addEventListener?(tipo: 'release', fn: () => void): void;
}
interface ApiBloqueo {
  request(tipo: 'screen'): Promise<BloqueoPantalla>;
}

/**
 * Mantiene la pantalla encendida mientras haga falta (por ejemplo, durante la RCP). AMBO-87.
 * Usa la API del navegador (Screen Wake Lock). El sistema suelta el bloqueo cuando la app pasa a segundo plano:
 * al volver, se vuelve a pedir solo. Si el dispositivo no lo permite, avisa con `disponible` en false.
 */
@Injectable({ providedIn: 'root' })
export class PantallaEncendidaService {
  private readonly documento = inject(DOCUMENT);
  private bloqueo: BloqueoPantalla | null = null;
  private pedido = false;
  readonly activa = signal(false);

  constructor() {
    this.documento.addEventListener('visibilitychange', () => {
      if (this.pedido && !this.bloqueo && this.documento.visibilityState === 'visible') void this.pedir();
    });
  }

  private get api(): ApiBloqueo | undefined {
    return (this.documento.defaultView?.navigator as unknown as { wakeLock?: ApiBloqueo } | undefined)?.wakeLock;
  }

  get disponible(): boolean {
    return typeof this.api?.request === 'function';
  }

  /** Pide que la pantalla no se apague. Devuelve true si el dispositivo aceptó. */
  mantener(): Promise<boolean> {
    this.pedido = true;
    return this.pedir();
  }

  /** Deja que la pantalla se apague normalmente. */
  async liberar(): Promise<void> {
    this.pedido = false;
    const bloqueo = this.bloqueo;
    this.bloqueo = null;
    this.activa.set(false);
    try {
      await bloqueo?.release();
    } catch {
      // Si ya estaba suelto, no hay nada que hacer.
    }
  }

  private async pedir(): Promise<boolean> {
    if (!this.disponible) return false;
    try {
      const bloqueo = await this.api!.request('screen');
      if (!this.pedido) {
        await bloqueo.release();
        return false;
      }
      this.bloqueo = bloqueo;
      this.activa.set(true);
      bloqueo.addEventListener?.('release', () => {
        if (this.bloqueo !== bloqueo) return;
        this.bloqueo = null;
        this.activa.set(false);
      });
      return true;
    } catch {
      return false;
    }
  }
}
