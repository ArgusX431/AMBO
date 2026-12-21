import { Injectable, InjectionToken, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { DatosLocalesService } from '../datos/datos-locales.service';
import { ArchivosService, Entrega } from './archivos.service';
import { ContenidoCopia, cifrarCopia, descifrarCopia } from '../utilidades/copia-cifrada';

/** Prefijo de lo que la app guarda en localStorage. */
const PREFIJO = 'ambo.';

/** Recarga la app después de borrar o restaurar, para que ninguna pantalla muestre datos viejos. */
export const RECARGAR_APP = new InjectionToken<() => void>('RECARGAR_APP', {
  providedIn: 'root',
  factory: () => {
    const documento = inject(DOCUMENT);
    return () => documento.defaultView?.location.reload();
  },
});

/** Borrar todo (AMBO-285) y copia cifrada para cambiar de teléfono (AMBO-286 y 287). */
@Injectable({ providedIn: 'root' })
export class CopiaSeguridadService {
  private readonly datos = inject(DatosLocalesService);
  private readonly archivos = inject(ArchivosService);
  private readonly recargar = inject(RECARGAR_APP);

  get disponible(): boolean {
    return this.datos.disponible;
  }

  /** Arma el archivo cifrado con todos los datos y lo entrega. */
  async exportar(contrasena: string, hoy = new Date()): Promise<Entrega> {
    const contenido: ContenidoCopia = { creada: hoy.toISOString(), registros: await this.datos.exportarTodo(), ajustes: leerAjustes() };
    const texto = await cifrarCopia(contenido, contrasena);
    const fecha = hoy.toISOString().slice(0, 10);
    return this.archivos.entregar(`ambo-copia-${fecha}.ambo`, new TextEncoder().encode(texto), 'application/json');
  }

  /** Restaura una copia: reemplaza todo lo que hay en el teléfono. Devuelve cuántos registros restauró. */
  async importar(texto: string, contrasena: string): Promise<number> {
    const contenido = await descifrarCopia(texto, contrasena);
    await this.datos.restaurar(contenido.registros);
    borrarAjustes();
    for (const [clave, valor] of Object.entries(contenido.ajustes ?? {})) {
      if (clave.startsWith(PREFIJO)) guardar(clave, valor);
    }
    return contenido.registros.length;
  }

  /** Borra la base y los ajustes de la app. */
  async borrarTodo(): Promise<void> {
    if (this.datos.disponible) await this.datos.borrarTodo();
    borrarAjustes();
  }

  recargarApp(): void {
    this.recargar();
  }
}

function claves(): string[] {
  try {
    return Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i) ?? '').filter((k) => k.startsWith(PREFIJO));
  } catch {
    return [];
  }
}

function leerAjustes(): Record<string, string> {
  return Object.fromEntries(claves().map((k) => [k, localStorage.getItem(k) ?? '']));
}

function borrarAjustes(): void {
  for (const k of claves()) localStorage.removeItem(k);
}

function guardar(clave: string, valor: string): void {
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // Sin almacenamiento: se pierde ese ajuste.
  }
}
