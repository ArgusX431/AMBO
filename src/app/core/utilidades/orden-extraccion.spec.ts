import { describe, it, expect } from 'vitest';
import { armarOrdenExtraccion } from './orden-extraccion';
import { FilaTabla } from '../modelos/tabla.model';

const fila = (id: string, orden: string): FilaTabla => ({ id, celdas: { aditivo: id, orden } });

describe('armarOrdenExtraccion (AMBO-171)', () => {
  it('ordena por número y junta los tubos del mismo paso', () => {
    const pasos = armarOrdenExtraccion([fila('verde', '3.º'), fila('celeste', '1.º (después de…)'), fila('rojo', '2.º'), fila('amarillo', '2.º')]);
    expect(pasos.map((p) => p.numero)).toEqual([1, 2, 3]);
    expect(pasos[1].filas.map((f) => f.id)).toEqual(['rojo', 'amarillo']);
  });

  it('deja al final los que dependen del laboratorio', () => {
    const pasos = armarOrdenExtraccion([fila('negro', 'Según el laboratorio'), fila('lila', '4.º')]);
    expect(pasos.map((p) => p.numero)).toEqual([4, null]);
    expect(pasos[1].filas[0].id).toBe('negro');
  });

  it('con la tabla vacía no arma pasos', () => {
    expect(armarOrdenExtraccion([])).toEqual([]);
  });
});
