import { describe, it, expect, beforeEach } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BaseNoDisponibleError, DatosLocalesService } from './datos-locales.service';
import { BaseLocalService } from './base-local.service';
import { ConexionSqlite } from './base-local';

/**
 * Base en memoria que entiende solo las sentencias que usa el servicio. Sirve para probar la lógica
 * del servicio sin teléfono; el SQL real se prueba en el dispositivo.
 */
class BaseEnMemoria implements ConexionSqlite {
  filas = new Map<string, { coleccion: string; id: string; datos: string; creado: string; actualizado: string }>();
  sentencias: string[] = [];
  private clave = (c: unknown, i: unknown) => `${c}/${i}`;

  async execute(): Promise<unknown> {
    return {};
  }

  async run(sql: string, v: unknown[] = []): Promise<unknown> {
    this.sentencias.push(sql);
    if (sql.startsWith('INSERT')) {
      const [coleccion, id, datos, creado, actualizado] = v as string[];
      this.filas.set(this.clave(coleccion, id), { coleccion, id, datos, creado, actualizado });
    } else if (sql.startsWith('UPDATE')) {
      const [datos, actualizado, coleccion, id] = v as string[];
      const f = this.filas.get(this.clave(coleccion, id))!;
      this.filas.set(this.clave(coleccion, id), { ...f, datos, actualizado });
    } else if (sql === 'DELETE FROM registros') {
      this.filas.clear();
    } else if (sql.startsWith('DELETE')) {
      this.filas.delete(this.clave(v[0], v[1]));
    }
    return {};
  }

  async query(sql: string, v: unknown[] = []): Promise<{ values?: unknown[] }> {
    this.sentencias.push(sql);
    if (sql.includes('ORDER BY coleccion, id')) {
      return { values: [...this.filas.values()].sort((a, b) => a.coleccion.localeCompare(b.coleccion) || a.id.localeCompare(b.id)) };
    }
    if (sql.includes('AND id = ?')) {
      const f = this.filas.get(this.clave(v[0], v[1]));
      return { values: f ? [sql.startsWith('SELECT 1') ? { 1: 1 } : f] : [] };
    }
    const lista = [...this.filas.values()].filter((f) => f.coleccion === v[0]).sort((a, b) => b.actualizado.localeCompare(a.actualizado));
    return { values: lista };
  }

  async close(): Promise<void> {}
}

describe('DatosLocalesService (AMBO-27)', () => {
  let base: BaseEnMemoria;
  let servicio: DatosLocalesService;
  let reloj: number;

  beforeEach(() => {
    base = new BaseEnMemoria();
    TestBed.configureTestingModule({
      providers: [{ provide: BaseLocalService, useValue: { disponible: true, abrir: async () => base } }],
    });
    servicio = TestBed.inject(DatosLocalesService);
    reloj = 0;
    servicio.ahora = () => `2026-12-21T00:00:0${reloj++}.000Z`;
  });

  it('crea y lee un registro', async () => {
    const creado = await servicio.crear('pae', 'p1', { titulo: 'Plan 1' });
    expect(creado.creado).toBe(creado.actualizado);
    expect(await servicio.leer('pae', 'p1')).toEqual(creado);
  });

  it('no permite crear dos veces el mismo id', async () => {
    await servicio.crear('pae', 'p1', {});
    await expect(servicio.crear('pae', 'p1', {})).rejects.toThrow('Ya existe');
  });

  it('lista del más reciente al más viejo y solo de esa colección', async () => {
    await servicio.crear('pae', 'a', 1);
    await servicio.crear('pae', 'b', 2);
    await servicio.crear('biblioteca', 'x', 3);
    expect((await servicio.listar('pae')).map((r) => r.id)).toEqual(['b', 'a']);
  });

  it('actualiza los datos y la fecha, sin cambiar la de creación', async () => {
    const c = await servicio.crear('pae', 'p1', { v: 1 });
    const a = await servicio.actualizar('pae', 'p1', { v: 2 });
    expect(a.datos).toEqual({ v: 2 });
    expect(a.creado).toBe(c.creado);
    expect(a.actualizado > c.actualizado).toBe(true);
    await expect(servicio.actualizar('pae', 'nada', {})).rejects.toThrow('No existe');
  });

  it('borra y avisa si no existía', async () => {
    await servicio.crear('pae', 'p1', {});
    expect(await servicio.borrar('pae', 'p1')).toBe(true);
    expect(await servicio.leer('pae', 'p1')).toBeNull();
    expect(await servicio.borrar('pae', 'p1')).toBe(false);
  });

  it('usa parámetros y valida la colección', async () => {
    await servicio.crear('pae', "p'; DROP TABLE registros;--", {});
    expect(base.sentencias.every((s) => !s.includes('DROP'))).toBe(true);
    await expect(servicio.listar('Mal Nombre')).rejects.toThrow('Colección inválida');
    await expect(servicio.leer('pae', ' ')).rejects.toThrow('Falta el id');
  });

  it('si no hay base (navegador) avisa con un error claro', async () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: BaseLocalService, useValue: { disponible: false, abrir: async () => null } }] });
    const s = TestBed.inject(DatosLocalesService);
    expect(s.disponible).toBe(false);
    await expect(s.listar('pae')).rejects.toBeInstanceOf(BaseNoDisponibleError);
  });

  it('exporta, borra todo y restaura (AMBO-285 a 287)', async () => {
    await servicio.crear('pae', 'a', { x: 1 });
    await servicio.crear('pacientes', 'p', { y: 2 });
    const copia = await servicio.exportarTodo();
    expect(copia.map((f) => `${f.coleccion}/${f.id}`)).toEqual(['pacientes/p', 'pae/a']);
    await servicio.borrarTodo();
    expect(await servicio.listar('pae')).toEqual([]);
    await servicio.restaurar(copia);
    expect((await servicio.leer('pacientes', 'p'))?.datos).toEqual({ y: 2 });
    await expect(servicio.restaurar([{ ...copia[0], coleccion: 'MAL NOMBRE' }])).rejects.toThrow('Colección inválida');
  });
});
