import { describe, it, expect } from 'vitest';
import { calcularGotasMin, calcularMicrogotasMin, calcularMlHora } from './goteo';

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

describe('calcularGotasMin', () => {
  it('500 ml en 8 h con 20 gotas/ml: 20,8 y redondeado 21 gotas/min', () => {
    const calculo = calcularGotasMin('500', '8', '20');
    expect(calculo.ok).toBe(true);
    if (!calculo.ok) return;
    expect(calculo.resultado.texto).toBe('20,8');
    expect(calculo.resultado.redondeado?.valor).toBe(21);
    expect(calculo.resultado.unidad).toBe('gotas/min');
  });

  it('el factor de goteo se puede cambiar', () => {
    const calculo = calcularGotasMin('500', '8', '15');
    expect(calculo.ok && calculo.resultado.texto).toBe('15,6');
    expect(calculo.ok && calculo.resultado.redondeado?.valor).toBe(16);
  });

  it('no acepta un factor vacío o en cero', () => {
    expect(calcularGotasMin('500', '8', '').ok).toBe(false);
    expect(calcularGotasMin('500', '8', '0').ok).toBe(false);
  });
});

describe('calcularMicrogotasMin', () => {
  it('500 ml en 8 h con 60 microgotas/ml: 62,5 y redondeado 63', () => {
    const calculo = calcularMicrogotasMin('500', '8');
    expect(calculo.ok).toBe(true);
    if (!calculo.ok) return;
    expect(calculo.resultado.texto).toBe('62,5');
    expect(calculo.resultado.redondeado?.valor).toBe(63);
    expect(calculo.resultado.unidad).toBe('microgotas/min');
  });

  it('con microgotero, las microgotas/min dan igual que los ml/h', () => {
    const micro = calcularMicrogotasMin('750', '6');
    const mlh = calcularMlHora('750', '6');
    expect(micro.ok && mlh.ok && micro.resultado.valor === mlh.resultado.valor).toBe(true);
  });
});
