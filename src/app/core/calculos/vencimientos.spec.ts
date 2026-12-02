import { describe, it, expect } from 'vitest';
import { diasHasta, estadoVencimiento, ordenarVencimientos } from './vencimientos';

const hoy = new Date(2026, 11, 2); // 2 de diciembre de 2026

describe('vencimientos', () => {
  it('calcula los días que faltan', () => {
    expect(diasHasta('2026-12-02', hoy)).toBe(0);
    expect(diasHasta('2027-01-01', hoy)).toBe(30);
    expect(diasHasta('2026-11-30', hoy)).toBe(-2);
    expect(diasHasta('no es fecha', hoy)).toBeNull();
  });

  it('resalta lo que vence en los próximos 30 días y lo vencido', () => {
    expect(estadoVencimiento('2026-11-30', hoy)).toBe('vencido');
    expect(estadoVencimiento('2026-12-02', hoy)).toBe('por-vencer');
    expect(estadoVencimiento('2027-01-01', hoy)).toBe('por-vencer');
    expect(estadoVencimiento('2027-01-02', hoy)).toBe('vigente');
  });

  it('ordena por fecha, primero lo que vence antes', () => {
    const lista = [
      { id: 1, nombre: 'B', fecha: '2027-03-01' },
      { id: 2, nombre: 'A', fecha: '2026-12-10' },
    ];
    expect(ordenarVencimientos(lista).map((v) => v.nombre)).toEqual(['A', 'B']);
  });
});
