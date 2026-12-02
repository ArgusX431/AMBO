import { Injectable, computed, signal } from '@angular/core';
import { ClaseMovimiento, Movimiento, calcularBalance, validarMovimiento } from '../calculos/balance';

/**
 * Ingresos y egresos del turno. Se guardan solo mientras la app está abierta
 * (no se escriben en el teléfono), como dice la política de privacidad.
 */
@Injectable({ providedIn: 'root' })
export class BalanceService {
  readonly movimientos = signal<Movimiento[]>([]);
  private siguienteId = 1;

  readonly ingresos = computed(() => this.movimientos().filter((m) => m.clase === 'ingreso'));
  readonly egresos = computed(() => this.movimientos().filter((m) => m.clase === 'egreso'));
  readonly resumen = computed(() => calcularBalance(this.movimientos()));

  /** Agrega un movimiento. Devuelve null si salió bien o el mensaje de error. */
  agregar(clase: ClaseMovimiento, tipo: string, ml: string, detalle = ''): string | null {
    const validacion = validarMovimiento(clase, tipo, ml);
    if ('error' in validacion) return validacion.error;
    this.movimientos.update((lista) => [
      ...lista,
      { id: this.siguienteId++, clase, tipo, ml: validacion.ml, detalle: detalle.trim() },
    ]);
    return null;
  }

  borrar(id: number): void {
    this.movimientos.update((lista) => lista.filter((m) => m.id !== id));
  }

  /** Empieza un turno nuevo. */
  reiniciar(): void {
    this.movimientos.set([]);
  }
}
