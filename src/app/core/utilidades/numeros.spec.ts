import { describe, it, expect } from 'vitest';
import { formatearNumero, leerNumero, leerPositivo, redondear } from './numeros';

describe('leerNumero', () => {
  it('acepta coma o punto decimal y espacios alrededor', () => {
    expect(leerNumero('1,5')).toBe(1.5);
    expect(leerNumero(' 0.25 ')).toBe(0.25);
    expect(leerNumero(',5')).toBe(0.5);
    expect(leerNumero('1000')).toBe(1000);
  });

  it('rechaza vacíos, letras y notación científica', () => {
    expect(leerNumero('')).toBeNull();
    expect(leerNumero(null)).toBeNull();
    expect(leerNumero('abc')).toBeNull();
    expect(leerNumero('1e3')).toBeNull();
    expect(leerNumero('1,2,3')).toBeNull();
  });

  it('rechaza el punto de miles: "1.000" no se lee como 1', () => {
    expect(leerNumero('1.000')).toBeNull();
    expect(leerNumero('12.500')).toBeNull();
    expect(leerNumero('0.125')).toBe(0.125);
  });
});

describe('leerPositivo', () => {
  it('da un mensaje distinto para vacío, no numérico, cero o negativo', () => {
    expect(leerPositivo('', 'el volumen')).toEqual({ error: 'Completá el volumen.' });
    expect(leerPositivo('x', 'el volumen')).toEqual({ error: 'El volumen: escribí solo un número.' });
    expect(leerPositivo('0', 'el volumen')).toEqual({ error: 'El volumen tiene que ser mayor que cero.' });
    expect(leerPositivo('-5', 'el volumen')).toEqual({ error: 'El volumen tiene que ser mayor que cero.' });
    expect(leerPositivo('1.000', 'el volumen')).toEqual({
      error: 'Usá la coma para los decimales y no pongas punto de miles (ej.: 1000 o 1,5).',
    });
    expect(leerPositivo('2,5', 'el volumen')).toEqual({ valor: 2.5 });
  });
});

describe('formatearNumero y redondear', () => {
  it('usa coma decimal, sin separador de miles ni ceros de más', () => {
    expect(formatearNumero(20.8333, 1)).toBe('20,8');
    expect(formatearNumero(125)).toBe('125');
    expect(formatearNumero(1000)).toBe('1000');
  });

  it('redondea 0,5 hacia arriba', () => {
    expect(redondear(62.5)).toBe(63);
    expect(redondear(20.8333)).toBe(21);
    expect(redondear(1.005, 2)).toBe(1.01);
  });
});
