import { describe, it, expect } from 'vitest';
import { filtrarFichas, normalizar } from './filtrar-fichas';
import { Ficha } from '../modelos/ficha.model';

function ficha(id: string, titulo: string, sinonimos: string[]): Ficha {
  return { id, modulo: 'medicacion', titulo, sinonimos, avisos: [], cuerpo: [],
    fuente: 'Prueba', autor: 'Test', revisor: null, fecha: '2026-11-30', version: 1 };
}

const fichas = [
  ficha('sf', 'Solución fisiológica 0,9 %', ['SF', 'suero fisiológico']),
  ficha('clk', 'Cloruro de potasio concentrado', ['ClK', 'KCl', 'potasio']),
];

describe('normalizar', () => {
  it('saca tildes, mayúsculas y espacios', () => {
    expect(normalizar('  Solución ')).toBe('solucion');
  });
});

describe('filtrarFichas', () => {
  it('con el buscador vacío devuelve todas', () => {
    expect(filtrarFichas(fichas, '   ').length).toBe(2);
  });

  it('encuentra por título sin importar tildes ni mayúsculas', () => {
    const r = filtrarFichas(fichas, 'SOLUCION');
    expect(r.map((f) => f.id)).toEqual(['sf']);
  });

  it('encuentra por sinónimo', () => {
    expect(filtrarFichas(fichas, 'kcl').map((f) => f.id)).toEqual(['clk']);
    expect(filtrarFichas(fichas, 'sf').map((f) => f.id)).toEqual(['sf']);
  });

  it('devuelve una lista vacía si nada coincide', () => {
    expect(filtrarFichas(fichas, 'insulina')).toEqual([]);
  });
});