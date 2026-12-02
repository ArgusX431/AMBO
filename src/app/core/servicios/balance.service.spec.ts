import { describe, it, expect } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { BalanceService } from './balance.service';

describe('BalanceService', () => {
  it('agrega y borra ingresos', () => {
    const balance = TestBed.inject(BalanceService);
    expect(balance.agregar('ingreso', 'oral', '250', ' Agua ')).toBeNull();
    expect(balance.agregar('ingreso', 'parenteral', '500')).toBeNull();
    expect(balance.ingresos().map((m) => [m.tipo, m.ml, m.detalle])).toEqual([
      ['oral', 250, 'Agua'],
      ['parenteral', 500, ''],
    ]);
    balance.borrar(balance.ingresos()[0].id);
    expect(balance.ingresos().map((m) => m.tipo)).toEqual(['parenteral']);
  });

  it('no agrega movimientos inválidos', () => {
    const balance = TestBed.inject(BalanceService);
    expect(balance.agregar('ingreso', 'oral', '-50')).toContain('mayor que cero');
    expect(balance.movimientos()).toEqual([]);
  });

  it('reiniciar vacía el turno', () => {
    const balance = TestBed.inject(BalanceService);
    balance.agregar('ingreso', 'oral', '100');
    balance.reiniciar();
    expect(balance.movimientos()).toEqual([]);
  });
});
