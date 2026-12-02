import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Vencimiento } from '../calculos/vencimientos';

const CLAVE_GUARDADO = 'ambo.vencimientos';

/**
 * Fechas de vencimiento cargadas en cada lista de control (por ejemplo, el carro de paro).
 * Se guardan en el teléfono. No son datos de pacientes.
 */
@Injectable({ providedIn: 'root' })
export class VencimientosService {
  private readonly ventana = inject(DOCUMENT).defaultView;
  readonly porLista = signal<Record<string, Vencimiento[]>>(this.leerGuardado());

  de(lista: string): Vencimiento[] {
    return this.porLista()[lista] ?? [];
  }

  /** Agrega un vencimiento. Devuelve un mensaje de error o null. */
  agregar(lista: string, nombre: string, fecha: string): string | null {
    const limpio = nombre.trim();
    if (!limpio) return 'Escribí qué vence.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return 'Elegí la fecha de vencimiento.';
    const actuales = this.de(lista);
    const id = actuales.reduce((max, v) => Math.max(max, v.id), 0) + 1;
    this.porLista.set({ ...this.porLista(), [lista]: [...actuales, { id, nombre: limpio, fecha }] });
    this.guardar();
    return null;
  }

  borrar(lista: string, id: number): void {
    this.porLista.set({ ...this.porLista(), [lista]: this.de(lista).filter((v) => v.id !== id) });
    this.guardar();
  }

  private guardar(): void {
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(this.porLista()));
    } catch {
      // Sin almacenamiento: valen solo para esta sesión.
    }
  }

  private leerGuardado(): Record<string, Vencimiento[]> {
    try {
      const guardado = JSON.parse(this.ventana?.localStorage.getItem(CLAVE_GUARDADO) ?? '{}');
      if (!guardado || typeof guardado !== 'object' || Array.isArray(guardado)) return {};
      const limpio: Record<string, Vencimiento[]> = {};
      for (const [lista, items] of Object.entries(guardado)) {
        if (Array.isArray(items)) {
          limpio[lista] = items.filter(
            (v): v is Vencimiento =>
              !!v && typeof v.id === 'number' && typeof v.nombre === 'string' && typeof v.fecha === 'string',
          );
        }
      }
      return limpio;
    } catch {
      return {};
    }
  }
}
