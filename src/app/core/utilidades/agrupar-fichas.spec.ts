import { describe, it, expect } from 'vitest';
import { agruparPorCategoria } from './agrupar-fichas';
import { Ficha } from '../modelos/ficha.model';

function ficha(id: string, categoria?: string): Ficha {
  return { id, modulo: 'medicacion', titulo: id, categoria, sinonimos: [], avisos: [], cuerpo: [],
    fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-12-01', version: 1 };
}

describe('agruparPorCategoria', () => {
  it('agrupa respetando el orden del JSON', () => {
    const grupos = agruparPorCategoria([ficha('a', 'Cristaloides'), ficha('b', 'Coloides'), ficha('c', 'Cristaloides')]);
    expect(grupos.map((g) => g.categoria)).toEqual(['Cristaloides', 'Coloides']);
    expect(grupos[0].fichas.map((f) => f.id)).toEqual(['a', 'c']);
  });

  it('las fichas sin categoría van en un grupo sin título', () => {
    const grupos = agruparPorCategoria([ficha('a'), ficha('b')]);
    expect(grupos).toHaveLength(1);
    expect(grupos[0].categoria).toBeNull();
  });

  it('una lista vacía no tiene grupos', () => {
    expect(agruparPorCategoria([])).toEqual([]);
  });
});
