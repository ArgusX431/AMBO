import { describe, it, expect } from 'vitest';
import { VALORES_GASOMETRIA, interpretarGasometria, problemasDeGasometria } from './gasometria';

const gas = (ph: number, paco2: number, hco3: number, extra: { pao2?: number; eb?: number } = {}) => interpretarGasometria({ ph, paco2, hco3, ...extra });
const textoCompensacion = (ph: number, paco2: number, hco3: number) => gas(ph, paco2, hco3).compensacion;

describe('Gasometría: valores de referencia (AMBO-174)', () => {
  it('muestra pH, PaCO2, HCO3, PaO2 y exceso de base, cada uno con su fuente', () => {
    expect(VALORES_GASOMETRIA.map((v) => v.id)).toEqual(['ph', 'paco2', 'hco3', 'pao2', 'eb']);
    for (const v of VALORES_GASOMETRIA) {
      expect(v.fuente.length, v.id).toBeGreaterThan(10);
      expect(v.url.startsWith('https://'), v.id).toBe(true);
      expect(v.min).toBeLessThan(v.max);
    }
  });
});

describe('Gasometría: asistente paso a paso (AMBO-175 y 176)', () => {
  it('pH 7,30, PaCO2 50 y HCO3 24: acidosis respiratoria aguda (criterio de la tarjeta)', () => {
    const r = gas(7.3, 50, 24);
    expect(r.trastorno).toBe('Acidosis respiratoria');
    expect(r.compensacion).toContain('agudo');
    expect(r.pasos[0].texto).toContain('acidemia');
  });

  it('acidosis respiratoria crónica compensada', () => {
    expect(gas(7.34, 60, 33).trastorno).toBe('Acidosis respiratoria');
    expect(textoCompensacion(7.34, 60, 33)).toContain('crónico');
  });

  it('acidosis metabólica con compensación adecuada (Winter)', () => {
    const r = gas(7.25, 26, 11);
    expect(r.trastorno).toBe('Acidosis metabólica');
    expect(r.compensacion).toContain('22,5 a 26,5');
    expect(r.compensacion).toContain('adecuada');
  });

  it('acidosis metabólica con acidosis respiratoria agregada', () => {
    expect(textoCompensacion(7.2, 35, 12)).toContain('además una acidosis respiratoria');
  });

  it('acidosis metabólica con alcalosis respiratoria agregada', () => {
    expect(textoCompensacion(7.3, 15, 15)).toContain('además una alcalosis respiratoria');
  });

  it('alcalosis metabólica compensada', () => {
    const r = gas(7.5, 46, 35);
    expect(r.trastorno).toBe('Alcalosis metabólica');
    expect(r.compensacion).toContain('adecuada');
  });

  it('alcalosis respiratoria aguda', () => {
    const r = gas(7.55, 25, 21);
    expect(r.trastorno).toBe('Alcalosis respiratoria');
    expect(r.compensacion).toContain('agudo');
  });

  it('alcalosis respiratoria crónica', () => {
    expect(textoCompensacion(7.47, 25, 16)).toContain('crónico');
  });

  it('acidosis mixta', () => {
    expect(gas(7.2, 55, 18).trastorno).toBe('Acidosis mixta: respiratoria y metabólica');
  });

  it('alcalosis mixta', () => {
    expect(gas(7.6, 30, 32).trastorno).toBe('Alcalosis mixta: respiratoria y metabólica');
  });

  it('pH normal: sin trastorno, compensado o mixto', () => {
    expect(gas(7.4, 40, 24).trastorno).toBe('Sin trastorno ácido-base en estos valores');
    expect(gas(7.37, 55, 31).trastorno).toContain('Acidosis respiratoria compensada');
    expect(gas(7.43, 50, 32).trastorno).toContain('Alcalosis metabólica compensada');
    expect(gas(7.4, 55, 18).trastorno).toContain('Trastorno mixto');
  });

  it('suma oxigenación y exceso de base si se cargan', () => {
    const r = gas(7.25, 26, 11, { pao2: 60, eb: -14 });
    const textos = r.pasos.map((p) => p.texto).join(' ');
    expect(textos).toContain('por debajo de 75');
    expect(textos).toContain('déficit de base');
  });

  it('controla que los valores sean razonables', () => {
    expect(problemasDeGasometria({ ph: 7.4, paco2: 40, hco3: 24 })).toEqual([]);
    expect(problemasDeGasometria({ ph: 74, paco2: 40, hco3: 24 })[0]).toContain('pH');
    expect(problemasDeGasometria({}).length).toBe(3);
  });
});
