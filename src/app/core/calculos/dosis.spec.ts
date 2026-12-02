import { describe, it, expect } from 'vitest';
import { calcularMlAdministrar } from './dosis';

describe('calcularMlAdministrar', () => {
  it('indicación 500 mg con presentación de 1 g en 10 ml: 5 ml', () => {
    const calculo = calcularMlAdministrar('500', 'mg', '1', 'g', '10');
    expect(calculo.ok).toBe(true);
    if (!calculo.ok) return;
    expect(calculo.resultado.valor).toBe(5);
    expect(calculo.resultado.texto).toBe('5');
    expect(calculo.resultado.pasos[0]).toContain('1 g = 1000 mg');
    expect(calculo.resultado.pasos[1]).toBe('500 mg ÷ 1000 mg × 10 ml = 5 ml');
    expect(calculo.resultado.avisos).toBeUndefined();
  });

  it('con la misma unidad no agrega el paso de conversión', () => {
    const calculo = calcularMlAdministrar('250', 'mg', '500', 'mg', '5');
    expect(calculo.ok && calculo.resultado.texto).toBe('2,5');
    expect(calculo.ok && calculo.resultado.pasos.length).toBe(1);
  });

  it('funciona con UI si ambas están en UI', () => {
    const calculo = calcularMlAdministrar('5000', 'UI', '25000', 'UI', '5');
    expect(calculo.ok && calculo.resultado.texto).toBe('1');
  });

  it('no mezcla UI con unidades de masa', () => {
    const calculo = calcularMlAdministrar('5000', 'UI', '1', 'g', '5');
    expect(calculo.ok).toBe(false);
    expect(!calculo.ok && calculo.errores['unidad']).toContain('UI');
  });

  it('avisa si el resultado supera una unidad de la presentación', () => {
    const calculo = calcularMlAdministrar('2', 'g', '1', 'g', '10');
    expect(calculo.ok && calculo.resultado.avisos?.[0]).toContain('más que una unidad');
  });

  it('no acepta campos vacíos, en cero o negativos', () => {
    expect(calcularMlAdministrar('', 'mg', '1', 'g', '10').ok).toBe(false);
    expect(calcularMlAdministrar('500', 'mg', '0', 'g', '10').ok).toBe(false);
    expect(calcularMlAdministrar('500', 'mg', '1', 'g', '-10').ok).toBe(false);
  });
});
