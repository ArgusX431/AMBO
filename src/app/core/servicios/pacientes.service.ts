import { Injectable, computed, inject, signal } from '@angular/core';
import { DatosLocalesService, Registro } from '../datos/datos-locales.service';
import { AjustesGuardiaService } from './ajustes-guardia.service';
import { DatosControl, TipoHerida, problemasDeControl, problemasDeHerida } from '../modelos/herida';
import {
  BalanceGuardado,
  CasoAnonimo,
  DatosFicha,
  EscalaAplicada,
  FichaPaciente,
  OpcionAlta,
  OpcionCierre,
  Prioridad,
  anonimizar,
  compararUbicacion,
  normalizar,
  nuevoId,
  pareceDocumento,
  problemasDeFicha,
  problemasDeTarea,
  vencida,
} from '../modelos/paciente';

export const COLECCION_PACIENTES = 'pacientes';
export const COLECCION_CASOS_ANONIMOS = 'casos-anonimos';

/** Resultado de guardar: el registro o la lista de problemas que lo impidieron. */
export type ResultadoFicha = { ok: true; registro: Registro<FichaPaciente> } | { ok: false; problemas: string[] };

/**
 * Fichas de Mi guardia (AMBO-247 a 254), guardadas en la base cifrada del teléfono.
 * Todas las operaciones validan el identificador mínimo antes de escribir.
 */
@Injectable({ providedIn: 'root' })
export class PacientesService {
  private readonly datos = inject(DatosLocalesService);
  private readonly ajustes = inject(AjustesGuardiaService);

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

  /** Lee las fichas y antes borra las archivadas que pasaron el plazo de Ajustes (AMBO-251). */
  async cargar(): Promise<void> {
    await this.purgarVencidas();
    this.fichas.set(await this.datos.listar<FichaPaciente>(COLECCION_PACIENTES));
  }

  /** Borra las fichas archivadas que pasaron el plazo. Devuelve cuántas borró. */
  async purgarVencidas(): Promise<number> {
    const dias = this.ajustes.diasBorrado();
    if (dias === null) return 0;
    const ahora = this.datos.ahora();
    let borradas = 0;
    for (const r of await this.datos.listar<FichaPaciente>(COLECCION_PACIENTES)) {
      if (vencida(r.datos, dias, ahora) && (await this.datos.borrar(COLECCION_PACIENTES, r.id))) borradas++;
    }
    return borradas;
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
    const fecha = this.datos.ahora();
    return this.cambiar(id, (f) => ({ ...f, estado: 'archivada', archivadaEl: fecha }));
  }

  async reactivar(id: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({ ...f, estado: 'activa', archivadaEl: null }));
  }

  /** Opciones al alta (AMBO-250). Con "caso" guarda el caso anónimo y borra la ficha. */
  async darDeAlta(id: string, opcion: OpcionAlta): Promise<{ ok: boolean; casoId?: string }> {
    if (opcion === 'archivar') return { ok: (await this.archivar(id)).ok };
    if (opcion === 'borrar') return { ok: await this.borrar(id) };
    const actual = await this.leer(id);
    if (!actual) return { ok: false };
    const casoId = nuevoId();
    await this.datos.crear<CasoAnonimo>(COLECCION_CASOS_ANONIMOS, casoId, anonimizar(actual.datos));
    await this.borrar(id);
    return { ok: true, casoId };
  }

  async casosAnonimos(): Promise<Registro<CasoAnonimo>[]> {
    return this.datos.listar<CasoAnonimo>(COLECCION_CASOS_ANONIMOS);
  }

  async borrarCaso(id: string): Promise<boolean> {
    return this.datos.borrar(COLECCION_CASOS_ANONIMOS, id);
  }

  /** Prioridad manual (AMBO-260). null la saca. */
  async cambiarPrioridad(id: string, prioridad: Prioridad | null): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({ ...f, prioridad }));
  }

  /** Pone o saca una etiqueta propia de la ficha (AMBO-262). */
  async alternarEtiqueta(id: string, etiqueta: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => {
      const actuales = f.etiquetas ?? [];
      const etiquetas = actuales.includes(etiqueta) ? actuales.filter((e) => e !== etiqueta) : [...actuales, etiqueta];
      return { ...f, etiquetas };
    });
  }

  /** Cuando se borra una etiqueta, se saca de todas las fichas. */
  async quitarEtiquetaDeTodas(etiqueta: string): Promise<void> {
    for (const r of await this.datos.listar<FichaPaciente>(COLECCION_PACIENTES)) {
      if (r.datos.etiquetas?.includes(etiqueta)) {
        await this.datos.actualizar(COLECCION_PACIENTES, r.id, { ...r.datos, etiquetas: (r.datos.etiquetas ?? []).filter((e) => e !== etiqueta) });
      }
    }
    await this.cargar();
  }

  /** Agrega una herida a la ficha (AMBO-263). */
  async agregarHerida(id: string, ubicacion: string, tipo: string): Promise<ResultadoFicha> {
    const problemas = problemasDeHerida(ubicacion, tipo);
    if (problemas.length) return { ok: false, problemas };
    const herida = { id: nuevoId(), ubicacion: ubicacion.trim(), tipo: tipo as TipoHerida, creada: this.datos.ahora(), controles: [] };
    return this.cambiar(id, (f) => ({ ...f, heridas: [...(f.heridas ?? []), herida] }));
  }

  /** Agrega un control con medidas a una herida, con la fecha y hora de ahora (AMBO-263). */
  async agregarControlHerida(id: string, heridaId: string, c: DatosControl): Promise<ResultadoFicha> {
    const problemas = problemasDeControl(c);
    if (problemas.length) return { ok: false, problemas };
    const control = { ...c, bordesYPiel: c.bordesYPiel.trim(), nota: c.nota.trim(), id: nuevoId(), fecha: this.datos.ahora() };
    return this.cambiar(id, (f) => ({
      ...f,
      heridas: (f.heridas ?? []).map((h) => (h.id === heridaId ? { ...h, controles: [...h.controles, control] } : h)),
    }));
  }

  async borrarHerida(id: string, heridaId: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({ ...f, heridas: (f.heridas ?? []).filter((h) => h.id !== heridaId) }));
  }

  /** Agrega una tarea con hora (AMBO-255). */
  async agregarTarea(id: string, hora: string, texto: string): Promise<ResultadoFicha> {
    const problemas = problemasDeTarea(hora, texto);
    if (problemas.length) return { ok: false, problemas };
    const tarea = { id: nuevoId(), hora, texto: texto.trim(), hecha: false };
    return this.cambiar(id, (f) => ({ ...f, tareas: [...(f.tareas ?? []), tarea] }));
  }

  async alternarTarea(id: string, tareaId: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({
      ...f,
      tareas: (f.tareas ?? []).map((t) => (t.id === tareaId ? { ...t, hecha: !t.hecha } : t)),
    }));
  }

  async borrarTarea(id: string, tareaId: string): Promise<ResultadoFicha> {
    return this.cambiar(id, (f) => ({ ...f, tareas: (f.tareas ?? []).filter((t) => t.id !== tareaId) }));
  }

  /** Cierre de guardia (AMBO-259): archiva o borra todas las fichas a cargo. Devuelve cuántas tocó. */
  async cerrarGuardia(opcion: OpcionCierre): Promise<number> {
    const activas = (await this.datos.listar<FichaPaciente>(COLECCION_PACIENTES)).filter((r) => r.datos.estado === 'activa');
    const fecha = this.datos.ahora();
    for (const r of activas) {
      if (opcion === 'borrar') await this.datos.borrar(COLECCION_PACIENTES, r.id);
      else await this.datos.actualizar(COLECCION_PACIENTES, r.id, { ...r.datos, estado: 'archivada', archivadaEl: fecha });
    }
    await this.cargar();
    return activas.length;
  }

  /** Guarda una escala aplicada en la ficha, con la fecha y hora de ahora (AMBO-252). */
  async agregarEscala(id: string, e: Omit<EscalaAplicada, 'id' | 'fecha'>): Promise<ResultadoFicha> {
    const fecha = this.datos.ahora();
    return this.cambiar(id, (f) => ({ ...f, escalas: [...(f.escalas ?? []), { ...e, id: nuevoId(), fecha }] }));
  }

  /** Guarda el balance del turno en la ficha (AMBO-252). */
  async agregarBalance(id: string, b: Omit<BalanceGuardado, 'id' | 'fecha'>): Promise<ResultadoFicha> {
    const fecha = this.datos.ahora();
    return this.cambiar(id, (f) => ({ ...f, balances: [...(f.balances ?? []), { ...b, id: nuevoId(), fecha }] }));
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
