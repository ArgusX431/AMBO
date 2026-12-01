import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

/** Claro, noche o automático (sigue la configuración del celular). */
export type Tema = 'claro' | 'noche' | 'automatico';

const CLAVE_GUARDADO = 'ambo.tema';
const CLASE_OSCURA = 'ion-palette-dark';

/**
 * Maneja el tema de toda la app. Ionic aplica la paleta oscura cuando el <html>
 * tiene la clase "ion-palette-dark" (dark.class.css en global.scss).
 */
@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly documento = inject(DOCUMENT);
  private readonly ventana = this.documento.defaultView;
  private readonly sistemaOscuro = this.ventana?.matchMedia?.('(prefers-color-scheme: dark)') ?? null;

  /** El tema elegido por el usuario. */
  readonly tema = signal<Tema>(this.leerGuardado());
  /** Si en este momento se está mostrando la paleta oscura. */
  readonly oscuro = signal(false);

  constructor() {
    // En "automático", si el celular cambia de claro a oscuro, la app lo sigue.
    this.sistemaOscuro?.addEventListener?.('change', () => this.aplicar());
    this.aplicar();
  }

  cambiar(tema: Tema): void {
    this.tema.set(tema);
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, tema);
    } catch {
      // Si el almacenamiento no está disponible, el tema vale solo para esta sesión.
    }
    this.aplicar();
  }

  private aplicar(): void {
    const tema = this.tema();
    const oscuro = tema === 'noche' || (tema === 'automatico' && !!this.sistemaOscuro?.matches);
    this.oscuro.set(oscuro);
    this.documento.documentElement.classList.toggle(CLASE_OSCURA, oscuro);
  }

  private leerGuardado(): Tema {
    try {
      const guardado = this.ventana?.localStorage.getItem(CLAVE_GUARDADO);
      if (guardado === 'claro' || guardado === 'noche' || guardado === 'automatico') {
        return guardado;
      }
    } catch {
      // Sin almacenamiento: se usa el valor por defecto.
    }
    return 'automatico';
  }
}
