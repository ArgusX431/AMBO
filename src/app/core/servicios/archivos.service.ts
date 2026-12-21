import { Injectable, InjectionToken, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

export type Entrega = 'compartido' | 'descargado' | 'cancelado';

/** Entrega un archivo generado en el teléfono: lo comparte o lo descarga. */
export interface Entregador {
  entregar(nombre: string, bytes: Uint8Array, tipo: string): Promise<Entrega>;
}

/**
 * Por defecto usa lo que tenga el navegador: compartir archivos si se puede, si no, descargar.
 * En la app instalada se reemplaza por @capacitor/share y @capacitor/filesystem (AMBO-282) cuando se instalen.
 */
export const ENTREGADOR = new InjectionToken<Entregador>('ENTREGADOR', {
  providedIn: 'root',
  factory: () => {
    const documento = inject(DOCUMENT);
    return {
      async entregar(nombre: string, bytes: Uint8Array, tipo: string): Promise<Entrega> {
        const ventana = documento.defaultView;
        const copia = new Uint8Array(bytes.length);
        copia.set(bytes);
        const blob = new Blob([copia.buffer], { type: tipo });
        const archivo = typeof File === 'function' ? new File([blob], nombre, { type: tipo }) : null;
        if (archivo && ventana?.navigator.canShare?.({ files: [archivo] })) {
          try {
            await ventana.navigator.share({ files: [archivo], title: nombre });
            return 'compartido';
          } catch {
            return 'cancelado';
          }
        }
        const url = URL.createObjectURL(blob);
        const a = documento.createElement('a');
        a.href = url;
        a.download = nombre;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return 'descargado';
      },
    };
  },
});

/** Servicio fino para entregar archivos, fácil de reemplazar en tests. */
@Injectable({ providedIn: 'root' })
export class ArchivosService {
  private readonly entregador = inject(ENTREGADOR);

  entregar(nombre: string, bytes: Uint8Array, tipo: string): Promise<Entrega> {
    return this.entregador.entregar(nombre, bytes, tipo);
  }
}
