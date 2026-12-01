import { Injectable, computed, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLAVE_GUARDADO = 'ambo.favoritos';

/**
 * Guarda en el teléfono las fichas marcadas como favoritas.
 * Cada favorito se identifica como "paquete/id" (por ejemplo, "medicacion/elec-clk").
 */
@Injectable({ providedIn: 'root' })
export class FavoritosService {
  private readonly ventana = inject(DOCUMENT).defaultView;

  /** Claves "paquete/id", en el orden en que se marcaron. */
  readonly claves = signal<string[]>(this.leerGuardado());
  private readonly conjunto = computed(() => new Set(this.claves()));

  static clave(paquete: string, id: string): string {
    return `${paquete}/${id}`;
  }

  esFavorito(paquete: string, id: string): boolean {
    return this.conjunto().has(FavoritosService.clave(paquete, id));
  }

  /** Agrega o quita la ficha de favoritos. Devuelve true si quedó como favorita. */
  alternar(paquete: string, id: string): boolean {
    const clave = FavoritosService.clave(paquete, id);
    const quedaFavorito = !this.conjunto().has(clave);
    this.claves.set(quedaFavorito ? [...this.claves(), clave] : this.claves().filter((c) => c !== clave));
    this.guardar();
    return quedaFavorito;
  }

  private guardar(): void {
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(this.claves()));
    } catch {
      // Sin almacenamiento: los favoritos valen solo para esta sesión.
    }
  }

  private leerGuardado(): string[] {
    try {
      const guardado = JSON.parse(this.ventana?.localStorage.getItem(CLAVE_GUARDADO) ?? '[]');
      return Array.isArray(guardado) ? guardado.filter((c): c is string => typeof c === 'string') : [];
    } catch {
      return [];
    }
  }
}
