import { describe, it, expect } from 'vitest';
import { Movimiento, TIPOS, calcularBalance, nombreTipo, validarMovimiento } from './balance';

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

describe('calcularBalance', () => {
  let id = 0;
  const mov = (clase: Movimiento['clase'], tipo: string, ml: number): Movimiento => ({ id: ++id, clase, tipo, ml, detalle: '' });

  it('2000 ml de ingresos y 1500 ml de egresos dan +500 ml', () => {
    const resumen = calcularBalance([mov('ingreso', 'oral', 500), mov('ingreso', 'parenteral', 1500), mov('egreso', 'diuresis', 1500)]);
    expect(resumen).toMatchObject({ totalIngresos: 2000, totalEgresos: 1500, balance: 500, texto: '+500 ml', estado: 'positivo' });
  });

  it('muestra el signo negativo y el cero sin signo', () => {
    expect(calcularBalance([mov('ingreso', 'oral', 800), mov('egreso', 'diuresis', 1100)]).texto).toBe('-300 ml');
    expect(calcularBalance([mov('ingreso', 'oral', 500), mov('egreso', 'vomitos', 500)])).toMatchObject({ texto: '0 ml', estado: 'neutro' });
    expect(calcularBalance([])).toMatchObject({ balance: 0, texto: '0 ml' });
  });

  it('suma decimales sin errores de coma flotante', () => {
    expect(calcularBalance([mov('ingreso', 'oral', 0.1), mov('ingreso', 'oral', 0.2)]).texto).toBe('+0,3 ml');
  });

  it('agrupa por tipo solo los tipos con movimientos', () => {
    const resumen = calcularBalance([mov('ingreso', 'oral', 100), mov('ingreso', 'oral', 150), mov('egreso', 'drenajes', 40)]);
    expect(resumen.porTipo).toEqual([
      { clase: 'ingreso', tipo: 'oral', nombre: 'Oral', ml: 250 },
      { clase: 'egreso', tipo: 'drenajes', nombre: 'Drenajes', ml: 40 },
    ]);
  });
});
