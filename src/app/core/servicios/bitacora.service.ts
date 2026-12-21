import { Injectable, computed, inject, signal } from '@angular/core';
import { DatosLocalesService, Registro } from '../datos/datos-locales.service';
import { nuevoId } from '../modelos/paciente';
import {
  COLECCION_HORAS,
  COLECCION_PROCEDIMIENTOS,
  RegistroHoras,
  RegistroProcedimiento,
  conteoProcedimientos,
  problemasDeHoras,
  problemasDeProcedimiento,
  totalesPorRotacion,
} from '../modelos/bitacora';

export type ResultadoBitacora = { ok: true } | { ok: false; problemas: string[] };

/** Bitácora de prácticas (AMBO-301 a 303), guardada en el teléfono. */
@Injectable({ providedIn: 'root' })
export class BitacoraService {
  private readonly datos = inject(DatosLocalesService);

  readonly horas = signal<Registro<RegistroHoras>[]>([]);
  readonly procedimientos = signal<Registro<RegistroProcedimiento>[]>([]);
  readonly totales = computed(() => totalesPorRotacion(this.horas().map((r) => r.datos)));
  readonly conteo = computed(() => conteoProcedimientos(this.procedimientos().map((r) => r.datos)));

  get disponible(): boolean {
    return this.datos.disponible;
  }

  async cargar(): Promise<void> {
    const porFecha = <T extends { fecha: string }>(a: Registro<T>, b: Registro<T>) => b.datos.fecha.localeCompare(a.datos.fecha);
    const [h, p] = await Promise.all([
      this.datos.listar<RegistroHoras>(COLECCION_HORAS),
      this.datos.listar<RegistroProcedimiento>(COLECCION_PROCEDIMIENTOS),
    ]);
    this.horas.set(h.sort(porFecha));
    this.procedimientos.set(p.sort(porFecha));
  }

  async agregarHoras(r: RegistroHoras): Promise<ResultadoBitacora> {
    const limpio = { ...r, nota: r.nota.trim() };
    const problemas = problemasDeHoras(limpio);
    if (problemas.length) return { ok: false, problemas };
    await this.datos.crear(COLECCION_HORAS, nuevoId(), limpio);
    await this.cargar();
    return { ok: true };
  }

  async agregarProcedimiento(r: RegistroProcedimiento): Promise<ResultadoBitacora> {
    const limpio = { ...r, otro: r.procedimiento === 'Otro' ? r.otro.trim() : '', nota: r.nota.trim() };
    const problemas = problemasDeProcedimiento(limpio);
    if (problemas.length) return { ok: false, problemas };
    await this.datos.crear(COLECCION_PROCEDIMIENTOS, nuevoId(), limpio);
    await this.cargar();
    return { ok: true };
  }

  async borrar(tipo: 'horas' | 'procedimiento', id: string): Promise<void> {
    await this.datos.borrar(tipo === 'horas' ? COLECCION_HORAS : COLECCION_PROCEDIMIENTOS, id);
    await this.cargar();
  }
}
