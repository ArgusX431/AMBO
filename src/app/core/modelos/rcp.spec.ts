import { describe, it, expect } from 'vitest';
import { pautaRcp } from './rcp';

describe('pautaRcp', () => {
  it('adulto: 30:2 con uno o con dos reanimadores', () => {
    expect(pautaRcp('adulto', 1).relacion).toBe('30:2');
    expect(pautaRcp('adulto', 2).relacion).toBe('30:2');
  });

  it('pediátrico: 30:2 con un reanimador y 15:2 con dos o más', () => {
    expect(pautaRcp('pediatrico', 1).relacion).toBe('30:2');
    expect(pautaRcp('pediatrico', 2).relacion).toBe('15:2');
  });

  it('la frecuencia es 100 a 120 por minuto en todos los escenarios', () => {
    expect(pautaRcp('pediatrico', 2).frecuencia).toContain('100 a 120');
    expect(pautaRcp('adulto', 1).frecuencia).toContain('100 a 120');
  });
});
