import { Injectable, signal } from '@angular/core';

const CLAVE = 'ambo.estudios-tubos';
export const MAX_ESTUDIOS = 200;

/**
 * Estudios que el usuario anotó para cada tubo según su hospital (AMBO-170). Los colores se cambian con
 * ColoresTablasService. Todo se guarda en el teléfono.
 */
@Injectable({ providedIn: 'root' })
export class EstudiosTubosService {
  readonly propios = signal<Record<string, string>>(leer());

  de(fila: string): string | undefined {
    return this.propios()[fila];
  }

  cambiar(fila: string, texto: string): string[] {
    const limpio = texto.trim();
    if (!limpio) return ['Escribí los estudios, o usá "Volver al original".'];
    if (limpio.length > MAX_ESTUDIOS) return [`Hasta ${MAX_ESTUDIOS} caracteres.`];
    this.guardar({ ...this.propios(), [fila]: limpio });
    return [];
  }

  restablecer(fila: string): void {
    const resto = { ...this.propios() };
    delete resto[fila];
    this.guardar(resto);
  }

  private guardar(valor: Record<string, string>): void {
    this.propios.set(valor);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(valor));
    } catch {
      // Sin almacenamiento: queda mientras la app está abierta.
    }
  }
}

function leer(): Record<string, string> {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as unknown;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    return Object.fromEntries(Object.entries(v).filter((e): e is [string, string] => typeof e[1] === 'string'));
  } catch {
    return {};
  }
}
