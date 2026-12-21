import { Injectable, signal } from '@angular/core';
import { problemasDeEtiqueta } from '../modelos/paciente';

const CLAVE = 'ambo.guardia.etiquetas';

/**
 * Etiquetas propias para la guardia (AMBO-262), por ejemplo "Aislamiento" o "Ayuno".
 * Se guardan en el teléfono. Son solo nombres: no tienen datos de pacientes.
 */
@Injectable({ providedIn: 'root' })
export class EtiquetasService {
  readonly etiquetas = signal<string[]>(leer());

  /** Devuelve los problemas; lista vacía = se creó. */
  crear(nombre: string): string[] {
    const problemas = problemasDeEtiqueta(nombre, this.etiquetas());
    if (problemas.length) return problemas;
    this.guardar([...this.etiquetas(), nombre.trim()].sort((a, b) => a.localeCompare(b, 'es')));
    return [];
  }

  borrar(nombre: string): void {
    this.guardar(this.etiquetas().filter((e) => e !== nombre));
  }

  private guardar(lista: string[]): void {
    this.etiquetas.set(lista);
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lista));
    } catch {
      // Sin almacenamiento: quedan mientras la app está abierta.
    }
  }
}

function leer(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? '[]') as unknown;
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
