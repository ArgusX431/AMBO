import { Injectable, computed, inject, signal } from '@angular/core';
import { DatosLocalesService, Registro } from '../datos/datos-locales.service';
import {
  DatosFicha,
  FichaPaciente,
  compararUbicacion,
  normalizar,
  nuevoId,
  pareceDocumento,
  problemasDeFicha,
} from '../modelos/paciente';

export const COLECCION_PACIENTES = 'pacientes';

/** Resultado de guardar: el registro o la lista de problemas que lo impidieron. */
export type ResultadoFicha = { ok: true; registro: Registro<FichaPaciente> } | { ok: false; problemas: string[] };

/**
 * Fichas de Mi guardia (AMBO-247 a 254), guardadas en la base cifrada del teléfono.
 * Todas las operaciones validan el identificador mínimo antes de escribir.
 */
@Injectable({ providedIn: 'root' })
export class PacientesService {
  private readonly datos = inject(DatosLocalesService);

  readonly fichas = signal<Registro<FichaPaciente>[]>([]);
  readonly activas = computed(() =>
    this.fichas()
      .filter((r) => r.datos.estado === 'activa')
      .sort((a, b) => compararUbicacion(a.datos, b.datos)),
  );
  readonly archivadas = computed(() => this.fichas().filter((r) => r.datos.estado === 'archivada'));

  get disponible(): boolean {
    return this.datos.disponible;
  }

  async cargar(): Promise<void> {
    this.fichas.set(await this.datos.listar<FichaPaciente>(COLECCION_PACIENTES));
  }

  async leer(id: string): Promise<Registro<FichaPaciente> | null> {
    return this.datos.leer<FichaPaciente>(COLECCION_PACIENTES, id);
  }

  async crear(d: DatosFicha): Promise<ResultadoFicha> {
    const problemas = problemasDeFicha(d);
    if (problemas.length) return { ok: false, problemas };
    const ficha: FichaPaciente = { ...normalizar(d), estado: 'activa', registro: [] };
    const registro = await this.datos.crear(COLECCION_PACIENTES, nuevoId(), ficha);
    await this.cargar();
    return { ok: true, registro };
  }

  /** Cambia los datos del formulario y conserva el estado y el registro (AMBO-249). */
  async editar(id: string, d: DatosFicha): Promise<ResultadoFicha> {
    const problemas = problemasDeFicha(d);
    if (problemas.length) return { ok: false, problemas };
    return this.cambiar(id, (f) => ({ ...f, ...normalizar(d) }));
  }

  async archivar(id: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({ ...f, estado: 'archivada' }));
  }

  async reactivar(id: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({ ...f, estado: 'activa' }));
  }

  /** Agrega una nota con la fecha y hora de ahora al registro de enfermería (AMBO-253). */
  async agregarNota(id: string, texto: string): Promise<ResultadoFicha> {
    const limpio = texto.trim();
    if (!limpio) return { ok: false, problemas: ['La nota está vacía.'] };
    if (pareceDocumento(limpio)) return { ok: false, problemas: ['La nota tiene un número que parece un documento: sacalo.'] };
    const fecha = this.datos.ahora();
    return this.cambiar(id, (f) => ({ ...f, registro: [...f.registro, { id: nuevoId(), fecha, texto: limpio }] }));
  }

  async borrarNota(id: string, notaId: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({ ...f, registro: f.registro.filter((n) => n.id !== notaId) }));
  }

  async borrar(id: string): Promise<boolean> {
    const borrado = await this.datos.borrar(COLECCION_PACIENTES, id);
    await this.cargar();
    return borrado;
  }

  private async cambiar(id: string, cambio: (f: FichaPaciente) => FichaPaciente): Promise<ResultadoFicha> {
    const actual = await this.leer(id);
    if (!actual) return { ok: false, problemas: ['La ficha ya no existe.'] };
    const registro = await this.datos.actualizar(COLECCION_PACIENTES, id, cambio(actual.datos));
    await this.cargar();
    return { ok: true, registro };
  }
}
