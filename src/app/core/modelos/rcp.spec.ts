import { describe, it, expect } from 'vitest';
import { PACIENTES_RCP, TECNICA_RCP, esPacienteRcp, pautaRcp } from './rcp';

describe('pautaRcp', () => {
  it('adulto: 30:2 con uno o con dos reanimadores', () => {
    expect(pautaRcp('adulto', 1).relacion).toBe('30:2');
    expect(pautaRcp('adulto', 2).relacion).toBe('30:2');
  });

  it('niño y lactante: 30:2 con un reanimador y 15:2 con dos o más', () => {
    for (const paciente of ['nino', 'lactante'] as const) {
      expect(pautaRcp(paciente, 1).relacion).toBe('30:2');
      expect(pautaRcp(paciente, 2).relacion).toBe('15:2');
    }
  });

  it('la frecuencia es 100 a 120 por minuto en todos los escenarios', () => {
    for (const paciente of PACIENTES_RCP) expect(pautaRcp(paciente, 1).frecuencia).toContain('100 a 120');
  });
});

describe('TECNICA_RCP', () => {
  it('cada escenario tiene su propia profundidad y técnica', () => {
    const profundidades = PACIENTES_RCP.map((p) => TECNICA_RCP[p].profundidad);
    expect(new Set(profundidades).size).toBe(3);
    for (const p of PACIENTES_RCP) {
      expect(TECNICA_RCP[p].manos.length).toBeGreaterThan(0);
      expect(TECNICA_RCP[p].dea).not.toBe('');
    }
  });

  it('lactante: dos pulgares o talón de una mano; la de dos dedos no se recomienda', () => {
    const lactante = TECNICA_RCP.lactante.manos.join(' ');
    expect(lactante).toContain('Dos pulgares');
    expect(lactante).toContain('talón de una mano');
    expect(lactante).toMatch(/dos dedos ya no se recomienda/);
  });

  it('no incluye dosis de medicamentos', () => {
    const todo = JSON.stringify(TECNICA_RCP);
    expect(todo).not.toMatch(/\d+\s*(mg|mcg|ml\/kg|mg\/kg|UI)\b/i);
  });

  it('valida el tipo de paciente', () => {
    expect(esPacienteRcp('lactante')).toBe(true);
    expect(esPacienteRcp('pediatrico')).toBe(false);
  });
});
