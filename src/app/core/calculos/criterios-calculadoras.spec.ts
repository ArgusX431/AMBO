import { describe, it, expect } from 'vitest';
import { Calculo } from '../modelos/calculo.model';
import { calcularGotasMin, calcularMicrogotasMin, calcularMlHora } from './goteo';
import { convertir } from './conversion';
import { calcularMlAdministrar } from './dosis';

/**
 * Los ejemplos de los criterios de aceptación de Jira, en un solo lugar (AMBO-56).
 * Si alguno falla, la calculadora no cumple lo que promete la tarjeta.
 */
const resultado = (calculo: Calculo) => {
  if (!calculo.ok) throw new Error('Se esperaba un resultado y hubo errores: ' + JSON.stringify(calculo.errores));
  return calculo.resultado;
};

describe('Criterios de aceptación de las calculadoras', () => {
  it('AMBO-46: 1000 ml en 8 h → 125 ml/h, con la fórmula', () => {
    const r = resultado(calcularMlHora('1000', '8'));
    expect(r.texto).toBe('125');
    expect(r.unidad).toBe('ml/h');
    expect(r.formula).not.toBe('');
  });

  it('AMBO-47: 500 ml en 8 h con 20 gotas/ml → 20,8 y 21 gotas/min', () => {
    const r = resultado(calcularGotasMin('500', '8', '20'));
    expect(r.texto).toBe('20,8');
    expect(r.redondeado?.texto).toBe('21');
  });

  it('AMBO-48: 500 ml en 8 h con 60 microgotas/ml → 62,5 y 63', () => {
    const r = resultado(calcularMicrogotasMin('500', '8'));
    expect(r.texto).toBe('62,5');
    expect(r.redondeado?.texto).toBe('63');
  });

  it('AMBO-49: 1 g = 1000 mg y 1 mg = 1000 mcg, mostrando la equivalencia', () => {
    const g = resultado(convertir('1', 'g', 'mg'));
    const mg = resultado(convertir('1', 'mg', 'mcg'));
    expect(g.texto).toBe('1000');
    expect(g.formula).toBe('1 g = 1000 mg');
    expect(mg.texto).toBe('1000');
    expect(mg.formula).toBe('1 mg = 1000 mcg');
  });

  it('AMBO-50: indicación 500 mg y presentación 1 g en 10 ml → 5 ml', () => {
    expect(resultado(calcularMlAdministrar('500', 'mg', '1', 'g', '10')).texto).toBe('5');
  });
});

describe('Errores de entrada en todas las calculadoras', () => {
  const calculadoras: [string, (valor: string) => Calculo][] = [
    ['ml/h', (v) => calcularMlHora(v, '8')],
    ['gotas/min', (v) => calcularGotasMin(v, '8', '20')],
    ['microgotas/min', (v) => calcularMicrogotasMin(v, '8')],
    ['conversión', (v) => convertir(v, 'g', 'mg')],
    ['ml a administrar', (v) => calcularMlAdministrar(v, 'mg', '1', 'g', '10')],
  ];
  const invalidos = ['', '   ', '0', '0,0', '-1', 'abc', '1e3', '1.000', '2,5,1'];

  for (const [nombre, calcular] of calculadoras) {
    it(`${nombre}: rechaza ${invalidos.map((v) => JSON.stringify(v)).join(', ')}`, () => {
      for (const valor of invalidos) {
        expect(calcular(valor).ok, `valor ${JSON.stringify(valor)}`).toBe(false);
      }
    });

    it(`${nombre}: acepta decimales con coma o con punto y da lo mismo`, () => {
      const conComa = calcular('2,5');
      const conPunto = calcular('2.5');
      expect(conComa.ok && conPunto.ok && conComa.resultado.valor === conPunto.resultado.valor).toBe(true);
    });
  }
});

describe('Bordes', () => {
  it('valores muy chicos y muy grandes no rompen el cálculo', () => {
    expect(resultado(calcularMlHora('0,1', '24')).texto).toBe('0');
    expect(resultado(calcularMlHora('0,1', '24')).valor).toBeCloseTo(0.0041667, 6);
    expect(resultado(calcularMlHora('100000', '1')).texto).toBe('100000');
  });

  it('si el goteo redondeado da cero, avisa en lugar de mostrar 0 sin explicación', () => {
    const r = resultado(calcularGotasMin('10', '24', '20'));
    expect(r.texto).toBe('0,1');
    expect(r.redondeado?.valor).toBe(0);
    expect(r.avisos?.[0]).toContain('menos de una gota');
    expect(resultado(calcularGotasMin('500', '8', '20')).avisos).toBeUndefined();
  });

  it('el resultado es el mismo cuando se reemplaza la fórmula a mano', () => {
    const r = resultado(calcularGotasMin('1000', '6', '15'));
    expect(r.valor).toBeCloseTo((1000 * 15) / (6 * 60), 10);
  });
});
