import { Injectable, inject, signal } from '@angular/core';
import { DOCUMENT } from '@angular/common';

const CLAVE_GUARDADO = 'ambo.escala-correccion';

/** Una fila de la escala tal como la indicó el médico: rango de glucemia (mg/dL) y unidades. */
export interface FilaEscala {
  desde: number | null;
  /** Vacío en la última fila = "o más". */
  hasta: number | null;
  unidades: number | null;
}

/**
 * Revisa que la escala esté bien cargada (AMBO-125). No sugiere valores: solo avisa qué falta o qué choca.
 * Devuelve la lista de problemas; vacía si está bien.
 */
export function validarEscala(filas: FilaEscala[]): string[] {
  const errores: string[] = [];
  if (!filas.length) return ['Agregá al menos una fila.'];
  filas.forEach((f, i) => {
    const n = i + 1;
    if (f.desde === null || !Number.isFinite(f.desde) || f.desde < 0) errores.push(`Fila ${n}: falta el "desde" o no es válido.`);
    if (f.unidades === null || !Number.isFinite(f.unidades) || f.unidades < 0) errores.push(`Fila ${n}: faltan las unidades o no son válidas.`);
    if (f.hasta === null && i !== filas.length - 1) errores.push(`Fila ${n}: solo la última fila puede quedar sin "hasta".`);
    if (f.hasta !== null && f.desde !== null && f.hasta <= f.desde) errores.push(`Fila ${n}: el "hasta" tiene que ser mayor que el "desde".`);
  });
  for (let i = 1; i < filas.length; i++) {
    const anterior = filas[i - 1];
    const actual = filas[i];
    if (anterior.hasta !== null && actual.desde !== null && actual.desde <= anterior.hasta) {
      errores.push(`Fila ${i + 1}: se superpone con la fila ${i}.`);
    }
  }
  return errores;
}

/** Guarda en el teléfono la escala de corrección que carga el usuario. La app no propone ninguna. */
@Injectable({ providedIn: 'root' })
export class EscalaCorreccionService {
  private readonly ventana = inject(DOCUMENT).defaultView;
  readonly filas = signal<FilaEscala[]>(this.leer());

  guardar(filas: FilaEscala[]): string[] {
    const errores = validarEscala(filas);
    if (errores.length) return errores;
    const copia = filas.map((f) => ({ desde: f.desde, hasta: f.hasta, unidades: f.unidades }));
    this.filas.set(copia);
    try {
      this.ventana?.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(copia));
    } catch {
      // Sin almacenamiento: vale solo para esta sesión.
    }
    return [];
  }

  borrar(): void {
    this.filas.set([]);
    try {
      this.ventana?.localStorage.removeItem(CLAVE_GUARDADO);
    } catch {
      // Nada que borrar.
    }
  }

  private leer(): FilaEscala[] {
    try {
      const datos = JSON.parse(this.ventana?.localStorage.getItem(CLAVE_GUARDADO) ?? '[]');
      if (!Array.isArray(datos)) return [];
      const numero = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
      const filas = datos.map((f: Record<string, unknown>) => ({ desde: numero(f?.['desde']), hasta: numero(f?.['hasta']), unidades: numero(f?.['unidades']) }));
      return validarEscala(filas).length ? [] : filas;
    } catch {
      return [];
    }
  }
}
