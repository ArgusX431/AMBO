import { describe, it, expect } from 'vitest';
import { calcularMlHora } from './goteo';

describe('calcularMlHora', () => {
  it('1000 ml en 8 h son 125 ml/h, con la fórmula', () => {
    const calculo = calcularMlHora('1000', '8');
    expect(calculo.ok).toBe(true);
    if (!calculo.ok) return;
    expect(calculo.resultado.valor).toBe(125);
    expect(calculo.resultado.texto).toBe('125');
    expect(calculo.resultado.formula).toContain('volumen');
    expect(calculo.resultado.pasos[0]).toBe('1000 ml ÷ 8 h = 125 ml/h');
  });

  it('acepta decimales con coma: 500 ml en 1,5 h', () => {
    const calculo = calcularMlHora('500', '1,5');
    expect(calculo.ok && calculo.resultado.texto).toBe('333,3');
  });

  it('no permite campos vacíos, en cero o negativos', () => {
    for (const [volumen, horas] of [['', '8'], ['1000', ''], ['0', '8'], ['1000', '0'], ['-1000', '8'], ['1000', '-8']]) {
      const calculo = calcularMlHora(volumen, horas);
      expect(calculo.ok, `${volumen} / ${horas}`).toBe(false);
    }
  });

  it('marca el error en el campo que corresponde', () => {
    const calculo = calcularMlHora('1000', '0');
    expect(calculo.ok).toBe(false);
    if (calculo.ok) return;
    expect(Object.keys(calculo.errores)).toEqual(['horas']);
  });
});
