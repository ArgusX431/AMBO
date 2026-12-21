import { Injectable, inject } from '@angular/core';
import { BaseLocalService } from './base-local.service';
import { ConexionSqlite } from './base-local';

/** Un registro guardado: los datos van como JSON dentro de una colección (por ejemplo, "pae" o "biblioteca"). */
export interface Registro<T> {
  id: string;
  datos: T;
  creado: string;
  actualizado: string;
}

/** Una fila completa de la base, para copias de seguridad (AMBO-286 y 287). */
export interface FilaCompleta {
  coleccion: string;
  id: string;
  datos: string;
  creado: string;
  actualizado: string;
}

/** Error cuando la base no está disponible (por ejemplo, en el navegador). */
export class BaseNoDisponibleError extends Error {
  constructor() {
    super('La base local solo está disponible en la app instalada en el teléfono.');
  }
}

const NOMBRE_VALIDO = /^[a-z0-9][a-z0-9-]{0,63}$/;

/**
 * Operaciones básicas sobre la base local cifrada (AMBO-27): crear, leer, listar, actualizar y borrar.
 * Usa siempre consultas con parámetros, nunca arma SQL con los datos.
 */
@Injectable({ providedIn: 'root' })
export class DatosLocalesService {
  private readonly base = inject(BaseLocalService);
  /** Se puede reemplazar en tests para tener fechas fijas. */
  ahora: () => string = () => new Date().toISOString();

  get disponible(): boolean {
    return this.base.disponible;
  }

  async crear<T>(coleccion: string, id: string, datos: T): Promise<Registro<T>> {
    validar(coleccion, id);
    const db = await this.db();
    if (await this.existe(db, coleccion, id)) throw new Error(`Ya existe ${coleccion}/${id}`);
    const fecha = this.ahora();
    await db.run('INSERT INTO registros (coleccion, id, datos, creado, actualizado) VALUES (?, ?, ?, ?, ?)', [
      coleccion,
      id,
      JSON.stringify(datos),
      fecha,
      fecha,
    ]);
    return { id, datos, creado: fecha, actualizado: fecha };
  }

  async leer<T>(coleccion: string, id: string): Promise<Registro<T> | null> {
    validar(coleccion, id);
    const db = await this.db();
    const res = await db.query('SELECT id, datos, creado, actualizado FROM registros WHERE coleccion = ? AND id = ?', [coleccion, id]);
    const fila = res.values?.[0] as FilaRegistro | undefined;
    return fila ? aRegistro<T>(fila) : null;
  }

  /** Todos los registros de una colección, del más reciente al más viejo. */
  async listar<T>(coleccion: string): Promise<Registro<T>[]> {
    validar(coleccion);
    const db = await this.db();
    const res = await db.query('SELECT id, datos, creado, actualizado FROM registros WHERE coleccion = ? ORDER BY actualizado DESC', [coleccion]);
    return ((res.values ?? []) as FilaRegistro[]).map((f) => aRegistro<T>(f));
  }

  async actualizar<T>(coleccion: string, id: string, datos: T): Promise<Registro<T>> {
    validar(coleccion, id);
    const db = await this.db();
    const actual = await this.leer<T>(coleccion, id);
    if (!actual) throw new Error(`No existe ${coleccion}/${id}`);
    const fecha = this.ahora();
    await db.run('UPDATE registros SET datos = ?, actualizado = ? WHERE coleccion = ? AND id = ?', [JSON.stringify(datos), fecha, coleccion, id]);
    return { id, datos, creado: actual.creado, actualizado: fecha };
  }

  /** Borra el registro. Devuelve false si no existía. */
  async borrar(coleccion: string, id: string): Promise<boolean> {
    validar(coleccion, id);
    const db = await this.db();
    if (!(await this.existe(db, coleccion, id))) return false;
    await db.run('DELETE FROM registros WHERE coleccion = ? AND id = ?', [coleccion, id]);
    return true;
  }

  /** Todas las filas de todas las colecciones (para la copia cifrada, AMBO-286). */
  async exportarTodo(): Promise<FilaCompleta[]> {
    const db = await this.db();
    const res = await db.query('SELECT coleccion, id, datos, creado, actualizado FROM registros ORDER BY coleccion, id', []);
    return (res.values ?? []) as FilaCompleta[];
  }

  /** Borra todos los registros de la base (AMBO-285). */
  async borrarTodo(): Promise<void> {
    const db = await this.db();
    await db.run('DELETE FROM registros', []);
  }

  /** Reemplaza todo el contenido por el de una copia (AMBO-287). */
  async restaurar(filas: FilaCompleta[]): Promise<void> {
    for (const f of filas) validar(f.coleccion, f.id);
    const db = await this.db();
    await db.run('DELETE FROM registros', []);
    for (const f of filas) {
      await db.run('INSERT INTO registros (coleccion, id, datos, creado, actualizado) VALUES (?, ?, ?, ?, ?)', [
        f.coleccion,
        f.id,
        f.datos,
        f.creado,
        f.actualizado,
      ]);
    }
  }

  private async db(): Promise<ConexionSqlite> {
    const db = await this.base.abrir();
    if (!db) throw new BaseNoDisponibleError();
    return db;
  }

  private async existe(db: ConexionSqlite, coleccion: string, id: string): Promise<boolean> {
    const res = await db.query('SELECT 1 FROM registros WHERE coleccion = ? AND id = ?', [coleccion, id]);
    return (res.values?.length ?? 0) > 0;
  }
}

interface FilaRegistro {
  id: string;
  datos: string;
  creado: string;
  actualizado: string;
}

function aRegistro<T>(f: FilaRegistro): Registro<T> {
  return { id: f.id, datos: JSON.parse(f.datos) as T, creado: f.creado, actualizado: f.actualizado };
}

function validar(coleccion: string, id?: string): void {
  if (!NOMBRE_VALIDO.test(coleccion)) throw new Error(`Colección inválida: ${coleccion}`);
  if (id !== undefined && !id.trim()) throw new Error('Falta el id');
}
