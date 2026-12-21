import { Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLAVE_GUARDADO = 'ambo.estudio';

interface Guardado {
  sabidas: string[];
}

/** Guarda en el teléfono el progreso de estudio: por ahora, qué flashcards se marcaron como sabidas. */
@Injectable({ providedIn: 'root' })
export class ProgresoEstudioService {
  private readonly ventana = inject(DOCUMENT).defaultView;
  private readonly estado = signal<Guardado>(this.leer());

  readonly sabidas = computed(() => new Set(this.estado().sabidas));

  esSabida(id: string): boolean {
    return this.sabidas().has(id);
  }

  /** Marca o desmarca una tarjeta como sabida. Devuelve true si quedó sabida. */
  alternarSabida(id: string): boolean {
    const queda = !this.esSabida(id);
    const sabidas = queda ? [...this.estado().sabidas, id] : this.estado().sabidas.filter((s) => s !== id);
    this.estado.set({ ...this.estado(), sabidas });
    this.guardar();
    return queda;
  }

  private guardar(): void {
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(this.estado()));
    } catch {
      // Sin almacenamiento: el progreso vale solo para esta sesión.
    }
  }

  private leer(): Guardado {
    try {
      const g = JSON.parse(this.ventana?.localStorage.getItem(CLAVE_GUARDADO) ?? '{}');
      const sabidas = Array.isArray(g?.sabidas) ? g.sabidas.filter((s: unknown): s is string => typeof s === 'string') : [];
      return { sabidas };
    } catch {
      return { sabidas: [] };
    }
  }
}
