import { describe, it, expect } from 'vitest';
import { COLORES_TEXTO, contraste } from './contraste';

describe('contraste', () => {
  it('blanco sobre negro es 21:1 y un color consigo mismo es 1:1', () => {
    expect(contraste('#ffffff', '#000000')).toBeCloseTo(21, 1);
    expect(contraste('#8a5a00', '#8a5a00')).toBeCloseTo(1, 5);
  });

  it('el orden de los colores no importa', () => {
    expect(contraste('#000000', '#ffffff')).toBeCloseTo(contraste('#ffffff', '#000000'), 5);
  });

  it('el amarillo de Ionic no alcanza el mínimo sobre blanco (por eso no se usa para texto)', () => {
    expect(contraste('#e0ac08', '#ffffff')).toBeLessThan(4.5);
  });

  for (const [tema, colores] of Object.entries(COLORES_TEXTO)) {
    it(`los colores de texto del tema ${tema} cumplen 4.5:1`, () => {
      expect(contraste(colores.precaucion, colores.fondo)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(colores.exito, colores.fondo)).toBeGreaterThanOrEqual(4.5);
    });
  }

  it('rechaza colores con formato inválido', () => {
    expect(() => contraste('rojo', '#ffffff')).toThrow();
  });
});
