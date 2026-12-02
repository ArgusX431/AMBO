import { describe, it, expect } from 'vitest';
import { TIPOS, nombreTipo, validarMovimiento } from './balance';

describe('balance: ingresos', () => {
  it('tiene los tipos de ingreso oral, parenteral y otros', () => {
    expect(TIPOS.ingreso.map((t) => t.id)).toEqual(['oral', 'parenteral', 'otros']);
    expect(nombreTipo('ingreso', 'parenteral')).toBe('Parenteral');
  });

  it('valida el tipo y la cantidad', () => {
    expect(validarMovimiento('ingreso', 'oral', '250')).toEqual({ ml: 250 });
    expect(validarMovimiento('ingreso', 'oral', '0')).toHaveProperty('error');
    expect(validarMovimiento('ingreso', 'oral', '')).toHaveProperty('error');
    expect(validarMovimiento('ingreso', 'inventado', '250')).toEqual({ error: 'Elegí el tipo.' });
  });
});
