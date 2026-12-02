import { describe, it, expect } from 'vitest';
import { SEGUNDOS_ENTRE_VENTILACIONES, esLatidoDeVentilacion, ventilacionesHasta } from './via-aerea';

describe('vía aérea avanzada', () => {
  it('adulto: 1 ventilación cada 6 s; niño y lactante: cada 3 s', () => {
    expect(SEGUNDOS_ENTRE_VENTILACIONES).toEqual({ adulto: 6, nino: 3, lactante: 3 });
  });

  it('a 120 por minuto, en adulto marca la ventilación cada 12 latidos', () => {
    const marcados = Array.from({ length: 40 }, (_, i) => i).filter((i) => esLatidoDeVentilacion(i, 120, 6));
    expect(marcados).toEqual([12, 24, 36]);
  });

  it('a 110 por minuto marca 10 ventilaciones por minuto en adulto y 20 en pediatría', () => {
    expect(ventilacionesHasta(110, 110, 6)).toBe(10);
    expect(ventilacionesHasta(110, 110, 3)).toBe(20);
  });

  it('el latido 0 nunca es de ventilación', () => {
    expect(esLatidoDeVentilacion(0, 110, 6)).toBe(false);
    expect(ventilacionesHasta(0, 110, 6)).toBe(0);
  });
});
