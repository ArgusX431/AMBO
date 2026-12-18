import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLAVE_GUARDADO = 'ambo.checklists';

/**
 * Recuerda en el teléfono qué ítems se tildaron en cada lista de control,
 * para no perder el avance si se cierra la app a mitad del control.
 */
@Injectable({ providedIn: 'root' })
export class ProgresoChecklistService {
  private readonly ventana = inject(DOCUMENT).defaultView;

  /** Por cada lista, los ids de los ítems tildados. */
  readonly progreso = signal<Record<string, string[]>>(this.leerGuardado());

  marcados(lista: string): string[] {
    return this.progreso()[lista] ?? [];
  }

  estaMarcado(lista: string, item: string): boolean {
    return this.marcados(lista).includes(item);
  }

  alternar(lista: string, item: string): void {
    const actuales = this.marcados(lista);
    const nuevos = actuales.includes(item) ? actuales.filter((i) => i !== item) : [...actuales, item];
    this.progreso.set({ ...this.progreso(), [lista]: nuevos });
    this.guardar();
  }

  /** Destilda solo estos ítems de la lista (por ejemplo, una fase de cirugía segura, AMBO-220). */
  desmarcar(lista: string, items: readonly string[]): void {
    const quitar = new Set(items);
    this.progreso.set({ ...this.progreso(), [lista]: this.marcados(lista).filter((i) => !quitar.has(i)) });
    this.guardar();
  }

  reiniciar(lista: string): void {
    const resto = { ...this.progreso() };
    delete resto[lista];
    this.progreso.set(resto);
    this.guardar();
  }

  private guardar(): void {
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(this.progreso()));
    } catch {
      // Sin almacenamiento: el avance vale solo para esta sesión.
    }
  }

  private leerGuardado(): Record<string, string[]> {
    try {
      const guardado = JSON.parse(this.ventana?.localStorage.getItem(CLAVE_GUARDADO) ?? '{}');
      if (!guardado || typeof guardado !== 'object' || Array.isArray(guardado)) return {};
      const limpio: Record<string, string[]> = {};
      for (const [lista, items] of Object.entries(guardado)) {
        if (Array.isArray(items)) limpio[lista] = items.filter((i): i is string => typeof i === 'string');
      }
      return limpio;
    } catch {
      return {};
    }
  }
}
