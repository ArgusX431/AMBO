import { Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLAVE_GUARDADO = 'ambo.estudio';

interface Guardado {
  sabidas: string[];
  /** Última respuesta a cada pregunta: true si fue correcta. */
  respuestas: Record<string, boolean>;
}

/** Guarda en el teléfono el progreso de estudio: flashcards sabidas y la última respuesta a cada pregunta. */
@Injectable({ providedIn: 'root' })
export class ProgresoEstudioService {
  private readonly ventana = inject(DOCUMENT).defaultView;
  private readonly estado = signal<Guardado>(this.leer());

  readonly sabidas = computed(() => new Set(this.estado().sabidas));
  readonly respuestas = computed(() => this.estado().respuestas);

  /** Registra si la última respuesta a una pregunta fue correcta. */
  registrarRespuesta(id: string, correcta: boolean): void {
    this.estado.set({ ...this.estado(), respuestas: { ...this.estado().respuestas, [id]: correcta } });
    this.guardar();
  }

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

  /** Borra todo el progreso de estudio. */
  reiniciar(): void {
    this.estado.set({ sabidas: [], respuestas: {} });
    this.guardar();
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
      const respuestas: Record<string, boolean> = {};
      if (g?.respuestas && typeof g.respuestas === 'object') {
        for (const [k, v] of Object.entries(g.respuestas)) if (typeof v === 'boolean') respuestas[k] = v;
      }
      return { sabidas, respuestas };
    } catch {
      return { sabidas: [], respuestas: {} };
    }
  }
}
