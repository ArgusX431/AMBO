import { Injectable, signal } from '@angular/core';

const CLAVE = 'ambo.guardia';

/** Plazos que se pueden elegir para borrar las fichas archivadas (AMBO-251). null = nunca. */
export const PLAZOS_BORRADO: { dias: number | null; texto: string }[] = [
  { dias: 1, texto: '1 día' },
  { dias: 7, texto: '7 días' },
  { dias: 30, texto: '30 días' },
  { dias: 90, texto: '90 días' },
  { dias: null, texto: 'Nunca (las borro yo)' },
];

/** Por defecto se borran a los 30 días: guardar lo mínimo el menor tiempo posible. */
export const PLAZO_POR_DEFECTO = 30;

/** Ajustes de Mi guardia. Se guardan en el teléfono; no tienen datos de pacientes. */
@Injectable({ providedIn: 'root' })
export class AjustesGuardiaService {
  readonly diasBorrado = signal<number | null>(leer());

  cambiarDiasBorrado(dias: number | null): void {
    if (!PLAZOS_BORRADO.some((p) => p.dias === dias)) return;
    this.diasBorrado.set(dias);
    try {
      localStorage.setItem(CLAVE, JSON.stringify({ diasBorrado: dias }));
    } catch {
      // Sin almacenamiento (modo privado): queda solo mientras la app está abierta.
    }
  }
}

function leer(): number | null {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) ?? 'null') as { diasBorrado?: unknown } | null;
    const dias = guardado?.diasBorrado;
    if (dias === null || PLAZOS_BORRADO.some((p) => p.dias === dias)) return dias as number | null;
  } catch {
    // Valor dañado: se usa el de por defecto.
  }
  return PLAZO_POR_DEFECTO;
}
