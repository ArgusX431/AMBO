import { describe, it, expect } from 'vitest';
import { buscarUnidad, convertir, equivalencia } from './conversion';

const texto = (valor: string, desde: string, hacia: string) => {
  const c = convertir(valor, desde, hacia);
  return c.ok ? c.resultado.texto : null;
};

describe('convertir', () => {
  it('1 g = 1000 mg y 1 mg = 1000 mcg', () => {
    expect(texto('1', 'g', 'mg')).toBe('1000');
    expect(texto('1', 'mg', 'mcg')).toBe('1000');
    expect(texto('1', 'g', 'mcg')).toBe('1000000');
  });

  it('convierte hacia unidades mayores con decimales', () => {
    expect(texto('500', 'mg', 'g')).toBe('0,5');
    expect(texto('250', 'mcg', 'mg')).toBe('0,25');
    expect(texto('1', 'mcg', 'g')).toBe('0,000001');
  });

  it('convierte volumen y tiempo', () => {
    expect(texto('1,5', 'l', 'ml')).toBe('1500');
    expect(texto('90', 'min', 'h')).toBe('1,5');
    expect(texto('8', 'h', 'min')).toBe('480');
  });

  it('muestra la equivalencia usada', () => {
    const c = convertir('2', 'g', 'mg');
    expect(c.ok && c.resultado.formula).toBe('1 g = 1000 mg');
    const inversa = convertir('2000', 'mg', 'g');
    expect(inversa.ok && inversa.resultado.formula).toBe('1 g = 1000 mg');
    expect(inversa.ok && inversa.resultado.pasos[1]).toBe('2000 mg ÷ 1000 = 2 g');
  });

  it('no mezcla grupos ni acepta valores inválidos', () => {
    const mezcla = convertir('1', 'g', 'ml');
    expect(mezcla.ok).toBe(false);
    expect(!mezcla.ok && mezcla.errores['unidad']).toContain('miden cosas distintas');
    expect(convertir('', 'g', 'mg').ok).toBe(false);
    expect(convertir('-1', 'g', 'mg').ok).toBe(false);
    expect(convertir('1', 'kg', 'mg').ok).toBe(false);
  });

  it('la misma unidad devuelve el mismo valor', () => {
    expect(texto('3', 'ml', 'ml')).toBe('3');
    expect(equivalencia(buscarUnidad('ml')!, buscarUnidad('ml')!)).toBe('Misma unidad (ml)');
  });
});
