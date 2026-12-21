import { Registro } from './datos-locales.service';

/**
 * Reemplazo en memoria de DatosLocalesService para los tests de pantallas y servicios que lo usan.
 * Mismo comportamiento: listar del más reciente al más viejo, error al crear un id repetido.
 */
export class DatosLocalesFalso {
  disponible = true;
  private reloj = 0;
  private readonly tablas = new Map<string, Map<string, Registro<unknown>>>();

  ahora: () => string = () => new Date(Date.UTC(2026, 11, 21, 8, 0, this.reloj++)).toISOString();

  private tabla(coleccion: string): Map<string, Registro<unknown>> {
    let t = this.tablas.get(coleccion);
    if (!t) {
      t = new Map();
      this.tablas.set(coleccion, t);
    }
    return t;
  }

  async crear<T>(coleccion: string, id: string, datos: T): Promise<Registro<T>> {
    const t = this.tabla(coleccion);
    if (t.has(id)) throw new Error(`Ya existe ${coleccion}/${id}`);
    const fecha = this.ahora();
    const r: Registro<T> = { id, datos: structuredClone(datos), creado: fecha, actualizado: fecha };
    t.set(id, r as Registro<unknown>);
    return structuredClone(r);
  }

  async leer<T>(coleccion: string, id: string): Promise<Registro<T> | null> {
    const r = this.tabla(coleccion).get(id);
    return r ? (structuredClone(r) as Registro<T>) : null;
  }

  async listar<T>(coleccion: string): Promise<Registro<T>[]> {
    return [...this.tabla(coleccion).values()]
      .sort((a, b) => b.actualizado.localeCompare(a.actualizado))
      .map((r) => structuredClone(r) as Registro<T>);
  }

  async actualizar<T>(coleccion: string, id: string, datos: T): Promise<Registro<T>> {
    const t = this.tabla(coleccion);
    const actual = t.get(id);
    if (!actual) throw new Error(`No existe ${coleccion}/${id}`);
    const r: Registro<T> = { id, datos: structuredClone(datos), creado: actual.creado, actualizado: this.ahora() };
    t.set(id, r as Registro<unknown>);
    return structuredClone(r);
  }

  async borrar(coleccion: string, id: string): Promise<boolean> {
    return this.tabla(coleccion).delete(id);
  }

  /** Para tests: cuántos registros hay en una colección. */
  cantidad(coleccion: string): number {
    return this.tabla(coleccion).size;
  }
}
