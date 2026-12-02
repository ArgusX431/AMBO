import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { ColorNombrado } from '../modelos/paleta';

const CLAVE_GUARDADO = 'ambo.colores-tablas';

/**
 * Colores que el usuario personalizó en las tablas (por ejemplo, las tapas de los tubos de su hospital).
 * Se guardan en el teléfono, por tabla y por fila.
 */
@Injectable({ providedIn: 'root' })
export class ColoresTablasService {
  private readonly ventana = inject(DOCUMENT).defaultView;
  readonly colores = signal<Record<string, Record<string, ColorNombrado>>>(this.leerGuardado());

  de(tabla: string): Record<string, ColorNombrado> {
    return this.colores()[tabla] ?? {};
  }

  personalizada(tabla: string): boolean {
    return Object.keys(this.de(tabla)).length > 0;
  }

  cambiar(tabla: string, fila: string, color: ColorNombrado): void {
    this.colores.set({ ...this.colores(), [tabla]: { ...this.de(tabla), [fila]: { nombre: color.nombre, hex: color.hex } } });
    this.guardar();
  }

  /** Vuelve al color original de una fila, o de toda la tabla si no se indica fila. */
  restablecer(tabla: string, fila?: string): void {
    const todas = { ...this.colores() };
    if (fila === undefined) {
      delete todas[tabla];
    } else {
      const deLaTabla = { ...this.de(tabla) };
      delete deLaTabla[fila];
      if (Object.keys(deLaTabla).length) todas[tabla] = deLaTabla;
      else delete todas[tabla];
    }
    this.colores.set(todas);
    this.guardar();
  }

  private guardar(): void {
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(this.colores()));
    } catch {
      // Sin almacenamiento: los colores valen solo para esta sesión.
    }
  }

  private leerGuardado(): Record<string, Record<string, ColorNombrado>> {
    try {
      const guardado = JSON.parse(this.ventana?.localStorage.getItem(CLAVE_GUARDADO) ?? '{}');
      if (!guardado || typeof guardado !== 'object' || Array.isArray(guardado)) return {};
      const limpio: Record<string, Record<string, ColorNombrado>> = {};
      for (const [tabla, filas] of Object.entries(guardado as Record<string, unknown>)) {
        if (!filas || typeof filas !== 'object') continue;
        for (const [fila, color] of Object.entries(filas as Record<string, unknown>)) {
          const c = color as Partial<ColorNombrado>;
          if (typeof c?.nombre === 'string' && typeof c?.hex === 'string' && /^#[0-9a-f]{6}$/i.test(c.hex)) {
            (limpio[tabla] ??= {})[fila] = { nombre: c.nombre, hex: c.hex };
          }
        }
      }
      return limpio;
    } catch {
      return {};
    }
  }
}
