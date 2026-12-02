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

describe('balance: egresos', () => {
  it('tiene los tipos de egreso diuresis, drenajes, vómitos y otros', () => {
    expect(TIPOS.egreso.map((t) => t.id)).toEqual(['diuresis', 'drenajes', 'vomitos', 'otros']);
    expect(nombreTipo('egreso', 'vomitos')).toBe('Vómitos');
  });

  it('un tipo de ingreso no vale como egreso', () => {
    expect(validarMovimiento('egreso', 'oral', '100')).toEqual({ error: 'Elegí el tipo.' });
    expect(validarMovimiento('egreso', 'diuresis', '100')).toEqual({ ml: 100 });
  });
});
