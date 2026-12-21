import { Injectable, inject, signal } from '@angular/core';
import { DatosLocalesService, Registro } from '../datos/datos-locales.service';
import { PacientesService } from './pacientes.service';
import { nuevoId } from '../modelos/paciente';
import { Pae, valoracionDesdeCaso, valoracionDesdeFicha, valoracionVacia } from '../modelos/pae';
import { Ficha } from '../modelos/ficha.model';
import { paeAnonimo } from '../modelos/pae-pdf';

export const COLECCION_PAE = 'pae';

/** PAE guardados en la base cifrada del teléfono (AMBO-276 a 279). */
@Injectable({ providedIn: 'root' })
export class PaeService {
  private readonly datos = inject(DatosLocalesService);
  private readonly pacientes = inject(PacientesService);

  readonly planes = signal<Registro<Pae>[]>([]);

  get disponible(): boolean {
    return this.datos.disponible;
  }

  async cargar(): Promise<void> {
    this.planes.set(await this.datos.listar<Pae>(COLECCION_PAE));
  }

  async leer(id: string): Promise<Registro<Pae> | null> {
    return this.datos.leer<Pae>(COLECCION_PAE, id);
  }

  /** Crea un PAE. Con ficha, precarga la valoración desde ella (AMBO-276). */
  async crear(fichaId: string | null): Promise<string> {
    const ficha = fichaId ? await this.pacientes.leer(fichaId) : null;
    const pae: Pae = {
      fichaId: ficha ? fichaId : null,
      valoracion: ficha ? valoracionDesdeFicha(ficha.datos) : valoracionVacia(),
      items: [],
      ejecucion: [],
    };
    const id = nuevoId();
    await this.datos.crear(COLECCION_PAE, id, pae);
    await this.cargar();
    return id;
  }

  /** PAE de práctica con la situación de un caso ficticio (AMBO-308). */
  async crearDesdeCaso(caso: Ficha): Promise<string> {
    const pae: Pae = { fichaId: null, desdeCaso: { id: caso.id, titulo: caso.titulo }, valoracion: valoracionDesdeCaso(caso), items: [], ejecucion: [] };
    const id = nuevoId();
    await this.datos.crear(COLECCION_PAE, id, pae);
    await this.cargar();
    return id;
  }

  async guardar(id: string, pae: Pae): Promise<Registro<Pae>> {
    const r = await this.datos.actualizar(COLECCION_PAE, id, pae);
    this.planes.update((lista) => lista.map((x) => (x.id === id ? r : x)));
    return r;
  }

  /** Vuelve a leer la ficha y actualiza la valoración, sin perder lo escrito. */
  async actualizarDesdeFicha(id: string, pae: Pae): Promise<Pae | null> {
    if (!pae.fichaId) return null;
    const ficha = await this.pacientes.leer(pae.fichaId);
    if (!ficha) return null;
    const nuevo = { ...pae, valoracion: valoracionDesdeFicha(ficha.datos, pae.valoracion.datos) };
    await this.guardar(id, nuevo);
    return nuevo;
  }

  /** Guarda una copia anónima para estudiar (AMBO-283). Devuelve el id de la copia. */
  async guardarComoCaso(id: string): Promise<string | null> {
    const r = await this.leer(id);
    if (!r) return null;
    const casoId = nuevoId();
    await this.datos.crear(COLECCION_PAE, casoId, paeAnonimo(r.datos));
    await this.cargar();
    return casoId;
  }

  async borrar(id: string): Promise<boolean> {
    const ok = await this.datos.borrar(COLECCION_PAE, id);
    await this.cargar();
    return ok;
  }
}
