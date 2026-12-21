import { Injectable, InjectionToken, computed, inject } from '@angular/core';
import { PacientesService } from './pacientes.service';
import { tareasDeGuardia, textoRecordatorio } from '../modelos/paciente';

/**
 * Muestra una notificación del sistema. La app la conecta con @capacitor/local-notifications
 * cuando se instale el paquete; mientras tanto no hace nada y el recordatorio se ve dentro de Mi guardia.
 */
export interface Notificador {
  avisar(texto: string): Promise<void>;
}

export const NOTIFICADOR = new InjectionToken<Notificador>('NOTIFICADOR', {
  providedIn: 'root',
  factory: () => ({ avisar: async () => undefined }),
});

/** Recordatorios de la guardia (AMBO-256): solo cuentan tareas, nunca muestran datos del paciente. */
@Injectable({ providedIn: 'root' })
export class RecordatoriosService {
  private readonly pacientes = inject(PacientesService);
  private readonly notificador = inject(NOTIFICADOR);

  readonly pendientes = computed(() => tareasDeGuardia(this.pacientes.activas()).filter((t) => !t.tarea.hecha).length);
  readonly texto = computed(() => textoRecordatorio(this.pendientes()));

  /** Manda la notificación si hay tareas pendientes. Devuelve el texto enviado o null. */
  async avisar(): Promise<string | null> {
    const texto = this.texto();
    if (texto) await this.notificador.avisar(texto);
    return texto;
  }
}
